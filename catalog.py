"""Portable preset storage. All paths are relative to this extension."""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parent / "presets"
FILES = {
    "age": "Ages",
    "build": "Body Types",
    "pose": "Poses",
    "outfit": "Outfits",
    "environment": "Environments",
    "style": "Styles",
    "lighting": "Lighting",
    "custom": "Custom",
    "details": "Details",
    "hair_type": "Hair Types",
    "hair_length": "Hair Lengths",
    "hair_color": "Hair Colors",
    "angle": "Camera Angles",
    "framing": "Framing"
}

def read(key):
    data = json.loads((BASE / (FILES[key] + ".json")).read_bytes())
    if not isinstance(data, dict) or any(not k.strip() or k.casefold()=="none" or not isinstance(v,str) or not v.strip() for k,v in data.items()):
        raise ValueError(f"Invalid preset in {FILES[key]}")
    return data

def choices(key):
    return ["None", *read(key)]

def compose(**values):
    tags = []
    for key in FILES:
        name = values.get(key, "None")
        if not name or name == "None":
            continue
        catalog = read(key)
        selected = [name]
        if key == "details" and values.get("extra_details"):
            extra = json.loads(values["extra_details"])
            if not isinstance(extra, list) or not all(isinstance(item,str) for item in extra):
                raise ValueError("Invalid detail selection")
            selected.extend(extra)
        for item in dict.fromkeys(selected):
            if item == "None":
                continue
            if item not in catalog:
                raise ValueError(f"Reselect {FILES[key]} in the panel. Missing preset {item!r}")
            tags.append(catalog[item])
    tags.append(values.get("additional",""))
    return ", ".join(t.strip(" ,") for t in tags if t.strip(" ,"))
