# Reframe Pi Client

Raspberry Pi 5 client for person detection, gaze estimation, and real-time engagement analytics. Built by Milotic to power Reframe signage deployments.

## Features

- **YOLO11n Person Detection** - Lightweight nano model optimized for ARM64
- **MobileGaze Gaze Estimation** - ResNet18-based gaze tracking
- **Real-time Analytics** - Send engagement events to Supabase
- **Chromium Kiosk Display** - Fullscreen ad display with auto-reload
- **Offline Support** - 24+ hour event buffering with auto-sync
- **Real-time Ad Updates** - Subscribe to Supabase Realtime for instant ad changes

## Prerequisites

- **Hardware**: Raspberry Pi 5 (8GB RAM recommended)
- **OS**: Raspberry Pi OS (64-bit) Bookworm or later
- **Camera**: USB camera or Pi Camera Module
- **Display**: HDMI-connected display for ad viewing
- **Network**: WiFi or Ethernet connection

## Quick Start

### 1. Clone Repository

```bash
cd ~/
git clone https://github.com/your-org/reframe.git
cd reframe/pi-client
```

### 2. Run Installation Script

```bash
chmod +x install.sh
./install.sh
```

This will:
- Install system dependencies (Python, Chromium, OpenCV)
- Create Python virtual environment
- Install PyTorch for ARM64
- Download YOLO11n and MobileGaze models
- Set up systemd service

### 3. Configure Device

Edit `config.yaml`:

```yaml
device:
  id: "pi5-001"  # Unique device ID
  name: "Main Display - Union Square"
  location_id: "your-location-id"  # From Supabase

supabase:
  url: "https://your-project.supabase.co"
  key: "your-device-api-key"  # Device-specific key with limited permissions

detection:
  camera_index: 0  # USB camera index
  input_size: 320  # Model input size (lower = faster)
  target_fps: 5    # Target framerate
  gaze_threshold: 15  # Gaze angle threshold (degrees)
  skip_frames: 1   # Process every Nth frame

display:
  kiosk_mode: true
  resolution: "1920x1080"
  fullscreen: true

cache:
  max_events: 10000  # ~24h buffer at 1 event/10s
  media_retention_days: 7
  sync_interval_sec: 60
```

### 4. Set Environment Variables

Edit `.env`:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_DEVICE_KEY=your_device_key_here
```

### 5. Test the Pipeline

```bash
source venv/bin/activate
python main.py --test-mode --debug
```

This runs the detection pipeline without Supabase or display.

### 6. Run in Production

Enable and start the systemd service:

```bash
sudo systemctl enable reframe-pi
sudo systemctl start reframe-pi
```

Monitor logs:

```bash
journalctl -u reframe-pi -f
```

## Model Setup

### YOLO11n (Person Detection)

Downloaded automatically by install script. Located at `models/yolo11n.pt`.

Manual download:
```bash
python -c "from ultralytics import YOLO; YOLO('yolo11n.pt')"
mv yolo11n.pt models/
```

### MobileGaze (Gaze Estimation)

Downloaded automatically. Located at `models/resnet18.pt`.

Manual download:
```bash
wget -P models/ https://github.com/yakhyo/gaze-estimation/releases/download/v0.0.1/resnet18.pt
```

## Performance Optimization

### Expected Performance on Pi5

| Configuration | FPS | CPU Usage |
|--------------|-----|-----------|
| YOLO only (320px) | 10-15 FPS | ~60% |
| YOLO + Gaze (every frame) | 3-5 FPS | ~80% |
| YOLO + Gaze (skip 1 frame) | 5-8 FPS | ~70% |

### Optimization Options

**1. Reduce Input Size**

Edit `config.yaml`:
```yaml
detection:
  input_size: 224  # From 320 (faster but less accurate)
```

**2. Skip More Frames**

```yaml
detection:
  skip_frames: 2  # Process every 3rd frame
```

**3. Disable Gaze Estimation**

Remove or rename `models/resnet18.pt`. The system will run person detection only.

**4. Model Quantization**

Convert models to INT8 (requires `optimize_models.py`):

```bash
python optimize_models.py --quantize
```

This reduces model size and speeds up inference by ~30%.

## Troubleshooting

### Low FPS (<3 FPS)

**Symptoms**: Detection pipeline running slower than expected

**Solutions**:
- Reduce `input_size` to 224 or 192
- Increase `skip_frames` to 2 or 3
- Disable gaze estimation (remove model weights)
- Check CPU temperature: `vcgencmd measure_temp`
- Ensure no other heavy processes running

### No Gaze Detection

**Symptoms**: Gaze estimation not working, all looking_count = 0

**Solutions**:
- Verify model exists: `ls models/resnet18.pt`
- Check face crop size (must be >50×50 pixels)
- Adjust camera angle to capture faces clearly
- Check logs for model loading errors

### Supabase Connectivity Issues

**Symptoms**: Events not appearing in dashboard

**Solutions**:
- Verify network connection: `ping supabase.co`
- Check API key in `.env` and `config.yaml`
- Inspect event queue: `cat cache/events/event_queue.jsonl`
- Check Supabase RLS policies allow device inserts
- Monitor logs for connection errors

### Display Not Updating

**Symptoms**: Chromium showing old ad or blank screen

**Solutions**:
- Check Chromium process: `ps aux | grep chromium`
- Verify media cache: `ls cache/media/`
- Check Realtime subscription logs
- Restart kiosk: `sudo systemctl restart reframe-pi`
- Test manually: `chromium-browser --kiosk file://$(pwd)/cache/media/default.html`

### High CPU Usage (>90%)

**Symptoms**: Pi overheating, throttling, or unstable

**Solutions**:
- Enable quantization (see optimization section)
- Reduce frame rate: `target_fps: 3`
- Increase `skip_frames`: `skip_frames: 3`
- Use ONNX runtime instead of PyTorch (advanced)
- Add heatsink or fan to Pi5

## Development

### Running Without Display

```bash
python main.py --no-display
```

### Debug Mode

```bash
python main.py --debug
```

### Testing on macOS

The client can run on macOS for development:

```bash
./install.sh  # Works on macOS (without Chromium kiosk)
python main.py --test-mode --no-display
```

## Architecture

```
┌─────────────────┐
│  USB Camera     │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Detection Pipeline                  │
│  ├── YOLO11n (Person Detection)     │
│  └── MobileGaze (Gaze Estimation)   │
└────────┬────────────────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Event Generation          │
│  ├── impression_start       │
│  ├── impression_end         │
│  ├── gaze_event             │
│  └── heartbeat              │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Supabase Client           │
│  ├── Send events            │
│  ├── Sync queued events     │
│  └── Subscribe to ad updates│
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Supabase                  │
│  ├── engagement_events      │
│  ├── device_ads             │
│  └── Realtime subscriptions │
└────────────────────────────┘
```

## API Reference

### Main Entry Point

```bash
python main.py [OPTIONS]
```

**Options**:
- `--config PATH` - Config file path (default: config.yaml)
- `--test-mode` - Run without Supabase/display
- `--no-display` - Disable kiosk manager
- `--debug` - Enable debug logging
- `--camera-index N` - Override camera index

### Event Schema

```python
{
  "device_id": str,
  "ad_id": str,
  "event_type": "impression_start" | "impression_end" | "gaze_event" | "heartbeat",
  "person_count": int,
  "looking_count": int,
  "timestamp": str (ISO 8601),
  "duration_ms": int (optional),
  "session_id": str (UUID)
}
```

## License

MIT License

## Support

For issues or questions:
- GitHub Issues: [Link to repo]
- Documentation: [Link to docs]
- Email: support@milotic.com
