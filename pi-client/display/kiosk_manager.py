"""
Kiosk manager for fullscreen ad display using Chromium.

Handles launching Chromium in kiosk mode and updating displayed content.
"""

import logging
import subprocess
import os
import signal
import time
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


class KioskManager:
    """Manages fullscreen display of ads in kiosk mode."""
    
    def __init__(self, config: dict):
        """
        Initialize kiosk manager.
        
        Args:
            config: Display configuration
        """
        self.config = config
        self.kiosk_mode = config.get('kiosk_mode', True)
        self.resolution = config.get('resolution', '1920x1080')
        self.fullscreen = config.get('fullscreen', True)
        self.react_display_url = config.get('react_display_url')
        
        self.chromium_process = None
        self.current_ad_path = None
        
        # Setup cache directory for display (fallback if React URL not available)
        self.display_cache_dir = Path('cache/media')
        self.display_cache_dir.mkdir(parents=True, exist_ok=True)
        
        # Create default ad HTML (fallback)
        if not self.react_display_url:
            self._create_default_ad()
    
    def _create_default_ad(self):
        """Create default ad to display on startup."""
        default_html = """
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            font-family: Arial, sans-serif;
            color: white;
        }
        .container {
            text-align: center;
            padding: 40px;
        }
        h1 {
            font-size: 72px;
            margin: 0 0 20px 0;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        p {
            font-size: 32px;
            opacity: 0.9;
        }
        .pulse {
            animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1 class="pulse">Reframe</h1>
        <p>Waiting for content...</p>
    </div>
</body>
</html>
"""
        default_path = self.display_cache_dir / 'default.html'
        with open(default_path, 'w') as f:
            f.write(default_html)
        
        self.current_ad_path = default_path
    
    def start(self):
        """Start kiosk display."""
        if not self.kiosk_mode:
            logger.info("Kiosk mode disabled, skipping display manager")
            return
        
        # Check if running on Linux (Raspberry Pi)
        if os.name != 'posix':
            logger.warning("Kiosk mode only supported on Linux, simulating display")
            return
        
        # Check if Chromium is installed
        chromium_bin = self._find_chromium()
        if not chromium_bin:
            logger.warning("Chromium not found, display will not start")
            logger.warning("Install with: sudo apt-get install chromium-browser")
            return
        
        logger.info("Starting Chromium kiosk...")
        
        # Determine URL to display
        if self.react_display_url:
            display_url = self.react_display_url
            logger.info("Using React display URL: %s", display_url)
        else:
            display_url = f'file://{self.current_ad_path.absolute()}'
            logger.info("Using local HTML fallback: %s", display_url)
        
        # Build Chromium command
        cmd = [
            chromium_bin,
            '--kiosk',
            '--noerrdialogs',
            '--disable-infobars',
            '--no-first-run',
            '--disable-features=TranslateUI',
            '--disable-session-crashed-bubble',
            '--disable-component-update',
            display_url
        ]
        
        if self.fullscreen:
            cmd.append('--start-fullscreen')
        
        try:
            # Set DISPLAY environment variable if not set
            env = os.environ.copy()
            if 'DISPLAY' not in env:
                env['DISPLAY'] = ':0'
            
            self.chromium_process = subprocess.Popen(
                cmd,
                env=env,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            
            logger.info("Chromium kiosk started (PID: %d)", self.chromium_process.pid)
            
        except Exception as e:
            logger.exception("Failed to start Chromium: %s", e)
    
    def _find_chromium(self) -> Optional[str]:
        """Find Chromium binary."""
        chromium_paths = [
            '/usr/bin/chromium-browser',
            '/usr/bin/chromium',
            '/snap/bin/chromium'
        ]
        
        for path in chromium_paths:
            if os.path.exists(path):
                return path
        
        return None
    
    def update_ad(self, ad_data: dict):
        """
        Update displayed ad.
        
        Args:
            ad_data: Ad data with imageUrl or content
        """
        logger.info("Updating displayed ad: %s", ad_data.get('id', 'unknown'))
        
        # Generate HTML for ad
        html_path = self._generate_ad_html(ad_data)
        
        if html_path:
            self.current_ad_path = html_path
            self._reload_display()
    
    def _generate_ad_html(self, ad_data: dict) -> Optional[Path]:
        """
        Generate HTML file for ad display.
        
        Args:
            ad_data: Ad data
            
        Returns:
            Path to generated HTML file
        """
        ad_id = ad_data.get('id', 'unknown')
        image_url = ad_data.get('imageUrl')
        headline = ad_data.get('headline', '')
        body_text = ad_data.get('bodyText', '')
        
        if not image_url:
            logger.warning("No image URL in ad data")
            return None
        
        # Download image if it's a URL
        image_path = image_url
        if image_url.startswith('http'):
            from .media_cache import MediaCache
            media_cache = MediaCache()
            image_path = media_cache.download_media(image_url, ad_id)
        
        html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {{
            margin: 0;
            padding: 0;
            background: black;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            overflow: hidden;
        }}
        .ad-container {{
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }}
        .ad-image {{
            max-width: 100%;
            max-height: 80vh;
            object-fit: contain;
        }}
        .ad-text {{
            color: white;
            text-align: center;
            padding: 20px;
            font-family: Arial, sans-serif;
        }}
        .ad-headline {{
            font-size: 48px;
            font-weight: bold;
            margin: 20px 0 10px 0;
        }}
        .ad-body {{
            font-size: 28px;
            opacity: 0.9;
        }}
    </style>
</head>
<body>
    <div class="ad-container">
        <img src="{image_path}" alt="Ad" class="ad-image" />
        <div class="ad-text">
            <div class="ad-headline">{headline}</div>
            <div class="ad-body">{body_text}</div>
        </div>
    </div>
</body>
</html>
"""
        
        html_path = self.display_cache_dir / f'ad_{ad_id}.html'
        with open(html_path, 'w') as f:
            f.write(html_content)
        
        return html_path
    
    def _reload_display(self):
        """Reload Chromium to show updated ad."""
        if not self.chromium_process:
            return
        
        # Restart Chromium to show new ad
        self.stop()
        time.sleep(1)
        self.start()
    
    def stop(self):
        """Stop kiosk display."""
        if self.chromium_process:
            logger.info("Stopping Chromium kiosk...")
            
            try:
                self.chromium_process.terminate()
                self.chromium_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                logger.warning("Chromium did not terminate, killing process")
                self.chromium_process.kill()
            
            self.chromium_process = None
            logger.info("Chromium kiosk stopped")

