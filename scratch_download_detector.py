import urllib.request
import os

url = "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite"
dest = os.path.join("backend", "efficientdet_lite0.tflite")

print(f"Downloading EfficientDet model to {dest}...")
try:
    opener = urllib.request.build_opener()
    opener.addheaders = [('User-agent', 'Mozilla/5.0')]
    urllib.request.install_opener(opener)
    urllib.request.urlretrieve(url, dest)
    print(f"Download complete! Size: {os.path.getsize(dest)/1024:.1f} KB")
except Exception as e:
    print(f"Error: {e}")
