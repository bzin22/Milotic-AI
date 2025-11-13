"""
YOLO-nano person detector for Raspberry Pi 5.

Uses Ultralytics YOLO11n (nano) model optimized for ARM64.
"""

import logging
import time
import cv2
import numpy as np
from typing import Optional, List, Tuple
from ultralytics import YOLO

logger = logging.getLogger(__name__)


class YOLODetector:
    """Person detector using YOLO11n nano model."""
    
    def __init__(self, config: dict):
        """
        Initialize YOLO detector.
        
        Args:
            config: Detection configuration with input_size, etc.
        """
        self.config = config
        self.input_size = config.get('input_size', 320)
        self.confidence_threshold = config.get('confidence_threshold', 0.5)
        self.model = None
        self.device = 'cpu'
        
        self._load_model()
        
    def _load_model(self):
        """Load YOLO model with optimizations."""
        model_path = 'models/yolo11n.pt'
        
        try:
            logger.info("Loading YOLO11n model from %s", model_path)
            self.model = YOLO(model_path)
            
            # Set model to evaluation mode
            self.model.model.eval()
            
            # Warm up the model with a dummy input
            logger.info("Warming up YOLO model...")
            dummy_img = np.zeros((self.input_size, self.input_size, 3), dtype=np.uint8)
            self.model.predict(
                dummy_img,
                verbose=False,
                imgsz=self.input_size,
                device=self.device,
                conf=self.confidence_threshold
            )
            
            logger.info("YOLO model loaded successfully")
            
        except Exception as e:
            logger.exception("Failed to load YOLO model: %s", e)
            raise
    
    def detect_persons(self, frame: np.ndarray) -> List[dict]:
        """
        Detect persons in frame.
        
        Args:
            frame: Input frame (BGR format from OpenCV)
            
        Returns:
            List of detections with format:
            [
                {
                    'bbox': (x1, y1, x2, y2),
                    'confidence': float,
                    'class_id': int,
                    'class_name': str
                },
                ...
            ]
        """
        if frame is None or frame.size == 0:
            return []
        
        try:
            # Run inference
            results = self.model.predict(
                frame,
                verbose=False,
                imgsz=self.input_size,
                device=self.device,
                conf=self.confidence_threshold,
                classes=[0]  # Only detect persons (class 0 in COCO)
            )
            
            detections = []
            
            if results and len(results) > 0:
                result = results[0]
                
                # Extract boxes
                if result.boxes is not None and len(result.boxes) > 0:
                    boxes = result.boxes.xyxy.cpu().numpy()  # x1, y1, x2, y2
                    confidences = result.boxes.conf.cpu().numpy()
                    class_ids = result.boxes.cls.cpu().numpy()
                    
                    for box, conf, cls_id in zip(boxes, confidences, class_ids):
                        detections.append({
                            'bbox': tuple(box.astype(int)),
                            'confidence': float(conf),
                            'class_id': int(cls_id),
                            'class_name': 'person'
                        })
            
            return detections
            
        except Exception as e:
            logger.error("Error during YOLO detection: %s", e)
            return []
    
    def extract_face_regions(
        self,
        frame: np.ndarray,
        detections: List[dict],
        expand_ratio: float = 0.2
    ) -> List[Tuple[np.ndarray, dict]]:
        """
        Extract face regions from person detections.
        
        Assumes face is in upper 40% of person bounding box.
        
        Args:
            frame: Input frame
            detections: Person detections from detect_persons()
            expand_ratio: Ratio to expand face crop
            
        Returns:
            List of (face_crop, detection) tuples
        """
        face_crops = []
        
        for detection in detections:
            x1, y1, x2, y2 = detection['bbox']
            
            # Estimate face region (upper 40% of person box)
            person_height = y2 - y1
            face_height = int(person_height * 0.4)
            
            # Face bounding box
            face_x1 = x1
            face_y1 = y1
            face_x2 = x2
            face_y2 = y1 + face_height
            
            # Expand face box slightly
            width = face_x2 - face_x1
            height = face_y2 - face_y1
            expand_w = int(width * expand_ratio)
            expand_h = int(height * expand_ratio)
            
            face_x1 = max(0, face_x1 - expand_w)
            face_y1 = max(0, face_y1 - expand_h)
            face_x2 = min(frame.shape[1], face_x2 + expand_w)
            face_y2 = min(frame.shape[0], face_y2 + expand_h)
            
            # Extract face crop
            face_crop = frame[face_y1:face_y2, face_x1:face_x2]
            
            # Only include if crop is large enough
            if face_crop.shape[0] >= 50 and face_crop.shape[1] >= 50:
                face_crops.append((face_crop, detection))
        
        return face_crops
    
    def visualize_detections(
        self,
        frame: np.ndarray,
        detections: List[dict]
    ) -> np.ndarray:
        """
        Draw bounding boxes on frame.
        
        Args:
            frame: Input frame
            detections: Person detections
            
        Returns:
            Frame with visualizations
        """
        vis_frame = frame.copy()
        
        for detection in detections:
            x1, y1, x2, y2 = detection['bbox']
            conf = detection['confidence']
            
            # Draw bounding box
            cv2.rectangle(vis_frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            
            # Draw label
            label = f"Person {conf:.2f}"
            cv2.putText(
                vis_frame,
                label,
                (x1, y1 - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 255, 0),
                2
            )
        
        return vis_frame

