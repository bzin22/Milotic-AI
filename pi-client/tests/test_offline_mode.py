"""
Tests for offline event queueing and syncing.

Run with: python -m pytest tests/test_offline_mode.py
"""

import pytest
import json
from pathlib import Path
from backend.event_queue import EventQueue


@pytest.fixture
def event_queue(tmp_path):
    """Create event queue with temporary directory."""
    return EventQueue(cache_dir=str(tmp_path), max_events=100)


def test_event_queue_initialization(event_queue):
    """Test event queue initializes correctly."""
    assert event_queue is not None
    assert event_queue.queue_file.exists()


def test_enqueue_event(event_queue):
    """Test enqueuing an event."""
    event_payload = {
        'device_id': 'test-device',
        'event_type': 'impression_start',
        'person_count': 2,
        'looking_count': 1
    }
    
    event_queue.enqueue(event_payload)
    
    # Check event was written
    events = event_queue.get_all()
    assert len(events) == 1
    assert events[0]['payload']['device_id'] == 'test-device'


def test_mark_event_sent(event_queue):
    """Test marking event as sent."""
    event_payload = {'device_id': 'test-device', 'event_type': 'heartbeat'}
    event_queue.enqueue(event_payload)
    
    events = event_queue.get_all()
    event_id = events[0]['id']
    
    # Mark as sent
    event_queue.mark_sent(event_id)
    
    # Should not appear in unsent list
    unsent_events = event_queue.get_all()
    assert len(unsent_events) == 0


def test_queue_stats(event_queue):
    """Test queue statistics."""
    # Enqueue some events
    for i in range(5):
        event_queue.enqueue({'device_id': 'test', 'event_type': 'heartbeat'})
    
    stats = event_queue.get_stats()
    assert stats['total_events'] == 5
    assert stats['unsent_events'] == 5


def test_queue_cleanup(event_queue):
    """Test queue cleanup when max events exceeded."""
    # Fill queue beyond max
    for i in range(150):
        event_queue.enqueue({'device_id': 'test', 'event_type': 'heartbeat'})
    
    # Mark some as sent
    events = event_queue.get_all()
    for event in events[:50]:
        event_queue.mark_sent(event['id'])
    
    # Trigger cleanup
    event_queue._cleanup_if_needed()
    
    # Only unsent events should remain
    stats = event_queue.get_stats()
    assert stats['unsent_events'] <= 100


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

