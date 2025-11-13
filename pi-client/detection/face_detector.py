"""
Face detector for validating visible faces before gaze estimation.
Uses RetinaFace for robust face detection.
"""
import logging
import numpy as np
from typing import List, Tuple, Optional
import cv2

logger = logging.getLogger(__name__)


class FaceDetector:
    """
    Face detector using RetinaFace.
    
    Validates that faces are actually visible before running gaze estimation.
    """
    
    def __init__(self, confidence_threshold: float = 0.5, device: str = 'cpu'):
        """
        Initialize face detector.
        
        Args:
            confidence_threshold: Minimum confidence for face detection
            device: Device to use ('cpu' or 'cuda')
        """
        self.confidence_threshold = confidence_threshold
        self.device = device
        
        # Import RetinaFace
        try:
            from face_detection import RetinaFace
            
            if device == 'cuda':
                self.detector = RetinaFace(gpu_id=0)
            else:
                self.detector = RetinaFace()
            
            logger.info("RetinaFace detector initialized (device: %s)", device)
            
        except ImportError:
            logger.error("face_detection not installed. Install with: pip install face-detection")
            raise
    
    def detect_faces(
        self,
        frame: np.ndarray
    ) -> List[Tuple[Tuple[int, int, int, int], float]]:
        """
        Detect faces in frame.
        
        Args:
            frame: Input frame (BGR format)
            
        Returns:
            List of (bbox, confidence) tuples
            bbox format: (x1, y1, x2, y2)
        """
        try:
            # Run detection
            faces = self.detector(frame)
            
            if faces is None:
                return []
            
            results = []
            for box, landmark, score in faces:
                if score >= self.confidence_threshold:
                    # Convert to integer coordinates
                    x1, y1, x2, y2 = map(int, box)
                    results.append(((x1, y1, x2, y2), float(score)))
            
            return results
            
        except Exception as e:
            logger.error("Error during face detection: %s", e)
            return []
    
    def validate_face_in_region(
        self,
        frame: np.ndarray,
        region_bbox: Tuple[int, int, int, int],
        min_overlap: float = 0.3
    ) -> Optional[Tuple[Tuple[int, int, int, int], float]]:
        """
        Check if a face exists in the given region.
        
        Args:
            frame: Input frame
            region_bbox: Region to check (x1, y1, x2, y2)
            min_overlap: Minimum IoU overlap required
            
        Returns:
            (face_bbox, confidence) if face found, else None
        """
        faces = self.detect_faces(frame)
        
        if not faces:
            return None
        
        # Check for overlap with region
        region_x1, region_y1, region_x2, region_y2 = region_bbox
        region_area = (region_x2 - region_x1) * (region_y2 - region_y1)
        
        best_face = None
        best_overlap = 0.0
        
        for face_bbox, confidence in faces:
            face_x1, face_y1, face_x2, face_y2 = face_bbox
            
            # Calculate intersection
            inter_x1 = max(region_x1, face_x1)
            inter_y1 = max(region_y1, face_y1)
            inter_x2 = min(region_x2, face_x2)
            inter_y2 = min(region_y2, face_y2)
            
            if inter_x2 > inter_x1 and inter_y2 > inter_y1:
                inter_area = (inter_x2 - inter_x1) * (inter_y2 - inter_y1)
                overlap = inter_area / region_area
                
                if overlap > best_overlap:
                    best_overlap = overlap
                    best_face = (face_bbox, confidence)
        
        if best_overlap >= min_overlap:
            return best_face
        
        return None
    
    def filter_faces_from_persons(
        self,
        frame: np.ndarray,
        person_bboxes: List[Tuple[int, int, int, int]]
    ) -> List[Optional[Tuple[Tuple[int, int, int, int], float]]]:
        """
        For each person detection, find the corresponding face (if visible).
        
        Args:
            frame: Input frame
            person_bboxes: List of person bounding boxes
            
        Returns:
            List of face detections (one per person), None if no face found
        """
        # Get all faces in frame
        all_faces = self.detect_faces(frame)
        
        if not all_faces:
            return [None] * len(person_bboxes)
        
        results = []
        used_faces = set()
        
        for person_bbox in person_bboxes:
            # Estimate face region (upper 30% of person box)
            px1, py1, px2, py2 = person_bbox
            person_height = py2 - py1
            face_region_y2 = py1 + int(person_height * 0.3)
            face_region = (px1, py1, px2, face_region_y2)
            
            # Find best matching face
            best_face = None
            best_score = 0.0
            best_idx = -1
            
            for idx, (face_bbox, confidence) in enumerate(all_faces):
                if idx in used_faces:
                    continue
                
                fx1, fy1, fx2, fy2 = face_bbox
                face_center_y = (fy1 + fy2) / 2
                
                # Check if face is in upper portion of person box
                if face_center_y < face_region_y2:
                    # Calculate horizontal overlap
                    inter_x1 = max(px1, fx1)
                    inter_x2 = min(px2, fx2)
                    
                    if inter_x2 > inter_x1:
                        overlap = (inter_x2 - inter_x1) / (px2 - px1)
                        score = overlap * confidence
                        
                        if score > best_score:
                            best_score = score
                            best_face = (face_bbox, confidence)
                            best_idx = idx
            
            if best_face and best_score > 0.2:  # Minimum score threshold
                results.append(best_face)
                used_faces.add(best_idx)
            else:
                results.append(None)
        
        return results

