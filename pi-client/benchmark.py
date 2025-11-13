"""
Performance benchmark for Pi client detection pipeline.

Measures FPS, CPU usage, and memory consumption.

Example usage:
    python benchmark.py --frames 100
    python benchmark.py --save-report benchmark_results.csv
"""

import argparse
import time
import psutil
import csv
from pathlib import Path
from detection.pipeline import DetectionPipeline

def create_parser():
    """Create argument parser."""
    parser = argparse.ArgumentParser(description='Benchmark detection pipeline performance')
    parser.add_argument('--frames', type=int, default=100, help='Number of frames to process')
    parser.add_argument('--config', type=str, default='config.yaml', help='Config file path')
    parser.add_argument('--save-report', type=str, help='Save results to CSV file')
    return parser


def benchmark_pipeline(config_path: str, num_frames: int = 100):
    """
    Benchmark detection pipeline.
    
    Args:
        config_path: Path to config file
        num_frames: Number of frames to process
        
    Returns:
        Dictionary with benchmark results
    """
    import yaml
    
    # Load config
    with open(config_path, 'r') as f:
        config = yaml.safe_load(f)
    
    # Initialize pipeline
    print(f"Initializing detection pipeline...")
    pipeline = DetectionPipeline(config['detection'])
    
    # Benchmark variables
    frame_times = []
    person_counts = []
    looking_counts = []
    
    # Get initial CPU and memory
    process = psutil.Process()
    initial_cpu = process.cpu_percent()
    initial_memory = process.memory_info().rss / (1024 * 1024)  # MB
    
    print(f"Processing {num_frames} frames...")
    start_time = time.time()
    
    for i in range(num_frames):
        frame_start = time.time()
        
        # Process frame
        result = pipeline.process_frame()
        
        frame_end = time.time()
        frame_time = frame_end - frame_start
        
        if result:
            frame_times.append(frame_time * 1000)  # ms
            person_counts.append(result['person_count'])
            looking_counts.append(result['looking_count'])
        
        if (i + 1) % 10 == 0:
            print(f"Processed {i + 1}/{num_frames} frames...")
    
    end_time = time.time()
    total_time = end_time - start_time
    
    # Get final CPU and memory
    final_cpu = process.cpu_percent()
    final_memory = process.memory_info().rss / (1024 * 1024)  # MB
    
    # Stop pipeline
    pipeline.stop()
    
    # Calculate statistics
    avg_frame_time = sum(frame_times) / len(frame_times) if frame_times else 0
    min_frame_time = min(frame_times) if frame_times else 0
    max_frame_time = max(frame_times) if frame_times else 0
    fps = num_frames / total_time
    avg_cpu = (initial_cpu + final_cpu) / 2
    avg_memory = (initial_memory + final_memory) / 2
    
    results = {
        'total_frames': num_frames,
        'total_time_sec': total_time,
        'fps': fps,
        'avg_frame_time_ms': avg_frame_time,
        'min_frame_time_ms': min_frame_time,
        'max_frame_time_ms': max_frame_time,
        'avg_cpu_percent': avg_cpu,
        'avg_memory_mb': avg_memory,
        'avg_person_count': sum(person_counts) / len(person_counts) if person_counts else 0,
        'avg_looking_count': sum(looking_counts) / len(looking_counts) if looking_counts else 0
    }
    
    return results


def print_results(results: dict):
    """Print benchmark results."""
    print("\n" + "=" * 60)
    print("BENCHMARK RESULTS")
    print("=" * 60)
    print(f"Total Frames:       {results['total_frames']}")
    print(f"Total Time:         {results['total_time_sec']:.2f} seconds")
    print(f"Average FPS:        {results['fps']:.2f}")
    print(f"Frame Time (avg):   {results['avg_frame_time_ms']:.2f} ms")
    print(f"Frame Time (min):   {results['min_frame_time_ms']:.2f} ms")
    print(f"Frame Time (max):   {results['max_frame_time_ms']:.2f} ms")
    print(f"CPU Usage (avg):    {results['avg_cpu_percent']:.1f}%")
    print(f"Memory Usage (avg): {results['avg_memory_mb']:.1f} MB")
    print(f"Avg Person Count:   {results['avg_person_count']:.2f}")
    print(f"Avg Looking Count:  {results['avg_looking_count']:.2f}")
    print("=" * 60)


def save_report(results: dict, output_path: str):
    """Save results to CSV file."""
    with open(output_path, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Metric', 'Value'])
        for key, value in results.items():
            writer.writerow([key, value])
    print(f"\nReport saved to: {output_path}")


def main():
    """Main entry point."""
    parser = create_parser()
    args = parser.parse_args()
    
    print("Reframe Pi Client - Performance Benchmark")
    print("-" * 60)
    
    # Run benchmark
    results = benchmark_pipeline(args.config, args.frames)
    
    # Print results
    print_results(results)
    
    # Save report if requested
    if args.save_report:
        save_report(results, args.save_report)
    
    # Performance recommendations
    print("\nRecommendations:")
    if results['fps'] < 3:
        print("⚠️  FPS is low. Consider:")
        print("   - Reducing input_size in config.yaml")
        print("   - Increasing skip_frames")
        print("   - Disabling gaze estimation")
    elif results['fps'] < 5:
        print("⚠️  FPS is acceptable but could be improved:")
        print("   - Try model quantization: python optimize_models.py --quantize")
        print("   - Consider increasing skip_frames")
    else:
        print("✓ FPS is good!")
    
    if results['avg_cpu_percent'] > 85:
        print("⚠️  High CPU usage detected. Consider:")
        print("   - Enabling model quantization")
        print("   - Reducing frame rate")
    else:
        print("✓ CPU usage is acceptable")


if __name__ == '__main__':
    main()

