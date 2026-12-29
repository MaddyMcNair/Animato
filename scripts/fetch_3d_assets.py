#!/usr/bin/env python3
"""
Automated CC0 3D Model Fetcher for Animato Shorts.
Searches and downloads high-quality, lightweight toon/low-poly GLB models
from open-source CC0 repositories (Quaternius, Three.js, Kenney) into public/models/.
"""

import os
import sys
import json
import urllib.request
import argparse

MODELS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "models")
MANIFEST_PATH = os.path.join(MODELS_DIR, "manifest.json")

REPO_BASE = "https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb"
GITHUB_API_DIR = "https://api.github.com/repos/trebeljahr/quaternius-showcase/contents/public/glb"

POPULAR_CATALOG = {
    # House & Bedroom Furniture
    "bed_single": "house_interior_pack/Bed_Single.glb",
    "bed_bunk": "house_interior_pack/Bed_Bunk.glb",
    "bed_king": "house_interior_pack/Bed_King.glb",
    "chair_desk": "house_interior_pack/Chair_1.glb",
    "chair_cozy": "house_interior_pack/Chair_2.glb",
    "bookshelf": "house_interior_pack/Bookshelf.glb",
    "nightstand": "house_interior_pack/NightStand_1.glb",
    "table_round": "house_interior_pack/Table_RoundSmall.glb",
    "light_desk": "house_interior_pack/Light_Desk.glb",
    "carpet_round": "house_interior_pack/Carpet_Round.glb",
    "houseplant": "house_interior_pack/Houseplant_1.glb",
    "door_interior": "house_interior_pack/Door_1.glb",
    
    # Technology & Streamer Setup
    "computer": "cyberpunk_pack/Computer.glb",
    "computer_large": "cyberpunk_pack/Computer_Large.glb",
    "door": "cyberpunk_pack/Door.glb",
    
    # City & Buildings
    "building_tall": "buildings_pack_2/Building1_Large.glb",
    "building_small": "buildings_pack_2/Building1_Small.glb",
    "building_modern": "buildings_pack_2/Building2_Large.glb",
    "building_brick": "buildings_pack_2/Building3_Big.glb",
    "house_suburban": "buildings_pack_2/House1.glb",
    "house_modern": "buildings_pack_2/House2.glb",
    "street_light": "street_pack/Streetlight_Single.glb",
    "traffic_light": "street_pack/TrafficLight.glb",
    
    # Animals (for reference or 3D models)
    "dog_shiba": "animals_pack/ShibaInu.glb",
    "dog_husky": "animals_pack/Husky.glb",
    
    # Ships & Vehicles
    "pirate_ship": "ships_pack/Sail_ship.glb",
    "boat_sail": "ships_pack/BoatWSail.glb",
    "cruise_ship": "ships_pack/CruiseShip.glb",
}

def load_manifest():
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}

def save_manifest(manifest):
    os.makedirs(MODELS_DIR, exist_ok=True)
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

def download_file(url, dest_path):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "Animato-3D-Downloader"})
    with urllib.request.urlopen(req) as resp, open(dest_path, "wb") as out_file:
        out_file.write(resp.read())
    print(f"Downloaded: {os.path.basename(dest_path)} ({os.path.getsize(dest_path)} bytes)")

def fetch_model(key, rel_path=None):
    manifest = load_manifest()
    
    if key in manifest and os.path.exists(os.path.join(MODELS_DIR, manifest[key]["file"])):
        print(f"Model '{key}' already cached at {manifest[key]['file']}")
        return manifest[key]["file"]
    
    rel_path = rel_path or POPULAR_CATALOG.get(key)
    if not rel_path:
        # Fuzzy match key against catalog
        for k, p in POPULAR_CATALOG.items():
            if key.lower() in k or k in key.lower():
                rel_path = p
                key = k
                break
                
    if not rel_path:
        print(f"Model key '{key}' not found in catalog.")
        return None
        
    url = f"{REPO_BASE}/{rel_path}"
    filename = os.path.basename(rel_path)
    dest_path = os.path.join(MODELS_DIR, filename)
    
    try:
        download_file(url, dest_path)
        manifest[key] = {
            "file": filename,
            "source": rel_path,
            "bytes": os.path.getsize(dest_path)
        }
        save_manifest(manifest)
        return filename
    except Exception as e:
        print(f"Failed to download {url}: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description="Fetch 3D models for Animato shorts")
    parser.add_argument("--keys", nargs="+", help="Keys of models to download (e.g. computer chair_desk building_tall)")
    parser.add_argument("--all-core", action="store_true", help="Download core catalog")
    args = parser.parse_args()
    
    if args.all_core:
        for k, p in POPULAR_CATALOG.items():
            fetch_model(k, p)
    elif args.keys:
        for k in args.keys:
            fetch_model(k)
    else:
        print("Available models in catalog:")
        for k, p in POPULAR_CATALOG.items():
            print(f"  - {k} ({p})")

if __name__ == "__main__":
    main()
