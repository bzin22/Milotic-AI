"""
Unit tests for detection pipeline.

Run with: python -m pytest tests/test_pipeline.py
"""

import pytest
import numpy as np
from detection.pipeline import DetectionPipeline
from detection.yolo_detector import YOLODetector
from detection.gaze_estimator import GazeEstimator


@pytest.fixture
def config():
    """Test configuration."""
    return {
        'camera_index': -1,  # No camera for testing
        'input_size': 320,
        'target_fps': 5,
        'gaze_threshold': 15,
        'skip_frames': 1
    }


@pytest.fixture
def pipeline(config):
    """Create detection pipeline."""
    return DetectionPipeline(config)


def test_pipeline_initialization(pipeline):
    """Test that pipeline initializes correctly."""
    assert pipeline is not None
    assert pipeline.yolo_detector is not None
    assert pipeline.gaze_estimator is not None


def test_yolo_detector_initialization(config):
    """Test YOLO detector initialization."""
    detector = YOLODetector(config)
    assert detector is not None
    assert detector.model is not None


def test_yolo_detect_persons():
    """Test person detection with dummy frame."""
    config = {'input_size': 320, 'confidence_threshold': 0.5}
    detector = YOLODetector(config)
    
    # Create dummy frame
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    
    # Should return empty list for blank frame
    detections = detector.detect_persons(frame)
    assert isinstance(detections, list)


def test_gaze_estimator_initialization(config):
    """Test gaze estimator initialization."""
    estimator = GazeEstimator(config)
    assert estimator is not None


def test_event_generation(pipeline):
    """Test engagement event generation."""
    # Simulate person count change
    event = pipeline._generate_event(0, 2, 1)
    assert event is not None
    assert event['event_type'] == 'impression_start'
    assert event['person_count'] == 2
    assert event['looking_count'] == 1


def test_pipeline_stats(pipeline):
    """Test pipeline statistics."""
    stats = pipeline.get_stats()
    assert 'frames_processed' in stats
    assert 'current_fps' in stats
    assert 'session_id' in stats


if __name__ == '__main__':
    pytest.main([__file__, '-v'])

