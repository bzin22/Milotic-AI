#!/bin/bash
"""
Installation script for Reframe Raspberry Pi client.
Supports both Raspberry Pi 5 (ARM64) and macOS (x86_64/ARM64) for testing.
"""

set -e

echo "Reframe Pi Client Installation"
echo "==============================="
echo ""

# Detect platform
OS=$(uname -s)
ARCH=$(uname -m)

echo "Detected platform: $OS ($ARCH)"
echo ""

# Install system dependencies based on platform
if [ "$OS" = "Linux" ]; then
    echo "Installing system dependencies (Linux)..."
    sudo apt-get update
    sudo apt-get install -y python3-venv python3-pip chromium-browser libgl1-mesa-glx libglib2.0-0
elif [ "$OS" = "Darwin" ]; then
    echo "Detected macOS - Chromium kiosk mode will be simulated"
    echo "Install Chromium manually if you want to test display features"
fi

echo ""
echo "Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate

echo ""
echo "Installing PyTorch..."
if [ "$OS" = "Linux" ] && [ "$ARCH" = "aarch64" ]; then
    # ARM64 Linux (Raspberry Pi)
    pip3 install torch torchvision --index-url https://download.pytorch.org/whl/cpu
else
    # macOS or other platforms
    pip3 install torch torchvision
fi

echo ""
echo "Installing Python dependencies..."
pip install -r requirements.txt

echo ""
echo "Creating required directories..."
mkdir -p models
mkdir -p cache/media
mkdir -p cache/events
mkdir -p logs

echo ""
echo "Downloading models..."
echo "Downloading YOLO11n model..."
python3 -c "from ultralytics import YOLO; model = YOLO('yolo11n.pt'); print('YOLO11n downloaded successfully')"
mv yolo11n.pt models/ 2>/dev/null || true

echo ""
echo "Downloading MobileGaze model..."
if [ ! -f models/resnet18.pt ]; then
    wget -q -P models/ https://github.com/yakhyo/gaze-estimation/releases/download/v0.0.1/resnet18.pt || \
    echo "Warning: Failed to download MobileGaze weights. Download manually from https://github.com/yakhyo/gaze-estimation/releases"
fi

echo ""
echo "Setting up environment variables..."
if [ ! -f .env ]; then
    cat > .env << EOF
SUPABASE_URL=your_supabase_url_here
SUPABASE_DEVICE_KEY=your_device_key_here
EOF
    echo "Created .env file - please edit with your Supabase credentials"
fi

echo ""
if [ "$OS" = "Linux" ]; then
    echo "Installing systemd service..."
    sudo cp systemd/reframe-pi.service /etc/systemd/system/
    sudo systemctl daemon-reload
    echo "To enable auto-start: sudo systemctl enable reframe-pi"
    echo "To start service: sudo systemctl start reframe-pi"
fi

echo ""
echo "Installation complete!"
echo ""
echo "Next steps:"
echo "1. Edit config.yaml with your device ID and location"
echo "2. Edit .env with your Supabase credentials"
echo "3. Test the pipeline: python main.py --test-mode"
echo "4. Run detection: python main.py"
echo ""
if [ "$OS" = "Linux" ]; then
    echo "5. Enable systemd service: sudo systemctl enable reframe-pi"
    echo "6. Start service: sudo systemctl start reframe-pi"
    echo "7. Monitor logs: journalctl -u reframe-pi -f"
fi
