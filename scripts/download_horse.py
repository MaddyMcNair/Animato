import urllib.request
import os

url = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/Horse.glb"
out_path = os.path.join("public", "models", "Horse.glb")

try:
    print(f"Downloading Horse.glb from {url}...")
    urllib.request.urlretrieve(url, out_path)
    sz = os.path.getsize(out_path)
    print(f"Downloaded Horse.glb! Size: {sz} bytes")
except Exception as e:
    print(f"Error downloading: {e}")
