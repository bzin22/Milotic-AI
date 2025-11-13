"""
Media cache manager for offline ad display.

Downloads and caches ad media locally for offline operation.
"""

import logging
import requests
import hashlib
from pathlib import Path
from datetime import datetime, timedelta
from typing import Optional

logger = logging.getLogger(__name__)


class MediaCache:
    """Manages local cache of ad media files."""
    
    def __init__(self, cache_dir: str = 'cache/media', retention_days: int = 7):
        """
        Initialize media cache.
        
        Args:
            cache_dir: Directory for cached media
            retention_days: Number of days to retain cached files
        """
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        self.retention_days = retention_days
        
        logger.info("Media cache initialized at %s", self.cache_dir)
    
    def download_media(self, url: str, ad_id: str) -> Optional[str]:
        """
        Download media file and cache locally.
        
        Args:
            url: URL of media file
            ad_id: ID of ad (for caching)
            
        Returns:
            Path to cached file or None if download failed
        """
        # Generate cache key from URL
        url_hash = hashlib.md5(url.encode()).hexdigest()
        file_ext = self._get_file_extension(url)
        cache_filename = f"{ad_id}_{url_hash}{file_ext}"
        cache_path = self.cache_dir / cache_filename
        
        # Return cached file if exists
        if cache_path.exists():
            logger.debug("Using cached media: %s", cache_filename)
            return str(cache_path.absolute())
        
        # Download file
        logger.info("Downloading media from %s", url)
        
        try:
            response = requests.get(url, timeout=30, stream=True)
            response.raise_for_status()
            
            with open(cache_path, 'wb') as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            logger.info("Media cached: %s (%d bytes)", cache_filename, cache_path.stat().st_size)
            return str(cache_path.absolute())
            
        except Exception as e:
            logger.error("Failed to download media from %s: %s", url, e)
            return None
    
    def _get_file_extension(self, url: str) -> str:
        """Extract file extension from URL."""
        url_lower = url.lower()
        
        if '.jpg' in url_lower or '.jpeg' in url_lower:
            return '.jpg'
        elif '.png' in url_lower:
            return '.png'
        elif '.webp' in url_lower:
            return '.webp'
        elif '.mp4' in url_lower:
            return '.mp4'
        elif '.gif' in url_lower:
            return '.gif'
        else:
            return '.dat'
    
    def cleanup_old_files(self):
        """Remove cached files older than retention period."""
        logger.info("Cleaning up old cached files...")
        
        cutoff_date = datetime.now() - timedelta(days=self.retention_days)
        removed_count = 0
        removed_bytes = 0
        
        for file_path in self.cache_dir.glob('*'):
            if not file_path.is_file():
                continue
            
            # Check file age
            file_mtime = datetime.fromtimestamp(file_path.stat().st_mtime)
            
            if file_mtime < cutoff_date:
                file_size = file_path.stat().st_size
                file_path.unlink()
                removed_count += 1
                removed_bytes += file_size
                logger.debug("Removed old cache file: %s", file_path.name)
        
        if removed_count > 0:
            logger.info(
                "Cleanup complete: removed %d files (%d KB)",
                removed_count,
                removed_bytes // 1024
            )
    
    def get_cache_stats(self) -> dict:
        """
        Get cache statistics.
        
        Returns:
            Dictionary with cache stats
        """
        files = list(self.cache_dir.glob('*'))
        total_size = sum(f.stat().st_size for f in files if f.is_file())
        
        return {
            'file_count': len(files),
            'total_size_mb': total_size / (1024 * 1024),
            'cache_dir': str(self.cache_dir.absolute())
        }
    
    def preload_ads(self, ads: list):
        """
        Preload multiple ads into cache.
        
        Args:
            ads: List of ad data dictionaries
        """
        logger.info("Preloading %d ads into cache", len(ads))
        
        for ad in ads:
            ad_id = ad.get('id')
            image_url = ad.get('imageUrl')
            
            if image_url and image_url.startswith('http'):
                self.download_media(image_url, ad_id)

