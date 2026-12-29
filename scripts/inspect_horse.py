import struct
import json

with open("public/models/Horse.glb", "rb") as f:
    magic = f.read(4)
    version, length = struct.unpack("<II", f.read(8))
    chunk_len, chunk_type = struct.unpack("<II", f.read(8))
    json_bytes = f.read(chunk_len)
    gltf = json.loads(json_bytes.decode('utf-8'))

print("Meshes:", [m.get("name") for m in gltf.get("meshes", [])])
print("Nodes:", [n.get("name") for n in gltf.get("nodes", [])])
print("Animations:", [a.get("name") for a in gltf.get("animations", [])])
if "animations" in gltf:
    for a in gltf["animations"]:
        print(f"  Anim: {a.get('name')}, channels: {len(a.get('channels', []))}")
