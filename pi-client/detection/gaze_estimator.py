"""
MobileGaze gaze estimator for Raspberry Pi 5.

Based on: https://github.com/yakhyo/gaze-estimation
Uses lightweight ResNet18 or MobileOne-S0 backbone for gaze estimation.
"""

import logging
import cv2
import numpy as np
import torch
import torch.nn as nn
from typing import Tuple, Optional
from pathlib import Path

logger = logging.getLogger(__name__)


class GazeEstimator:
    """Gaze estimator using MobileGaze models."""
    
    def __init__(self, config: dict):
        """
        Initialize gaze estimator.
        
        Args:
            config: Detection configuration with gaze_threshold, etc.
        """
        self.config = config
        self.gaze_threshold = config.get('gaze_threshold', 15)  # degrees
        self.model = None
        self.device = torch.device('cpu')
        self.input_size = 224
        
        self._load_model()
    
    def _load_model(self):
        """Load MobileGaze ResNet18 model."""
        model_path = Path('models/resnet18.pt')
        
        if not model_path.exists():
            logger.warning("MobileGaze model not found at %s. Gaze estimation will be disabled.", model_path)
            logger.warning("Download from: https://github.com/yakhyo/gaze-estimation/releases/download/v0.0.1/resnet18.pt")
            return
        
        try:
            logger.info("Loading MobileGaze model from %s", model_path)
            
            # Load model checkpoint
            checkpoint = torch.load(model_path, map_location=self.device, weights_only=False)
            
            # Create model (ResNet18 with separate yaw/pitch heads)
            self.model = self._create_resnet18()
            
            # Load weights
            if isinstance(checkpoint, dict) and 'model_state_dict' in checkpoint:
                self.model.load_state_dict(checkpoint['model_state_dict'], strict=False)
            else:
                self.model.load_state_dict(checkpoint, strict=False)
            
            self.model.eval()
            self.model.to(self.device)
            
            # Warm up
            logger.info("Warming up gaze model...")
            dummy_input = torch.zeros(1, 3, self.input_size, self.input_size).to(self.device)
            with torch.no_grad():
                _ = self.model(dummy_input)
            
            logger.info("MobileGaze model loaded successfully")
            
        except Exception as e:
            logger.exception("Failed to load MobileGaze model: %s", e)
            self.model = None
    
    def _create_resnet18(self) -> nn.Module:
        """
        Create ResNet18 for gaze estimation matching MobileGaze architecture.
        
        Uses separate fc_yaw and fc_pitch layers.
        """
        try:
            import torchvision.models as models
            
            # Use pretrained ResNet18 backbone
            resnet = models.resnet18(weights=None)
            
            # Get the number of features from the last layer
            num_features = resnet.fc.in_features
            
            # Remove the original fc layer
            resnet.fc = nn.Identity()
            
            # Create a wrapper model with separate yaw and pitch heads
            # MobileGaze uses 90 bins for classification
            class GazeResNet(nn.Module):
                def __init__(self, backbone, num_features, num_bins=90):
                    super().__init__()
                    self.backbone = backbone
                    self.fc_yaw = nn.Linear(num_features, num_bins)
                    self.fc_pitch = nn.Linear(num_features, num_bins)
                    self.num_bins = num_bins
                
                def forward(self, x):
                    features = self.backbone(x)
                    yaw_logits = self.fc_yaw(features)
                    pitch_logits = self.fc_pitch(features)
                    
                    # Convert logits to angles (bins represent -90 to 90 degrees)
                    yaw_bins = torch.softmax(yaw_logits, dim=1)
                    pitch_bins = torch.softmax(pitch_logits, dim=1)
                    
                    # Expected value of bin predictions
                    idx_tensor = torch.arange(self.num_bins, dtype=yaw_bins.dtype, device=x.device)
                    yaw_pred = torch.sum(yaw_bins * idx_tensor, dim=1, keepdim=True)
                    pitch_pred = torch.sum(pitch_bins * idx_tensor, dim=1, keepdim=True)
                    
                    # Convert bin index to degrees (-90 to 90)
                    half_bins = torch.tensor(self.num_bins / 2, dtype=yaw_pred.dtype, device=x.device)
                    scale = torch.tensor(180.0 / self.num_bins, dtype=yaw_pred.dtype, device=x.device)
                    
                    yaw_degrees = (yaw_pred - half_bins) * scale
                    pitch_degrees = (pitch_pred - half_bins) * scale
                    
                    return torch.cat([yaw_degrees, pitch_degrees], dim=1)
            
            return GazeResNet(resnet, num_features)
            
        except Exception as e:
            logger.error("Failed to create ResNet18 model: %s", e)
            raise
    
    def preprocess_face(self, face_crop: np.ndarray) -> Optional[torch.Tensor]:
        """
        Preprocess face crop for gaze estimation.
        
        Args:
            face_crop: BGR image from OpenCV
            
        Returns:
            Preprocessed tensor or None if preprocessing fails
        """
        if face_crop is None or face_crop.size == 0:
            return None
        
        try:
            # Resize to model input size
            face_resized = cv2.resize(face_crop, (self.input_size, self.input_size))
            
            # Convert BGR to RGB
            face_rgb = cv2.cvtColor(face_resized, cv2.COLOR_BGR2RGB)
            
            # Normalize to [0, 1]
            face_normalized = face_rgb.astype(np.float32) / 255.0
            
            # Standardize (ImageNet stats)
            mean = np.array([0.485, 0.456, 0.406])
            std = np.array([0.229, 0.224, 0.225])
            face_normalized = (face_normalized - mean) / std
            
            # Convert to tensor (CHW format)
            face_tensor = torch.from_numpy(face_normalized).permute(2, 0, 1).unsqueeze(0)
            face_tensor = face_tensor.to(dtype=torch.float32, device=self.device)
            
            return face_tensor
            
        except Exception as e:
            logger.error("Error preprocessing face: %s", e)
            return None
    
    def estimate_gaze(self, face_crop: np.ndarray) -> Optional[dict]:
        """
        Estimate gaze direction from face crop.
        
        Args:
            face_crop: Face region (BGR image from OpenCV)
            
        Returns:
            Dictionary with gaze information:
            {
                'yaw': float (degrees, -90 to 90),
                'pitch': float (degrees, -90 to 90),
                'looking': bool (True if looking at screen)
            }
        """
        if self.model is None:
            return None
        
        # Preprocess
        face_tensor = self.preprocess_face(face_crop)
        if face_tensor is None:
            return None
        
        try:
            # Run inference
            with torch.no_grad():
                output = self.model(face_tensor)
            
            # Extract yaw and pitch (already in degrees from model)
            yaw = output[0, 0].item()
            pitch = output[0, 1].item()
            
            # Determine if looking at screen
            # Assuming screen is at 0° yaw, 0° pitch
            # Use stricter threshold and consider both angles together
            yaw_within_threshold = abs(yaw) < self.gaze_threshold
            pitch_within_threshold = abs(pitch) < self.gaze_threshold
            looking = yaw_within_threshold and pitch_within_threshold
            
            # Log for debugging
            logger.debug(
                "Gaze: yaw=%.1f° (threshold: %s), pitch=%.1f° (threshold: %s), looking=%s",
                yaw, "✓" if yaw_within_threshold else "✗",
                pitch, "✓" if pitch_within_threshold else "✗",
                looking
            )
            
            return {
                'yaw': yaw,
                'pitch': pitch,
                'looking': looking,
                'yaw_within_threshold': yaw_within_threshold,
                'pitch_within_threshold': pitch_within_threshold
            }
            
        except Exception as e:
            logger.error("Error during gaze estimation: %s", e)
            return None
    
    def estimate_batch(self, face_crops: list) -> list:
        """
        Estimate gaze for multiple faces (batch processing).
        
        Args:
            face_crops: List of face crops
            
        Returns:
            List of gaze estimation results
        """
        if self.model is None or not face_crops:
            return []
        
        results = []
        
        # Preprocess all faces
        face_tensors = []
        valid_indices = []
        
        for i, face_crop in enumerate(face_crops):
            face_tensor = self.preprocess_face(face_crop)
            if face_tensor is not None:
                face_tensors.append(face_tensor)
                valid_indices.append(i)
        
        if not face_tensors:
            return []
        
        try:
            # Batch inference
            batch_tensor = torch.cat(face_tensors, dim=0)
            
            with torch.no_grad():
                outputs = self.model(batch_tensor)
            
            # Process outputs (already in degrees from model)
            for idx in range(outputs.shape[0]):
                yaw = outputs[idx, 0].item()
                pitch = outputs[idx, 1].item()
                looking = (abs(yaw) < self.gaze_threshold and 
                          abs(pitch) < self.gaze_threshold)
                
                results.append({
                    'yaw': yaw,
                    'pitch': pitch,
                    'looking': looking
                })
            
            return results
            
        except Exception as e:
            logger.error("Error during batch gaze estimation: %s", e)
            return []
    
    def visualize_gaze(
        self,
        frame: np.ndarray,
        face_bbox: Tuple[int, int, int, int],
        gaze_result: dict
    ) -> np.ndarray:
        """
        Draw gaze visualization on frame.
        
        Args:
            frame: Input frame
            face_bbox: Face bounding box (x1, y1, x2, y2)
            gaze_result: Gaze estimation result
            
        Returns:
            Frame with gaze visualization
        """
        vis_frame = frame.copy()
        x1, y1, x2, y2 = face_bbox
        
        # Draw face box
        color = (0, 255, 0) if gaze_result['looking'] else (0, 0, 255)
        cv2.rectangle(vis_frame, (x1, y1), (x2, y2), color, 2)
        
        # Draw gaze direction arrow
        center_x = (x1 + x2) // 2
        center_y = (y1 + y2) // 2
        
        # Convert angles to arrow endpoint
        arrow_length = 50
        yaw_rad = np.deg2rad(gaze_result['yaw'])
        pitch_rad = np.deg2rad(gaze_result['pitch'])
        
        end_x = int(center_x + arrow_length * np.sin(yaw_rad))
        end_y = int(center_y - arrow_length * np.sin(pitch_rad))
        
        cv2.arrowedLine(vis_frame, (center_x, center_y), (end_x, end_y), color, 2)
        
        # Draw label
        label = f"Looking: {gaze_result['looking']}"
        cv2.putText(
            vis_frame,
            label,
            (x1, y1 - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            color,
            2
        )
        
        return vis_frame

