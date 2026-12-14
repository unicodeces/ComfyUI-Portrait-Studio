# Installation checklist

Tested for graph loading and App Mode controls on Windows with ComfyUI 0.48.1, frontend 1.61.16 and Python 3.13. The panel uses frontend widget selectors that may change between releases. If the panel is unavailable, check the browser console and verify that the extension is enabled.

## Node packs

Install these with ComfyUI Manager or follow each repository's installation instructions using ComfyUI's Python environment. Avoid installing duplicate forks.

- [ComfyUI Essentials](https://github.com/cubiq/ComfyUI_essentials) — resolution picker, switches and math.
- [ComfyUI PuLID](https://github.com/yashikawa3/ComfyUI-PuLID) — SDXL identity conditioning. Check that ApplyPulidAdvanced is registered.
- [Impact Pack](https://github.com/ltdrdata/ComfyUI-Impact-Pack) — detailers, masks and branches.
- [Impact Subpack](https://github.com/ltdrdata/ComfyUI-Impact-Subpack) — Ultralytics detectors.
- [ComfyUI CLIPSeg](https://github.com/alessandrozonta/ComfyUI-CLIPSeg) — glasses and earrings.

The core installation must include LoadMediaPipeFaceLandmarker, MediaPipeFaceLandmarker and MediaPipeFaceMask. The included extension supplies PortraitStudioPresets, PortraitStudioReference and PortraitStudioLoRA.

## Models

Paths below are relative to ComfyUI. For an unchanged workflow, install the listed assets. ComfyUI may validate disabled branches too. If you use other filenames, select compatible files in the corresponding loaders inside the Portrait Studio subgraph. Follow the model publishers' licenses.

| Location | Files |
| --- | --- |
| `models/checkpoints/` | `juggernautXL_ragnarok.safetensors` or another compatible SDXL checkpoint |
| `models/pulid/` | `pulid_v1.1.safetensors` for SDXL, not the Flux model |
| `models/insightface/models/antelopev2/` | The extracted AntelopeV2 ONNX files, including `glintr100.onnx` and `scrfd_10g_bnkps.onnx` |
| `models/upscale_models/` | `4xNomos8kSC.pth` |
| `models/detection/` | `mediapipe_face_fp32.safetensors` |
| `models/ultralytics/bbox/` | `face_yolov8n.pt`, `hand_yolov8s.pt`, `foot_yolov8x_v2.pt`, `lips_v1.pt`, `vagina-v4.2.pt` (adult anatomy branch, switched off) |
| `models/loras/` | Optional SDXL LoRA. No file is required with None selected. |

Allow first-use model downloads or prepopulate the Hugging Face cache for `QuanSun/EVA-CLIP` (EVA02_CLIP_L_336_psz14_s6B.pt) and `CIDAS/clipseg-rd64-refined`. The workflow uses the CPU InsightFace provider. Install the matching ONNX Runtime and InsightFace dependencies as directed by the PuLID pack.

## Preset manager

Use desktop Python 3.10+ with Tkinter, which is separate from the ComfyUI runtime. On Windows, try `py "tools/Preset Manager.py"`. On Linux you may need the operating system's python3-tk package. The manager needs write access to the presets directory. No pip dependencies are needed for the editor.
