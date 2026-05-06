"""
Downloads the official Microsoft FER+ emotion recognition model from the ONNX Model Zoo.
FER+ is a 64x64 grayscale, 8-class model trained on the FER2013+ dataset.
"""
import urllib.request
import os
import sys

# Official FER+ ONNX model from huggingface (onnx model zoo mirror)
MODEL_URL = "https://github.com/onnx/models/raw/main/validated/vision/body_analysis/emotion_ferplus/model/emotion-ferplus-8.onnx"
DEST = os.path.join(os.path.dirname(__file__), "emotion_model.onnx")

print(f"Downloading FER+ model to: {os.path.abspath(DEST)}")
print("Source: ONNX Model Zoo — emotion-ferplus-8.onnx")
print("Model: 64x64 grayscale input, 8-class FER+ output\n")

try:
    opener = urllib.request.build_opener()
    opener.addheaders = [('User-agent', 'Mozilla/5.0')]
    urllib.request.install_opener(opener)

    def progress(count, block_size, total_size):
        if total_size > 0:
            pct = min(count * block_size * 100 / total_size, 100)
            sys.stdout.write(f"\r  Downloading... {pct:.1f}%")
            sys.stdout.flush()

    urllib.request.urlretrieve(MODEL_URL, DEST, progress)
    print(f"\n\nDownload complete! Size: {os.path.getsize(DEST) / 1024:.1f} KB")
except Exception as e:
    print(f"\nError downloading model: {e}")
    print("Please download manually from:")
    print(MODEL_URL)
