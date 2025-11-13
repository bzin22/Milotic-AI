"""
L2CS-Net gaze estimator for Pi client.
Uses L2CS-Net model for gaze estimation.
"""
import logging
import pathlib
from typing import List, Dict, Optional, Tuple
import numpy as np
import cv2
import torch
import torch.nn as nn

logger = logging.getLogger(__name__)


class L2CSGazeEstimator:
    """
    L2CS-Net gaze estimator.
    
    Uses L2CS-Net architecture (ResNet-based) for gaze estimation.
    """
    
    def __init__(
        self,
        model_path: str,
        arch: str = 'ResNet50',
        device: str = 'cpu',
        gaze_threshold: float = 15.0
    ):
        """
        Initialize L2CS gaze estimator.
        
        Args:
            model_path: Path to L2CS model weights (.pkl)
            arch: Architecture (ResNet18, ResNet34, ResNet50, ResNet101, ResNet152)
            device: Device to use ('cpu' or 'cuda')
            gaze_threshold: Threshold in degrees for "looking" determination
        """
        self.model_path = pathlib.Path(model_path)
        self.arch = arch
        self.device = torch.device(device)
        self.gaze_threshold = gaze_threshold
        self.input_size = (224, 224)  # L2CS uses 224x224
        
        # Import L2CS modules
        try:
            from l2cs import getArch
            self.getArch = getArch
        except ImportError:
            logger.error("L2CS-Net not installed. Install with: pip install git+https://github.com/edavalosanaya/L2CS-Net.git@main")
            raise
        
        # Load model
        self.model = None
        self.softmax = nn.Softmax(dim=1)
        self.idx_tensor = None
        self._load_model()
        
        logger.info("L2CS gaze estimator initialized with model: %s", model_path)
    
    def _load_model(self):
        """Load the L2CS model."""
        try:
            # Create model
            self.model = self.getArch(self.arch, 90)
            
            # Load weights
            if not self.model_path.exists():
                logger.error("Model file not found: %s", self.model_path)
                raise FileNotFoundError(f"Model file not found: {self.model_path}")
            
            self.model.load_state_dict(torch.load(self.model_path, map_location=self.device))
            self.model.to(self.device)
            self.model.eval()
            
            # Create index tensor for converting bins to degrees
            self.idx_tensor = torch.FloatTensor([idx for idx in range(90)]).to(self.device)
            
            logger.info("L2CS model loaded successfully")
            
        except Exception as e:
            logger.error("Failed to load L2CS model: %s", e)
            raise
    
    def preprocess_face(self, face_img: np.ndarray) -> torch.Tensor:
        """
        Preprocess face image for L2CS.
        
        Args:
            face_img: Face image (BGR format)
            
        Returns:
            Preprocessed tensor ready for model
        """
        # Convert BGR to RGB
        face_rgb = cv2.cvtColor(face_img, cv2.COLOR_BGR2RGB)
        
        # Resize to 224x224
        face_resized = cv2.resize(face_rgb, self.input_size)
        
        # Convert to tensor and normalize
        face_tensor = torch.from_numpy(face_resized).float()
        face_tensor = face_tensor.permute(2, 0, 1)  # HWC to CHW
        face_tensor = face_tensor.unsqueeze(0)  # Add batch dimension
        
        # Normalize (L2CS uses standard ImageNet normalization)
        mean = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
        std = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
        face_tensor = (face_tensor / 255.0 - mean) / std
        
        return face_tensor.to(self.device)
    
    def estimate_batch(
        self,
        frame: np.ndarray,
        face_boxes: List[Tuple[int, int, int, int]]
    ) -> List[Optional[Dict]]:
        """
        Estimate gaze for multiple faces.
        
        Args:
            frame: Input frame (BGR format)
            face_boxes: List of face bounding boxes (x1, y1, x2, y2)
            
        Returns:
            List of gaze results (one per face), each containing:
                - yaw: Horizontal gaze angle in degrees
                - pitch: Vertical gaze angle in degrees
                - looking: Boolean indicating if looking at screen
        """
        if not face_boxes:
            return []
        
        results = []
        
        try:
            # Extract and preprocess all faces
            face_tensors = []
            for x1, y1, x2, y2 in face_boxes:
                # Ensure coordinates are valid
                x1, y1 = max(0, int(x1)), max(0, int(y1))
                x2, y2 = min(frame.shape[1], int(x2)), min(frame.shape[0], int(y2))
                
                if x2 <= x1 or y2 <= y1:
                    results.append(None)
                    continue
                
                # Extract face
                face_img = frame[y1:y2, x1:x2]
                
                if face_img.size == 0:
                    results.append(None)
                    continue
                
                # Preprocess
                face_tensor = self.preprocess_face(face_img)
                face_tensors.append(face_tensor)
            
            if not face_tensors:
                return [None] * len(face_boxes)
            
            # Batch process
            batch_tensor = torch.cat(face_tensors, dim=0)
            
            # Run inference
            with torch.no_grad():
                gaze_pitch, gaze_yaw = self.model(batch_tensor)
                
                # Apply softmax
                pitch_predicted = self.softmax(gaze_pitch)
                yaw_predicted = self.softmax(gaze_yaw)
                
                # Convert bins to continuous degrees
                # L2CS outputs 90 bins, each representing 4 degrees from -180 to 180
                pitch_deg = torch.sum(pitch_predicted * self.idx_tensor, dim=1) * 4 - 180
                yaw_deg = torch.sum(yaw_predicted * self.idx_tensor, dim=1) * 4 - 180
                
                # Convert to numpy
                pitch_deg = pitch_deg.cpu().numpy()
                yaw_deg = yaw_deg.cpu().numpy()
            
            # Create results for each face
            for i in range(len(pitch_deg)):
                yaw = float(yaw_deg[i])
                pitch = float(pitch_deg[i])
                
                # Determine if looking at screen
                yaw_within_threshold = abs(yaw) < self.gaze_threshold
                pitch_within_threshold = abs(pitch) < self.gaze_threshold
                looking = yaw_within_threshold and pitch_within_threshold
                
                results.append({
                    'yaw': yaw,
                    'pitch': pitch,
                    'looking': looking,
                    'yaw_within_threshold': yaw_within_threshold,
                    'pitch_within_threshold': pitch_within_threshold
                })
            
        except Exception as e:
            logger.error("Error during batch gaze estimation: %s", e)
            return [None] * len(face_boxes)
        
        return results
    
    def estimate_single(
        self,
        frame: np.ndarray,
        face_box: Tuple[int, int, int, int]
    ) -> Optional[Dict]:
        """
        Estimate gaze for a single face.
        
        Args:
            frame: Input frame (BGR format)
            face_box: Face bounding box (x1, y1, x2, y2)
            
        Returns:
            Gaze result dict or None if failed
        """
        results = self.estimate_batch(frame, [face_box])
        return results[0] if results else None

