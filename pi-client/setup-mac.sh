#!/bin/bash
"""
macOS setup script for Reframe Pi Client testing.
Installs dependencies and downloads models for local testing.
"""

set -e

echo "Reframe Pi Client - macOS Setup"
echo "==============================="
echo ""

# Check Python version
PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}')
echo "Detected Python version: $PYTHON_VERSION"
echo ""

# Create virtual environment
echo "Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate

echo ""
echo "Installing PyTorch for macOS..."
pip install torch torchvision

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
echo "Downloading YOLO11n model..."
python3 -c "from ultralytics import YOLO; model = YOLO('yolo11n.pt'); print('YOLO11n downloaded successfully')" || echo "Note: YOLO download may require internet connection"
mv yolo11n.pt models/ 2>/dev/null || true

echo ""
echo "Downloading MobileGaze model..."
if [ ! -f models/resnet18.pt ]; then
    curl -L -o models/resnet18.pt https://github.com/yakhyo/gaze-estimation/releases/download/v0.0.1/resnet18.pt || \
    echo "Warning: Failed to download MobileGaze weights. You can download manually."
fi

echo ""
echo "Setting up environment variables..."
if [ ! -f .env ]; then
    cat > .env << EOF
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_DEVICE_KEY=your_device_key_here
EOF
    echo "Created .env file (edit with your credentials for real testing)"
fi

echo ""
echo "Installation complete!"
echo ""
echo "To test the detection pipeline:"
echo "  source venv/bin/activate"
echo "  python main.py --test-mode --no-display --debug"
echo ""
echo "To run with camera (if available):"
echo "  python main.py --test-mode --no-display --camera-index 0"
echo ""
echo "To run benchmark:"
echo "  python benchmark.py --frames 50"
echo ""

