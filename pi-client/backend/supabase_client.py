"""
Supabase client for Pi device.

Handles event sending with retry logic and offline caching.
"""

import logging
import time
import json
from pathlib import Path
from datetime import datetime
from typing import Optional, Dict, List
from supabase import create_client, Client

from .event_queue import EventQueue

logger = logging.getLogger(__name__)


class SupabaseClient:
    """Supabase client with offline support and retry logic."""
    
    def __init__(self, config: dict, device_id: str, cache_config: dict, device_face: str = 'leader'):
        """
        Initialize Supabase client.
        
        Args:
            config: Supabase configuration (url, key)
            device_id: Device ID
            cache_config: Cache configuration
            device_face: Which face this device controls ('leader' or 'follower')
        """
        self.device_id = device_id
        self.device_face = device_face
        self.url = config['url']
        self.key = config['key']
        
        # Initialize Supabase client
        try:
            self.client: Client = create_client(self.url, self.key)
            logger.info("Supabase client initialized: %s", self.url)
        except Exception as e:
            logger.error("Failed to initialize Supabase client: %s", e)
            self.client = None
        
        # Initialize event queue for offline support
        self.event_queue = EventQueue(
            cache_dir='cache/events',
            max_events=cache_config.get('max_events', 10000)
        )
        
        # Retry configuration
        self.max_retries = 3
        self.retry_delay = 2
        
        # Sync interval for queued events
        self.sync_interval = cache_config.get('sync_interval_sec', 60)
        self.last_sync = time.time()
    
    def send_event(self, event_data: dict) -> bool:
        """
        Send engagement event to Supabase.
        
        Args:
            event_data: Event data dictionary
            
        Returns:
            True if sent successfully, False if queued for later
        """
        # Prepare event payload
        payload = {
            'device_id': self.device_id,
            'ad_variant_id': event_data.get('ad_id'),
            'event_type': event_data.get('event_type'),
            'person_count': event_data.get('person_count', 0),
            'looking_count': event_data.get('looking_count', 0),
            'duration_ms': event_data.get('duration_ms'),
            'session_id': event_data.get('session_id'),
            'recorded_at': event_data.get('timestamp', datetime.utcnow().isoformat() + 'Z')
        }
        
        # Try to send immediately
        if self._send_with_retry(payload):
            # Try to sync any queued events
            if time.time() - self.last_sync > self.sync_interval:
                self.sync_queued_events()
            return True
        else:
            # Queue for later
            self.event_queue.enqueue(payload)
            logger.info("Event queued for later sync")
            return False
    
    def _send_with_retry(self, payload: dict) -> bool:
        """
        Send event with retry logic.
        
        Args:
            payload: Event payload
            
        Returns:
            True if successful
        """
        if not self.client:
            return False
        
        for attempt in range(self.max_retries):
            try:
                response = self.client.table('engagement_events').insert(payload).execute()
                
                if response:
                    logger.debug("Event sent successfully")
                    return True
                
            except Exception as e:
                logger.warning("Failed to send event (attempt %d/%d): %s", 
                             attempt + 1, self.max_retries, e)
                
                if attempt < self.max_retries - 1:
                    time.sleep(self.retry_delay * (attempt + 1))
        
        return False
    
    def sync_queued_events(self):
        """Sync queued events to Supabase."""
        if not self.client:
            logger.debug("Supabase client not available, skipping sync")
            return
        
        queued_events = self.event_queue.get_all()
        
        if not queued_events:
            return
        
        logger.info("Syncing %d queued events", len(queued_events))
        
        sent_count = 0
        for event in queued_events:
            if self._send_with_retry(event['payload']):
                self.event_queue.mark_sent(event['id'])
                sent_count += 1
            else:
                break  # Stop if sending fails
        
        if sent_count > 0:
            logger.info("Successfully synced %d events", sent_count)
        
        self.last_sync = time.time()
    
    def send_heartbeat(self):
        """Send heartbeat to update device status."""
        if not self.client:
            return
        
        try:
            self.client.table('devices').update({
                'last_heartbeat': datetime.utcnow().isoformat() + 'Z'
            }).eq('device_id', self.device_id).execute()
            
            logger.debug("Heartbeat sent")
            
        except Exception as e:
            logger.warning("Failed to send heartbeat: %s", e)
    
    def get_current_ad(self) -> Optional[Dict]:
        """
        Get currently assigned ad for this device face.
        
        Returns:
            Ad data or None
        """
        if not self.client:
            return None
        
        try:
            response = self.client.table('device_ads').select(
                'ad_variant_id, ad_variants(*)'
            ).eq('device_id', self.device_id).eq('face', self.device_face).eq('is_current', True).execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0].get('ad_variants')
            
        except Exception as e:
            logger.error("Failed to get current ad: %s", e)
        
        return None
    
    def register_device(self, device_info: dict) -> bool:
        """
        Register device with Supabase.
        
        Args:
            device_info: Device information
            
        Returns:
            True if successful
        """
        if not self.client:
            return False
        
        try:
            payload = {
                'device_id': self.device_id,
                'name': device_info.get('name'),
                'location_id': device_info.get('location_id'),
                'store_brand_id': device_info.get('store_brand_id'),
                'is_active': True,
                'config': device_info.get('config', {}),
                'last_heartbeat': datetime.utcnow().isoformat() + 'Z'
            }
            
            # Upsert device record
            self.client.table('devices').upsert(payload).execute()
            
            logger.info("Device registered successfully")
            return True
            
        except Exception as e:
            logger.error("Failed to register device: %s", e)
            return False

