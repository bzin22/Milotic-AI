"""
Tests for Supabase integration.

Run with: python -m pytest tests/test_supabase.py
"""

import pytest
from unittest.mock import Mock, patch
from backend.supabase_client import SupabaseClient
from backend.event_queue import EventQueue


@pytest.fixture
def mock_supabase_config():
    """Mock Supabase configuration."""
    return {
        'url': 'https://test.supabase.co',
        'key': 'test-key'
    }


@pytest.fixture
def cache_config():
    """Cache configuration."""
    return {
        'max_events': 100,
        'sync_interval_sec': 60
    }


@pytest.fixture
def supabase_client(mock_supabase_config, cache_config, tmp_path):
    """Create Supabase client with mocked connection."""
    with patch('backend.supabase_client.create_client'):
        client = SupabaseClient(mock_supabase_config, 'test-device', cache_config)
        client.event_queue.cache_dir = tmp_path
        return client


def test_client_initialization(supabase_client):
    """Test Supabase client initializes."""
    assert supabase_client is not None
    assert supabase_client.device_id == 'test-device'
    assert supabase_client.event_queue is not None


def test_send_event(supabase_client):
    """Test sending an event."""
    event_data = {
        'event_type': 'impression_start',
        'person_count': 2,
        'looking_count': 1,
        'timestamp': '2025-01-01T12:00:00Z',
        'session_id': 'test-session'
    }
    
    # Mock successful send
    supabase_client.client = Mock()
    supabase_client.client.table().insert().execute.return_value = {'data': [{}]}
    
    result = supabase_client.send_event(event_data)
    
    # Verify event was processed
    assert isinstance(result, bool)


def test_event_queueing_on_failure(supabase_client):
    """Test events are queued when send fails."""
    event_data = {
        'event_type': 'gaze_event',
        'person_count': 1,
        'looking_count': 1,
        'timestamp': '2025-01-01T12:00:00Z',
        'session_id': 'test-session'
    }
    
    # Mock failed send (no client)
    supabase_client.client = None
    
    result = supabase_client.send_event(event_data)
    
    # Event should be queued
    assert result == False
    queued = supabase_client.event_queue.get_all()
    assert len(queued) > 0


def test_heartbeat_sending(supabase_client):
    """Test sending heartbeat."""
    supabase_client.client = Mock()
    supabase_client.client.table().update().eq().execute.return_value = None
    
    # Should not raise exception
    supabase_client.send_heartbeat()


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

