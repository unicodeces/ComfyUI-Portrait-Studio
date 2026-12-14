"""Portrait Studio nodes for ComfyUI."""
import hashlib
import nodes
from .catalog import FILES, choices, compose

class PortraitStudioPresets:
    CATEGORY = "Portrait Studio"
    FUNCTION = "run"
    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("prompt",)

    @classmethod
    def INPUT_TYPES(cls):
        keys = list(FILES)
        required = {k:(choices(k),) for k in keys[:9]}
        required["additional"] = ("STRING", {"multiline":True, "default":"", "dynamicPrompts":False})
        optional = {k:(choices(k),) for k in keys[9:12]}
        optional["extra_details"] = ("STRING", {"default":"", "dynamicPrompts":False})
        optional.update({k:(choices(k),) for k in keys[12:]})
        return {"required":required,"optional":optional}

    @classmethod
    def IS_CHANGED(cls, **kwargs):
        return hashlib.sha256(compose(**kwargs).encode()).hexdigest()

    def run(self, **kwargs):
        return (compose(**kwargs),)


class PortraitStudioReference(nodes.LoadImage):
    CATEGORY = "Portrait Studio"
    RETURN_TYPES = ("IMAGE","MASK","STRING","STRING","STRING")
    RETURN_NAMES = ("IMAGE","MASK","native_prefix","refined_prefix","face_detail_prefix")
    FUNCTION = "load_image"

    @classmethod
    def INPUT_TYPES(cls):
        items = nodes.LoadImage.INPUT_TYPES()["required"]["image"][0]
        return {"required":{"image":(["", *items], {"image_upload":True, "default":""})}}

    @classmethod
    def VALIDATE_INPUTS(cls,image):
        if not image:
            return "Choose a reference image in Portrait Studio before running."
        return nodes.LoadImage.VALIDATE_INPUTS(image)

    def load_image(self,image):
        picture,mask = super().load_image(image)
        return picture,mask,"PortraitStudio/Native","PortraitStudio/Upscale","PortraitStudio/Detail"


class PortraitStudioLoRA(nodes.LoraLoader):
    CATEGORY = "Portrait Studio"

    @classmethod
    def INPUT_TYPES(cls):
        inputs = super().INPUT_TYPES()
        required = inputs["required"]
        required["lora_name"] = (["None", *required["lora_name"][0]],)
        return inputs

    def load_lora(self, model, clip, lora_name, strength_model, strength_clip):
        if lora_name == "None":
            return model,clip
        return super().load_lora(model, clip, lora_name, strength_model, strength_clip)


NODE_CLASS_MAPPINGS = {node.__name__:node for node in
                       (PortraitStudioPresets, PortraitStudioReference, PortraitStudioLoRA)}
NODE_DISPLAY_NAME_MAPPINGS = {"PortraitStudioPresets":"Portrait Studio Presets",
                              "PortraitStudioReference":"Portrait Studio Reference",
                              "PortraitStudioLoRA":"Portrait Studio Optional LoRA"}
WEB_DIRECTORY = "./web"
