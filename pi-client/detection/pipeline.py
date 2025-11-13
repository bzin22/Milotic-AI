"""
Combined detection pipeline for person detection and gaze estimation.

Targets 3-6 FPS on Raspberry Pi 5 with optimizations.
"""

import logging
import time
import cv2
import numpy as np
import uuid
from typing import Optional, Dict
from datetime import datetime

from .yolo_detector import YOLODetector
from .gaze_estimator import GazeEstimator
from .l2cs_estimator import L2CSGazeEstimator
from .face_detector import FaceDetector
from .visualizer import DebugVisualizer

logger = logging.getLogger(__name__)


class DetectionPipeline:
    """Combined detection pipeline for person detection and gaze estimation."""
    
    def __init__(self, config: dict, enable_visualization: bool = False):
        """
        Initialize detection pipeline.
        
        Args:
            config: Detection configuration
            enable_visualization: Enable debug visualization window
        """
        self.config = config
        self.camera_index = config.get('camera_index', 0)
        self.skip_frames = config.get('skip_frames', 1)
        self.target_fps = config.get('target_fps', 5)
        self.enable_visualization = enable_visualization
        
        # Initialize detectors
        logger.info("Initializing YOLO detector...")
        self.yolo_detector = YOLODetector(config)
        
        logger.info("Initializing face detector...")
        self.face_detector = FaceDetector(
            confidence_threshold=0.5,
            device='cpu'
        )
        
        logger.info("Initializing MobileGaze estimator...")
        self.gaze_estimator = GazeEstimator(config)
        
        # Initialize L2CS estimator (if model exists)
        logger.info("Initializing L2CS estimator...")
        l2cs_model_path = config.get('l2cs_model_path', 
                                     '/Users/eric.wiener/repositories/L2CS-Net/models/Gaze360/L2CSNet_gaze360.pkl')
        try:
            self.l2cs_estimator = L2CSGazeEstimator(
                model_path=l2cs_model_path,
                arch='ResNet50',
                device='cpu',
                gaze_threshold=config.get('gaze_threshold', 15.0)
            )
            logger.info("L2CS estimator initialized successfully")
        except Exception as e:
            logger.warning("Failed to initialize L2CS estimator: %s. Continuing with MobileGaze only.", e)
            self.l2cs_estimator = None
        
        # Initialize camera
        logger.info("Initializing camera (index: %d)", self.camera_index)
        self.camera = cv2.VideoCapture(self.camera_index)
        
        if not self.camera.isOpened():
            logger.warning("Failed to open camera %d, using dummy frames", self.camera_index)
            self.camera = None
        else:
            # Set camera properties for performance
            self.camera.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
            self.camera.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
            self.camera.set(cv2.CAP_PROP_FPS, 30)
        
        # State tracking
        self.frame_count = 0
        self.session_id = str(uuid.uuid4())
        self.last_impression_start = None
        self.current_person_count = 0
        self.current_looking_count = 0
        
        # Performance tracking
        self.fps_start_time = time.time()
        self.fps_frame_count = 0
        self.current_fps = 0.0
        
        # Debug visualizer
        self.visualizer = DebugVisualizer() if enable_visualization else None
    
    def read_frame(self) -> Optional[np.ndarray]:
        """
        Read frame from camera.
        
        Returns:
            Frame or None if unavailable
        """
        if self.camera is None:
            # Return dummy frame for testing
            return np.zeros((480, 640, 3), dtype=np.uint8)
        
        ret, frame = self.camera.read()
        
        if not ret:
            logger.warning("Failed to read frame from camera")
            return None
        
        return frame
    
    def process_frame(self) -> Optional[Dict]:
        """
        Process a single frame through the detection pipeline.
        
        Returns:
            Detection result dictionary or None
        """
        self.frame_count += 1
        
        # Skip frames based on config
        if self.frame_count % (self.skip_frames + 1) != 0:
            return None
        
        # Read frame
        frame = self.read_frame()
        if frame is None:
            return None
        
        # Start timing
        start_time = time.time()
        
        # Person detection
        detections = self.yolo_detector.detect_persons(frame)
        person_count = len(detections)
        
        # Gaze estimation (only if people detected)
        looking_count = 0
        gaze_results = []
        l2cs_results = []
        face_detections = []
        
        if person_count > 0 and self.gaze_estimator.model is not None:
            # Detect faces for each person
            person_bboxes = [d['bbox'] for d in detections]
            face_detections = self.face_detector.filter_faces_from_persons(frame, person_bboxes)
            
            # Only run gaze estimation on visible faces
            for i, face_detection in enumerate(face_detections):
                if face_detection is not None:
                    face_bbox, face_confidence = face_detection
                    
                    # Extract face crop for MobileGaze
                    fx1, fy1, fx2, fy2 = face_bbox
                    face_crop = frame[fy1:fy2, fx1:fx2]
                    
                    if face_crop.size > 0:
                        # Run MobileGaze estimation
                        mobile_result = self.gaze_estimator.estimate_gaze(face_crop)
                        gaze_results.append(mobile_result)
                        
                        # Run L2CS estimation (if available)
                        if self.l2cs_estimator is not None:
                            l2cs_result = self.l2cs_estimator.estimate_single(frame, face_bbox)
                            l2cs_results.append(l2cs_result)
                        else:
                            l2cs_results.append(None)
                        
                        # Count if looking
                        if mobile_result and mobile_result.get('looking', False):
                            looking_count += 1
                    else:
                        gaze_results.append(None)
                        l2cs_results.append(None)
                else:
                    # No face detected for this person (e.g., turned around)
                    gaze_results.append(None)
                    l2cs_results.append(None)
        
        # Update state
        prev_person_count = self.current_person_count
        self.current_person_count = person_count
        self.current_looking_count = looking_count
        
        # Generate events
        event = self._generate_event(prev_person_count, person_count, looking_count)
        
        # Calculate FPS
        self.fps_frame_count += 1
        elapsed = time.time() - self.fps_start_time
        if elapsed > 1.0:
            self.current_fps = self.fps_frame_count / elapsed
            self.fps_frame_count = 0
            self.fps_start_time = time.time()
        
        # Processing time
        processing_time = time.time() - start_time
        
        result = {
            'person_count': person_count,
            'looking_count': looking_count,
            'detections': detections,
            'gaze_results': gaze_results,
            'l2cs_results': l2cs_results,
            'processing_time_ms': int(processing_time * 1000),
            'fps': self.current_fps,
            'frame': frame,
            'session_id': self.session_id,
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        }
        
        # Add event if generated
        if event:
            result.update(event)
        
        # Visualize if enabled
        if self.visualizer:
            stats = self.get_stats()
            vis_frame = self.visualizer.visualize(frame, detections, gaze_results, stats, l2cs_results)
            should_continue = self.visualizer.show(vis_frame)
            result['should_quit'] = not should_continue
        
        return result
    
    def _generate_event(
        self,
        prev_count: int,
        current_count: int,
        looking_count: int
    ) -> Optional[Dict]:
        """
        Generate engagement event based on person count changes.
        
        Args:
            prev_count: Previous person count
            current_count: Current person count
            looking_count: Number of people looking
            
        Returns:
            Event dictionary or None
        """
        now = datetime.utcnow()
        
        # Impression start (people appeared)
        if prev_count == 0 and current_count > 0:
            self.last_impression_start = now
            return {
                'event_type': 'impression_start',
                'person_count': current_count,
                'looking_count': looking_count
            }
        
        # Impression end (people left)
        elif prev_count > 0 and current_count == 0:
            if self.last_impression_start:
                duration_ms = int((now - self.last_impression_start).total_seconds() * 1000)
                self.last_impression_start = None
                return {
                    'event_type': 'impression_end',
                    'person_count': prev_count,
                    'looking_count': 0,
                    'duration_ms': duration_ms
                }
        
        # Gaze event (someone is looking)
        elif current_count > 0 and looking_count > 0:
            return {
                'event_type': 'gaze_event',
                'person_count': current_count,
                'looking_count': looking_count
            }
        
        # Periodic heartbeat (every ~10 seconds if people present)
        elif current_count > 0 and self.frame_count % (10 * self.target_fps) == 0:
            return {
                'event_type': 'heartbeat',
                'person_count': current_count,
                'looking_count': looking_count
            }
        
        return None
    
    def stop(self):
        """Clean up resources."""
        logger.info("Stopping detection pipeline...")
        
        if self.camera is not None:
            self.camera.release()
        
        if self.visualizer:
            self.visualizer.close()
        
        logger.info("Detection pipeline stopped")
    
    def get_stats(self) -> Dict:
        """
        Get pipeline statistics.
        
        Returns:
            Dictionary with stats
        """
        return {
            'frames_processed': self.frame_count,
            'current_fps': self.current_fps,
            'current_person_count': self.current_person_count,
            'current_looking_count': self.current_looking_count,
            'session_id': self.session_id
        }

