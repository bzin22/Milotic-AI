"""
Debug visualizer for person detection and gaze estimation.

Displays camera feed with overlaid detection bounding boxes, gaze arrows, and stats.
"""

import cv2
import numpy as np
from typing import List, Dict, Optional


class DebugVisualizer:
    """Real-time visualization of detection pipeline results."""
    
    def __init__(self, window_name: str = "Reframe Pi Client - Debug View"):
        """
        Initialize debug visualizer.
        
        Args:
            window_name: Name for OpenCV window
        """
        self.window_name = window_name
        self.font = cv2.FONT_HERSHEY_SIMPLEX
        self.font_scale = 0.6
        self.thickness = 2
        
        # Colors (BGR format)
        self.color_person = (0, 255, 0)  # Green for person boxes
        self.color_face = (255, 0, 255)  # Magenta for face boxes
        self.color_looking = (0, 255, 0)  # Green for looking
        self.color_not_looking = (0, 0, 255)  # Red for not looking
        self.color_text = (255, 255, 255)  # White for text
        self.color_bg = (0, 0, 0)  # Black for text background
        
    def visualize(
        self,
        frame: np.ndarray,
        detections: List[Dict],
        gaze_results: List[Dict],
        stats: Dict,
        l2cs_results: Optional[List[Dict]] = None
    ) -> np.ndarray:
        """
        Create visualization with all overlays.
        
        Args:
            frame: Input frame (BGR)
            detections: List of person detections with bboxes
            gaze_results: List of gaze estimation results (MobileGaze)
            stats: Pipeline statistics (fps, counts, etc.)
            l2cs_results: List of L2CS gaze estimation results (optional)
            
        Returns:
            Frame with visualizations
        """
        vis_frame = frame.copy()
        
        # Draw person bounding boxes
        for detection in detections:
            self._draw_person_box(vis_frame, detection)
        
        # Draw face regions and gaze information
        for i, detection in enumerate(detections):
            mobile_gaze = gaze_results[i] if i < len(gaze_results) else None
            l2cs_gaze = l2cs_results[i] if l2cs_results and i < len(l2cs_results) else None
            self._draw_gaze_info(vis_frame, detection, mobile_gaze, l2cs_gaze)
        
        # Draw stats overlay
        self._draw_stats_overlay(vis_frame, stats, len(detections), 
                                 sum(1 for g in gaze_results if g and g.get('looking', False)))
        
        return vis_frame
    
    def _draw_person_box(self, frame: np.ndarray, detection: Dict):
        """Draw person bounding box."""
        x1, y1, x2, y2 = detection['bbox']
        conf = detection['confidence']
        
        # Draw bounding box
        cv2.rectangle(frame, (x1, y1), (x2, y2), self.color_person, 2)
        
        # Draw label with background
        label = f"Person {conf:.2f}"
        self._draw_text_with_background(frame, label, (x1, y1 - 10))
    
    def _draw_gaze_info(
        self,
        frame: np.ndarray,
        detection: Dict,
        mobile_gaze: Optional[Dict],
        l2cs_gaze: Optional[Dict] = None
    ):
        """Draw gaze information including face box and gaze arrows for both models."""
        x1, y1, x2, y2 = detection['bbox']
        
        # If no gaze results, show "Face not visible"
        if not mobile_gaze and not l2cs_gaze:
            # Draw message on person box
            msg_x = x1 + 10
            msg_y = y1 + 30
            self._draw_text_with_background(
                frame, 
                "FACE NOT VISIBLE", 
                (msg_x, msg_y),
                color=(0, 165, 255)  # Orange
            )
            self._draw_text_with_background(
                frame, 
                "(Person turned away)", 
                (msg_x, msg_y + 25),
                color=(200, 200, 200)
            )
            return
        
        # Calculate face region (upper 40% of person box)
        person_height = y2 - y1
        face_height = int(person_height * 0.4)
        face_y2 = y1 + face_height
        
        # Expand face box slightly
        width = x2 - x1
        expand = int(width * 0.2)
        face_x1 = max(0, x1 - expand)
        face_y1 = max(0, y1 - expand)
        face_x2 = min(frame.shape[1], x2 + expand)
        face_y2 = min(frame.shape[0], face_y2 + int(face_height * 0.2))
        
        # Draw face bounding box
        cv2.rectangle(frame, (face_x1, face_y1), (face_x2, face_y2), 
                     self.color_face, 1)
        
        # Calculate center of face
        center_x = (face_x1 + face_x2) // 2
        center_y = (face_y1 + face_y2) // 2
        
        # Draw "looking zone" circle to visualize threshold
        arrow_length = 150
        looking_zone_radius = int(arrow_length * np.sin(np.deg2rad(10)))
        cv2.circle(frame, (center_x, center_y), looking_zone_radius, 
                  self.color_looking, 2)
        
        # Draw crosshair at center to show "looking straight at camera"
        crosshair_size = 15
        cv2.line(frame, (center_x - crosshair_size, center_y), 
                (center_x + crosshair_size, center_y), self.color_looking, 2)
        cv2.line(frame, (center_x, center_y - crosshair_size), 
                (center_x, center_y + crosshair_size), self.color_looking, 2)
        
        text_y = face_y2 + 20
        
        # Draw MobileGaze arrow (Cyan color)
        if mobile_gaze:
            self._draw_single_gaze_arrow(
                frame, center_x, center_y, mobile_gaze, 
                arrow_length, (255, 255, 0), "MobileGaze"  # Cyan
            )
            # Draw MobileGaze text
            yaw = mobile_gaze['yaw']
            pitch = mobile_gaze['pitch']
            looking = mobile_gaze['looking']
            yaw_ok = mobile_gaze.get('yaw_within_threshold', True)
            pitch_ok = mobile_gaze.get('pitch_within_threshold', True)
            
            yaw_indicator = "✓" if yaw_ok else "✗"
            pitch_indicator = "✓" if pitch_ok else "✗"
            status_icon = "✓" if looking else "✗"
            
            mobile_text = f"MobileGaze: Y:{yaw:.1f}° {yaw_indicator} P:{pitch:.1f}° {pitch_indicator} {status_icon}"
            self._draw_text_with_background(frame, mobile_text, (face_x1, text_y), 
                                           color=(255, 255, 0))
            text_y += 25
        
        # Draw L2CS arrow (Magenta color)
        if l2cs_gaze:
            self._draw_single_gaze_arrow(
                frame, center_x, center_y, l2cs_gaze, 
                arrow_length, (255, 0, 255), "L2CS"  # Magenta
            )
            # Draw L2CS text
            yaw = l2cs_gaze['yaw']
            pitch = l2cs_gaze['pitch']
            looking = l2cs_gaze['looking']
            yaw_ok = l2cs_gaze.get('yaw_within_threshold', True)
            pitch_ok = l2cs_gaze.get('pitch_within_threshold', True)
            
            yaw_indicator = "✓" if yaw_ok else "✗"
            pitch_indicator = "✓" if pitch_ok else "✗"
            status_icon = "✓" if looking else "✗"
            
            l2cs_text = f"L2CS: Y:{yaw:.1f}° {yaw_indicator} P:{pitch:.1f}° {pitch_indicator} {status_icon}"
            self._draw_text_with_background(frame, l2cs_text, (face_x1, text_y),
                                           color=(255, 0, 255))
            text_y += 25
        
        # Draw threshold text
        self._draw_text_with_background(frame, "Threshold: ±10°", (face_x1, text_y),
                                        color=(200, 200, 200))
    
    def _draw_single_gaze_arrow(
        self,
        frame: np.ndarray,
        center_x: int,
        center_y: int,
        gaze_result: Dict,
        arrow_length: int,
        color: tuple,
        label: str
    ):
        """Draw a single gaze arrow with specified color."""
        yaw = gaze_result['yaw']
        pitch = gaze_result['pitch']
        
        # Convert angles to arrow direction
        yaw_rad = np.deg2rad(yaw)
        pitch_rad = np.deg2rad(pitch)
        
        end_x = int(center_x + arrow_length * np.sin(yaw_rad))
        # Flip y-axis: positive pitch (looking up) should point up (decrease y)
        # Since y increases downward in image coords, we add instead of subtract
        end_y = int(center_y + arrow_length * np.sin(pitch_rad))
        
        # Draw arrow
        arrow_thickness = 4
        cv2.arrowedLine(frame, (center_x, center_y), (end_x, end_y), 
                       color, arrow_thickness, tipLength=0.4)
        
        # Draw small label at arrow tip
        cv2.putText(frame, label, (end_x + 5, end_y), 
                   self.font, 0.4, color, 1, cv2.LINE_AA)
    
    def _draw_stats_overlay(
        self,
        frame: np.ndarray,
        stats: Dict,
        person_count: int,
        looking_count: int
    ):
        """Draw statistics overlay in top-left corner."""
        h, w = frame.shape[:2]
        
        # Semi-transparent background
        overlay = frame.copy()
        cv2.rectangle(overlay, (10, 10), (350, 160), self.color_bg, -1)
        cv2.addWeighted(overlay, 0.7, frame, 0.3, 0, frame)
        
        # Stats text
        y_offset = 35
        line_height = 25
        
        stats_lines = [
            f"FPS: {stats.get('fps', 0):.2f}",
            f"People Detected: {person_count}",
            f"People Looking: {looking_count}",
            f"Frames Processed: {stats.get('frames_processed', 0)}",
            f"Session: {stats.get('session_id', 'N/A')[:8]}..."
        ]
        
        for i, line in enumerate(stats_lines):
            y = y_offset + i * line_height
            cv2.putText(frame, line, (20, y), self.font, self.font_scale, 
                       self.color_text, self.thickness)
    
    def _draw_text_with_background(
        self,
        frame: np.ndarray,
        text: str,
        position: tuple,
        color: tuple = None
    ):
        """Draw text with a background rectangle for better visibility."""
        if color is None:
            color = self.color_text
        
        x, y = position
        
        # Get text size
        (text_width, text_height), baseline = cv2.getTextSize(
            text, self.font, self.font_scale, self.thickness
        )
        
        # Draw background rectangle
        cv2.rectangle(
            frame,
            (x, y - text_height - 5),
            (x + text_width + 5, y + baseline),
            self.color_bg,
            -1
        )
        
        # Draw text
        cv2.putText(frame, text, (x, y), self.font, self.font_scale, 
                   color, self.thickness)
    
    def show(self, frame: np.ndarray) -> bool:
        """
        Display frame in window.
        
        Args:
            frame: Frame to display
            
        Returns:
            True to continue, False to quit (on 'q' press)
        """
        cv2.imshow(self.window_name, frame)
        
        # Check for 'q' key to quit
        key = cv2.waitKey(1) & 0xFF
        return key != ord('q')
    
    def close(self):
        """Close visualization window."""
        cv2.destroyAllWindows()

