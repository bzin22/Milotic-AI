"""
Model optimization script for Raspberry Pi 5.

Exports models to TorchScript, ONNX, and optionally quantizes them for faster inference.

Example usage:
    python optimize_models.py --quantize
    python optimize_models.py --export-onnx
"""

import argparse
import logging
import torch
import numpy as np
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def create_parser():
    """Create argument parser."""
    parser = argparse.ArgumentParser(description='Optimize models for Pi5 deployment')
    parser.add_argument('--quantize', action='store_true', help='Apply INT8 quantization')
    parser.add_argument('--export-onnx', action='store_true', help='Export models to ONNX')
    parser.add_argument('--export-torchscript', action='store_true', help='Export models to TorchScript')
    return parser


def optimize_yolo(quantize=False, export_onnx=False, export_torchscript=False):
    """Optimize YOLO model."""
    logger.info("Optimizing YOLO model...")
    
    try:
        from ultralytics import YOLO
        
        model_path = Path('models/yolo11n.pt')
        if not model_path.exists():
            logger.error("YOLO model not found at %s", model_path)
            return
        
        model = YOLO(model_path)
        
        # Export to ONNX
        if export_onnx:
            logger.info("Exporting YOLO to ONNX...")
            onnx_path = model.export(format='onnx', simplify=True, imgsz=320)
            logger.info("YOLO exported to ONNX: %s", onnx_path)
        
        # Export to TorchScript
        if export_torchscript:
            logger.info("Exporting YOLO to TorchScript...")
            torchscript_path = model.export(format='torchscript', imgsz=320)
            logger.info("YOLO exported to TorchScript: %s", torchscript_path)
        
        # INT8 quantization (via ONNX)
        if quantize and export_onnx:
            logger.info("Quantizing YOLO to INT8...")
            int8_path = model.export(format='onnx', simplify=True, imgsz=320, int8=True)
            logger.info("YOLO quantized to INT8: %s", int8_path)
            
    except Exception as e:
        logger.exception("Failed to optimize YOLO: %s", e)


def optimize_gaze_model(quantize=False, export_onnx=False, export_torchscript=False):
    """Optimize MobileGaze model."""
    logger.info("Optimizing MobileGaze model...")
    
    try:
        model_path = Path('models/resnet18.pt')
        if not model_path.exists():
            logger.warning("MobileGaze model not found at %s", model_path)
            return
        
        # Load model
        checkpoint = torch.load(model_path, map_location='cpu')
        
        # Create model architecture
        from detection.gaze_estimator import GazeEstimator
        config = {'gaze_threshold': 15}
        estimator = GazeEstimator(config)
        
        if estimator.model is None:
            logger.error("Failed to load MobileGaze model")
            return
        
        model = estimator.model
        model.eval()
        
        # Create dummy input
        dummy_input = torch.zeros(1, 3, 224, 224)
        
        # Export to TorchScript
        if export_torchscript:
            logger.info("Exporting MobileGaze to TorchScript...")
            traced_model = torch.jit.trace(model, dummy_input)
            output_path = Path('models/resnet18_traced.pt')
            traced_model.save(str(output_path))
            logger.info("MobileGaze exported to TorchScript: %s", output_path)
        
        # Export to ONNX
        if export_onnx:
            logger.info("Exporting MobileGaze to ONNX...")
            output_path = Path('models/resnet18.onnx')
            torch.onnx.export(
                model,
                dummy_input,
                str(output_path),
                export_params=True,
                opset_version=13,
                input_names=['input'],
                output_names=['output'],
                dynamic_axes={'input': {0: 'batch_size'}, 'output': {0: 'batch_size'}}
            )
            logger.info("MobileGaze exported to ONNX: %s", output_path)
        
        # INT8 quantization
        if quantize:
            logger.info("Quantizing MobileGaze to INT8...")
            quantized_model = torch.quantization.quantize_dynamic(
                model,
                {torch.nn.Linear},
                dtype=torch.qint8
            )
            output_path = Path('models/resnet18_int8.pt')
            torch.save(quantized_model.state_dict(), str(output_path))
            logger.info("MobileGaze quantized to INT8: %s", output_path)
            
    except Exception as e:
        logger.exception("Failed to optimize MobileGaze: %s", e)


def main():
    """Main entry point."""
    parser = create_parser()
    args = parser.parse_args()
    
    if not (args.quantize or args.export_onnx or args.export_torchscript):
        logger.info("No optimization specified. Use --quantize, --export-onnx, or --export-torchscript")
        return
    
    logger.info("Starting model optimization...")
    
    # Optimize YOLO
    optimize_yolo(
        quantize=args.quantize,
        export_onnx=args.export_onnx,
        export_torchscript=args.export_torchscript
    )
    
    # Optimize MobileGaze
    optimize_gaze_model(
        quantize=args.quantize,
        export_onnx=args.export_onnx,
        export_torchscript=args.export_torchscript
    )
    
    logger.info("Optimization complete!")


if __name__ == '__main__':
    main()

