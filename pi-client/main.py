"""
Reframe Pi Client - Main entry point.

Example usage:
    python main.py --test-mode
    python main.py --config config.yaml
    python main.py --no-display --debug
"""

import argparse
import logging
import os
import sys
import time
import yaml
from pathlib import Path

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/reframe-pi.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


def create_parser():
    """Create argument parser for the Pi client."""
    parser = argparse.ArgumentParser(
        description='Reframe Pi Client - Person detection and gaze estimation for digital signage'
    )
    parser.add_argument(
        '--config',
        type=str,
        default='config.yaml',
        help='Path to configuration file (default: config.yaml)'
    )
    parser.add_argument(
        '--test-mode',
        action='store_true',
        help='Run in test mode (no Supabase, no display)'
    )
    parser.add_argument(
        '--no-display',
        action='store_true',
        help='Disable kiosk display manager'
    )
    parser.add_argument(
        '--debug',
        action='store_true',
        help='Enable debug logging'
    )
    parser.add_argument(
        '--camera-index',
        type=int,
        default=None,
        help='Override camera index from config'
    )
    parser.add_argument(
        '--visualize',
        action='store_true',
        help='Enable debug visualization window with detection overlays'
    )
    return parser


def load_config(config_path: str) -> dict:
    """Load configuration from YAML file."""
    config_file = Path(config_path)
    if not config_file.exists():
        logger.error("Config file not found: %s", config_path)
        sys.exit(1)
    
    with open(config_file, 'r') as f:
        config = yaml.safe_load(f)
    
    # Expand environment variables
    if 'supabase' in config:
        config['supabase']['url'] = os.path.expandvars(config['supabase']['url'])
        config['supabase']['key'] = os.path.expandvars(config['supabase']['key'])
    
    return config


def main():
    """Main entry point."""
    parser = create_parser()
    args = parser.parse_args()
    
    # Set debug logging if requested
    if args.debug:
        logging.getLogger().setLevel(logging.DEBUG)
        logger.debug("Debug logging enabled")
    
    # Load configuration
    logger.info("Loading configuration from %s", args.config)
    config = load_config(args.config)
    
    # Override camera index if specified
    if args.camera_index is not None:
        config['detection']['camera_index'] = args.camera_index
    
    logger.info("Reframe Pi Client starting...")
    logger.info("Device ID: %s", config['device']['id'])
    logger.info("Device Name: %s", config['device']['name'])
    logger.info("Test Mode: %s", args.test_mode)
    
    try:
        # Import modules here to avoid import errors if dependencies not installed
        from detection.pipeline import DetectionPipeline
        from display.kiosk_manager import KioskManager
        from backend.supabase_client import SupabaseClient
        from backend.realtime_listener import RealtimeListener
        
        # Initialize detection pipeline
        logger.info("Initializing detection pipeline...")
        pipeline = DetectionPipeline(config['detection'], enable_visualization=args.visualize)
        
        # Initialize display manager (unless disabled)
        display_manager = None
        if not args.no_display and not args.test_mode:
            logger.info("Initializing display manager...")
            display_manager = KioskManager(config['display'])
            display_manager.start()
        
        # Initialize Supabase client (unless test mode)
        supabase_client = None
        realtime_listener = None
        if not args.test_mode:
            logger.info("Initializing Supabase client...")
            device_face = config['device'].get('face', 'leader')
            supabase_client = SupabaseClient(
                config['supabase'],
                config['device']['id'],
                config['cache'],
                device_face
            )
            
            # Start realtime listener for ad updates
            logger.info("Starting realtime listener...")
            realtime_listener = RealtimeListener(
                supabase_client,
                config['device']['id'],
                display_manager
            )
            realtime_listener.start()
        
        # Main detection loop
        logger.info("Starting detection loop...")
        frame_count = 0
        start_time = time.time()
        
        while True:
            # Run detection
            result = pipeline.process_frame()
            
            if result is not None:
                frame_count += 1
                
                # Check if user wants to quit (from visualizer)
                if result.get('should_quit', False):
                    logger.info("User requested quit from visualizer")
                    break
                
                # Log results periodically
                if frame_count % 100 == 0:
                    elapsed = time.time() - start_time
                    fps = frame_count / elapsed
                    logger.info(
                        "Processed %d frames (%.2f FPS) - People: %d, Looking: %d",
                        frame_count, fps, result['person_count'], result['looking_count']
                    )
                
                # Send events to Supabase (unless test mode)
                if supabase_client and result.get('event_type'):
                    supabase_client.send_event(result)
            
            # Small delay to prevent CPU overload (skip if visualizing)
            if not args.visualize:
                time.sleep(0.01)
    
    except KeyboardInterrupt:
        logger.info("Shutting down gracefully...")
    except Exception as e:
        logger.exception("Fatal error: %s", e)
        sys.exit(1)
    finally:
        # Cleanup
        if 'pipeline' in locals():
            logger.info("Stopping detection pipeline...")
            pipeline.stop()
        
        if 'display_manager' in locals() and display_manager:
            logger.info("Stopping display manager...")
            display_manager.stop()
        
        if 'realtime_listener' in locals() and realtime_listener:
            logger.info("Stopping realtime listener...")
            realtime_listener.stop()
        
        if 'supabase_client' in locals() and supabase_client:
            logger.info("Syncing queued events...")
            supabase_client.sync_queued_events()
        
        logger.info("Shutdown complete")


if __name__ == '__main__':
    main()
