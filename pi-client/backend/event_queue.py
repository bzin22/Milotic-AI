"""
Offline event queue for storing engagement events when network is unavailable.

Provides 24+ hour buffer capacity for event data.
"""

import logging
import json
import uuid
from pathlib import Path
from datetime import datetime
from typing import List, Dict

logger = logging.getLogger(__name__)


class EventQueue:
    """Persistent queue for engagement events."""
    
    def __init__(self, cache_dir: str = 'cache/events', max_events: int = 10000):
        """
        Initialize event queue.
        
        Args:
            cache_dir: Directory for cached events
            max_events: Maximum events to store (approximately 24h at 1 event/10s)
        """
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        self.max_events = max_events
        self.queue_file = self.cache_dir / 'event_queue.jsonl'
        
        # Initialize queue file if doesn't exist
        if not self.queue_file.exists():
            self.queue_file.touch()
        
        logger.info("Event queue initialized at %s", self.cache_dir)
    
    def enqueue(self, event_payload: dict):
        """
        Add event to queue.
        
        Args:
            event_payload: Event data to queue
        """
        event = {
            'id': str(uuid.uuid4()),
            'payload': event_payload,
            'queued_at': datetime.utcnow().isoformat() + 'Z',
            'sent': False
        }
        
        try:
            # Append to queue file
            with open(self.queue_file, 'a') as f:
                f.write(json.dumps(event) + '\n')
            
            logger.debug("Event queued: %s", event['id'])
            
            # Check queue size and cleanup if needed
            self._cleanup_if_needed()
            
        except Exception as e:
            logger.error("Failed to enqueue event: %s", e)
    
    def get_all(self) -> List[Dict]:
        """
        Get all queued events.
        
        Returns:
            List of event dictionaries
        """
        events = []
        
        try:
            if not self.queue_file.exists():
                return events
            
            with open(self.queue_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line:
                        try:
                            event = json.loads(line)
                            if not event.get('sent', False):
                                events.append(event)
                        except json.JSONDecodeError:
                            logger.warning("Skipping invalid queue entry")
            
        except Exception as e:
            logger.error("Failed to read queue: %s", e)
        
        return events
    
    def mark_sent(self, event_id: str):
        """
        Mark event as sent.
        
        Args:
            event_id: ID of event to mark as sent
        """
        try:
            # Read all events
            events = []
            with open(self.queue_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line:
                        try:
                            event = json.loads(line)
                            if event['id'] == event_id:
                                event['sent'] = True
                            events.append(event)
                        except json.JSONDecodeError:
                            pass
            
            # Rewrite queue file
            with open(self.queue_file, 'w') as f:
                for event in events:
                    f.write(json.dumps(event) + '\n')
            
            logger.debug("Event marked as sent: %s", event_id)
            
        except Exception as e:
            logger.error("Failed to mark event as sent: %s", e)
    
    def _cleanup_if_needed(self):
        """Remove sent events if queue is too large."""
        try:
            # Count events
            event_count = 0
            with open(self.queue_file, 'r') as f:
                for _ in f:
                    event_count += 1
            
            if event_count > self.max_events:
                logger.info("Queue size (%d) exceeds max (%d), cleaning up", 
                           event_count, self.max_events)
                
                # Keep only unsent events
                unsent_events = []
                with open(self.queue_file, 'r') as f:
                    for line in f:
                        line = line.strip()
                        if line:
                            try:
                                event = json.loads(line)
                                if not event.get('sent', False):
                                    unsent_events.append(event)
                            except json.JSONDecodeError:
                                pass
                
                # Rewrite queue
                with open(self.queue_file, 'w') as f:
                    for event in unsent_events:
                        f.write(json.dumps(event) + '\n')
                
                logger.info("Cleanup complete: %d unsent events retained", len(unsent_events))
        
        except Exception as e:
            logger.error("Failed to cleanup queue: %s", e)
    
    def get_stats(self) -> Dict:
        """
        Get queue statistics.
        
        Returns:
            Dictionary with queue stats
        """
        total_events = 0
        sent_events = 0
        unsent_events = 0
        
        try:
            with open(self.queue_file, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line:
                        try:
                            event = json.loads(line)
                            total_events += 1
                            if event.get('sent', False):
                                sent_events += 1
                            else:
                                unsent_events += 1
                        except json.JSONDecodeError:
                            pass
        
        except Exception as e:
            logger.error("Failed to get queue stats: %s", e)
        
        return {
            'total_events': total_events,
            'sent_events': sent_events,
            'unsent_events': unsent_events,
            'queue_file': str(self.queue_file.absolute())
        }

