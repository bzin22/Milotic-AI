import { useEffect, useRef, useState } from 'react';
import { useAtomValue } from 'jotai';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { Location } from '../types/dashboard';
import { mapboxApiKeyAtom } from '../store/atoms';

interface MapboxMapProps {
  locations: Location[];
  onLocationHover?: (location: Location | null) => void;
  onLocationClick?: (location: Location) => void;
  selectedLocation?: Location | null;
}

/**
 * Interactive Mapbox map showing storeBrand locations
 * Features hover interactions and click handling
 */
export function MapboxMap({ locations, onLocationHover, onLocationClick, selectedLocation }: MapboxMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [hoveredLocation, setHoveredLocation] = useState<Location | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const storedMapboxKey = useAtomValue(mapboxApiKeyAtom);

  const getMapboxToken = () => storedMapboxKey || import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const mapboxToken = getMapboxToken();
    if (!mapboxToken) {
      console.error('Mapbox access token not found. Please set VITE_MAPBOX_ACCESS_TOKEN in .env.local or configure it in Settings');
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    // Calculate center from locations
    const center = locations.length > 0
      ? {
          lng: locations.reduce((sum, loc) => sum + loc.coordinates.lng, 0) / locations.length,
          lat: locations.reduce((sum, loc) => sum + loc.coordinates.lat, 0) / locations.length,
        }
      : { lng: -73.9911, lat: 40.7359 }; // Default to Union Square, NYC

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [center.lng, center.lat],
      zoom: 12,
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    // Cleanup
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [locations, storedMapboxKey]);

  // Update markers when locations or selection changes
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Clear existing markers
    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    // Add markers for each location
    locations.forEach((location) => {
      const isSelected = selectedLocation?.id === location.id;

      // Create wrapper for mapbox positioning (CRITICAL for proper positioning)
      const wrapper = document.createElement('div');
      wrapper.style.width = '0';
      wrapper.style.height = '0';
      wrapper.style.position = 'relative';

      // Create the actual marker element as a child
      const el = document.createElement('div');
      el.className = 'location-marker';
      el.style.position = 'absolute';
      el.style.width = isSelected ? '40px' : '32px';
      el.style.height = isSelected ? '40px' : '32px';
      el.style.borderRadius = '50%';
      el.style.border = isSelected ? '4px solid #F59E0B' : '3px solid #FFFFFF';
      el.style.backgroundColor = isSelected ? '#FEF3C7' : '#F59E0B';
      el.style.cursor = 'pointer';
      el.style.transition = 'all 0.3s ease';
      el.style.transform = 'translate(-50%, -50%)';
      el.style.transformOrigin = 'center center';
      el.style.boxShadow = isSelected
        ? '0 4px 12px rgba(245, 158, 11, 0.5)'
        : '0 2px 8px rgba(0, 0, 0, 0.2)';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.fontSize = isSelected ? '20px' : '16px';
      el.textContent = '📍';

      // Hover interactions
      el.addEventListener('mouseenter', () => {
        el.style.transform = 'translate(-50%, -50%) scale(1.2)';
        el.style.boxShadow = '0 4px 16px rgba(245, 158, 11, 0.4)';
        setHoveredLocation(location);
        onLocationHover?.(location);
        const rect = el.getBoundingClientRect();
        setTooltipPosition({ x: rect.left + rect.width / 2, y: rect.top });
      });

      el.addEventListener('mouseleave', () => {
        const baseScale = isSelected ? 'scale(1.1)' : 'scale(1)';
        el.style.transform = `translate(-50%, -50%) ${baseScale}`;
        el.style.boxShadow = isSelected
          ? '0 4px 12px rgba(245, 158, 11, 0.5)'
          : '0 2px 8px rgba(0, 0, 0, 0.2)';
        setHoveredLocation(null);
        onLocationHover?.(null);
        setTooltipPosition(null);
      });

      // Append marker to wrapper
      wrapper.appendChild(el);

      // Create and add marker with wrapper
      const marker = new mapboxgl.Marker(wrapper)
        .setLngLat([location.coordinates.lng, location.coordinates.lat])
        .addTo(map.current!);

      // Click handler on the wrapper element
      marker.getElement().addEventListener('click', () => {
        onLocationClick?.(location);
      });

      markers.current.push(marker);
    });
  }, [locations, selectedLocation, mapLoaded, onLocationHover, onLocationClick]);

  // Initial fit bounds (only when locations first load)
  useEffect(() => {
    if (!map.current || !mapLoaded || locations.length === 0) return;

    const bounds = new mapboxgl.LngLatBounds();
    locations.forEach(location => {
      bounds.extend([location.coordinates.lng, location.coordinates.lat]);
    });
    
    map.current.fitBounds(bounds, {
      padding: { top: 80, bottom: 80, left: 80, right: 80 },
      maxZoom: 13,
      duration: 1000
    });
  }, [locations, mapLoaded]);

  // Fly to selected location and update marker styles
  useEffect(() => {
    if (!map.current || !selectedLocation || !mapLoaded) return;

    map.current.flyTo({
      center: [selectedLocation.coordinates.lng, selectedLocation.coordinates.lat],
      zoom: 14,
      duration: 1500,
      essential: true
    });

    // Update marker styles for selection
    markers.current.forEach((marker) => {
      const wrapper = marker.getElement();
      const el = wrapper.querySelector('.location-marker') as HTMLElement;
      if (el) {
        const markerLngLat = marker.getLngLat();
        const isThisSelected = 
          markerLngLat.lng === selectedLocation.coordinates.lng && 
          markerLngLat.lat === selectedLocation.coordinates.lat;
        
        if (isThisSelected) {
          el.style.width = '40px';
          el.style.height = '40px';
          el.style.backgroundColor = '#FEF3C7';
          el.style.border = '4px solid #F59E0B';
          el.style.transform = 'translate(-50%, -50%) scale(1.1)';
          el.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.5)';
          el.style.fontSize = '20px';
        } else {
          el.style.width = '32px';
          el.style.height = '32px';
          el.style.backgroundColor = '#F59E0B';
          el.style.border = '3px solid #FFFFFF';
          el.style.transform = 'translate(-50%, -50%) scale(1)';
          el.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
          el.style.fontSize = '16px';
        }
      }
    });
  }, [selectedLocation, mapLoaded]);

  const mapboxToken = getMapboxToken();
  
  if (!mapboxToken) {
    return (
      <div className="flex items-center justify-center h-full rounded-3xl border border-black/10 bg-white/90 p-8 backdrop-blur">
        <div className="text-center">
          <div className="text-4xl mb-4">🗺️</div>
          <p className="text-sm text-black/60">
            Mapbox token not configured
          </p>
          <p className="text-xs text-black/40 mt-2">
            Add VITE_MAPBOX_ACCESS_TOKEN to .env.local or configure in Settings
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainer}
        className="h-full w-full rounded-3xl overflow-hidden shadow-lg border border-black/10"
        style={{ minHeight: '500px' }}
      />
      {hoveredLocation && tooltipPosition && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y - 10,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-white text-charcoal px-3 py-2 rounded-lg border border-black/10 shadow-lg animate-in fade-in-0 zoom-in-95">
            <p className="text-sm font-semibold">{hoveredLocation.name}</p>
            <p className="text-xs text-black/60 mt-0.5">{hoveredLocation.displayId}</p>
          </div>
        </div>
      )}
    </div>
  );
}
