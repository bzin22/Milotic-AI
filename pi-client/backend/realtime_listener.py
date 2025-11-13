"""
Realtime listener for ad updates from Supabase.

Subscribes to device_ads table and updates display when ads change.
"""

import logging
import threading
import time
from typing import Optional

logger = logging.getLogger(__name__)


class RealtimeListener:
    """Listens for real-time ad updates from Supabase."""
    
    def __init__(self, supabase_client, device_id: str, display_manager=None):
        """
        Initialize realtime listener.
        
        Args:
            supabase_client: SupabaseClient instance
            device_id: Device ID
            display_manager: KioskManager instance (optional)
        """
        self.supabase_client = supabase_client
        self.device_id = device_id
        self.device_face = supabase_client.device_face
        self.display_manager = display_manager
        
        self.channel = None
        self.running = False
        self.poll_thread = None
        self.poll_interval = 60  # Poll every 60 seconds as fallback
    
    def start(self):
        """Start listening for ad updates."""
        if not self.supabase_client.client:
            logger.warning("Supabase client not available, using polling fallback")
            self._start_polling()
            return
        
        logger.info("Starting realtime listener for device %s", self.device_id)
        
        try:
            # Subscribe to device_ads changes for this device and face
            self.channel = self.supabase_client.client.channel(f'device-ads-{self.device_id}-{self.device_face}')
            
            # Listen for INSERT and UPDATE events filtered by device_id and face
            self.channel.on_postgres_changes(
                event='*',
                schema='public',
                table='device_ads',
                filter=f'device_id=eq.{self.device_id},face=eq.{self.device_face}',
                callback=self._handle_ad_change
            ).subscribe()
            
            logger.info("Realtime subscription active for device %s face %s", self.device_id, self.device_face)
            self.running = True
            
        except Exception as e:
            logger.error("Failed to start realtime listener: %s", e)
            logger.info("Falling back to polling mode")
            self._start_polling()
    
    def _handle_ad_change(self, payload):
        """
        Handle ad change event.
        
        Args:
            payload: Change payload from Supabase
        """
        logger.info("Ad change detected: %s", payload.get('event'))
        
        try:
            new_record = payload.get('new')
            
            if not new_record:
                return
            
            # Check if this is the current ad
            if not new_record.get('is_current'):
                logger.debug("Ignoring non-current ad assignment")
                return
            
            # Get ad variant details
            ad_variant_id = new_record.get('ad_variant_id')
            
            if ad_variant_id:
                # Fetch full ad details
                ad_data = self._fetch_ad_details(ad_variant_id)
                
                if ad_data and self.display_manager:
                    logger.info("Updating display with new ad: %s", ad_variant_id)
                    self.display_manager.update_ad(ad_data)
        
        except Exception as e:
            logger.error("Error handling ad change: %s", e)
    
    def _fetch_ad_details(self, ad_variant_id: str) -> Optional[dict]:
        """
        Fetch ad variant details.
        
        Args:
            ad_variant_id: ID of ad variant
            
        Returns:
            Ad data or None
        """
        try:
            response = self.supabase_client.client.table('ad_variants').select(
                '*'
            ).eq('id', ad_variant_id).execute()
            
            if response.data and len(response.data) > 0:
                return response.data[0]
        
        except Exception as e:
            logger.error("Failed to fetch ad details: %s", e)
        
        return None
    
    def _start_polling(self):
        """Start polling mode as fallback."""
        self.running = True
        self.poll_thread = threading.Thread(target=self._poll_loop, daemon=True)
        self.poll_thread.start()
        logger.info("Polling mode started (interval: %ds)", self.poll_interval)
    
    def _poll_loop(self):
        """Polling loop for checking ad updates."""
        last_ad_id = None
        
        while self.running:
            try:
                # Get current ad
                current_ad = self.supabase_client.get_current_ad()
                
                if current_ad:
                    ad_id = current_ad.get('id')
                    
                    # Check if ad changed
                    if ad_id != last_ad_id:
                        logger.info("Ad change detected (polling): %s", ad_id)
                        
                        if self.display_manager:
                            self.display_manager.update_ad(current_ad)
                        
                        last_ad_id = ad_id
                
            except Exception as e:
                logger.error("Error in poll loop: %s", e)
            
            # Wait before next poll
            time.sleep(self.poll_interval)
    
    def stop(self):
        """Stop listening for updates."""
        logger.info("Stopping realtime listener...")
        self.running = False
        
        if self.channel:
            try:
                self.channel.unsubscribe()
            except Exception as e:
                logger.warning("Error unsubscribing from channel: %s", e)
        
        if self.poll_thread:
            self.poll_thread.join(timeout=5)
        
        logger.info("Realtime listener stopped")

