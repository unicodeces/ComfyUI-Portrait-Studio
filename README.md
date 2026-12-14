# ComfyUI Portrait Studio

Build SDXL portraits from a reference image with PuLID, independent pose and camera controls, and optional detailing. Includes a ComfyUI App Mode panel, 448 editable presets and a desktop preset manager.

**Content notice** — The text catalogs include adult presets. None are selected on first load. Use reference images with permission. No photos, model weights or example renders are included.

## Install

1. Place this entire repository directly in `ComfyUI/custom_nodes/ComfyUI-Portrait-Studio/`. The file `__init__.py` must sit directly inside that folder.
2. Install the five external node packs and the models from [Requirements](REQUIREMENTS.md). Restart ComfyUI and refresh the browser.
3. Open `workflows/Portrait Studio.app.json` in ComfyUI. Choose App Mode if the graph opens first.

## First portrait

Import a reference image with one clear face. Pick presets or open **More** to enter a prompt. **None** adds no text. Select **Run**. Images are saved under `output/PortraitStudio/`. Saved workflows and image metadata may contain prompts and reference filenames. Review them before sharing.

**Pose** includes category, variation, camera angle and framing. **Environment** controls the location and time of day. **Hair** has three independent controls. **Details** supports multiple selections.

## Edit presets

Run `python "tools/Preset Manager.py"` from this folder. Choose a catalog, then use **New**, **Save** or **Delete**. Changes update the JSON files in `presets/`. Refresh ComfyUI and reopen the workflow after changing names or adding entries. Keep a copy of your edits before updating the repository.
