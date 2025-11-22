"""
Coral Reef Classification Predictor
"""

import os
import json
import numpy as np
from PIL import Image
import tensorflow as tf
from tensorflow import keras
from keras import layers


class PatchEncoder(layers.Layer):
    """PatchEncoder - SAMA PERSIS dengan training"""
    def __init__(self, num_patches, projection_dim, **kwargs):
        super().__init__(**kwargs)
        self.num_patches = num_patches
        self.projection_dim = projection_dim
        self.projection = layers.Dense(projection_dim)
        self.position = layers.Embedding(input_dim=num_patches, output_dim=projection_dim)
    
    def call(self, patch):
        positions = tf.range(start=0, limit=self.num_patches, delta=1)
        encoded = self.projection(patch) + self.position(positions)
        return encoded
    
    def get_config(self):
        config = super().get_config()
        config.update({
            "num_patches": self.num_patches,
            "projection_dim": self.projection_dim
        })
        return config


class CoralPredictor:
    def __init__(self, model_dir):
        self.model_dir = model_dir
        self.model = None
        self.img_size = (224, 224)
        self.rescale = 1.0 / 255.0
        
        self.class_names = {
            "0": "Bleached",
            "1": "Healthy"
        }
        
        self._load_model()

    def _load_model(self):
        """Load model"""
        print("\n📦 Loading model...")
        
        model_file = os.path.join(self.model_dir, "model.weights.h5")
        
        if not os.path.exists(model_file):
            raise FileNotFoundError(f"Model not found: {model_file}")
        
        print(f"   📂 Loading from: {model_file}")
        
        self.model = keras.models.load_model(
            model_file,
            custom_objects={"PatchEncoder": PatchEncoder},
            compile=False
        )
        
        print(f"   ✅ Model loaded!")
        print(f"   Input: {self.model.input_shape}")
        print(f"   Output: {self.model.output_shape}")

    def preprocess_image(self, image_input):
        if isinstance(image_input, str):
            img = Image.open(image_input).convert("RGB")
        elif isinstance(image_input, Image.Image):
            img = image_input.convert("RGB")
        elif isinstance(image_input, np.ndarray):
            img = Image.fromarray(image_input).convert("RGB")
        else:
            raise ValueError(f"Unsupported type: {type(image_input)}")
        
        img = img.resize(self.img_size)
        arr = np.array(img, dtype=np.float32) * self.rescale
        return np.expand_dims(arr, axis=0)

    def predict(self, image_input):
        img_array = self.preprocess_image(image_input)
        preds = self.model.predict(img_array, verbose=0)[0]
        
        pred_idx = int(np.argmax(preds))
        pred_class = self.class_names[str(pred_idx)]
        confidence = float(preds[pred_idx])
        
        probabilities = {
            self.class_names[str(i)]: float(p) 
            for i, p in enumerate(preds)
        }
        
        if confidence >= 0.9:
            conf_lvl = "high"
        elif confidence >= 0.7:
            conf_lvl = "medium"
        else:
            conf_lvl = "low"
        
        return {
            "prediction": pred_class,
            "confidence": confidence,
            "confidence_level": conf_lvl,
            "probabilities": probabilities,
            "predicted_class_index": pred_idx
        }

    def get_model_info(self):
        return {
            "model_name": "Coral Reef Classifier (ViT Lite)",
            "version": "1.0.0",
            "classes": self.class_names,
            "input_shape": str(self.model.input_shape),
            "preprocessing": {
                "input_size": list(self.img_size),
                "rescale": self.rescale
            }
        }


if __name__ == "__main__":
    print("="*50)
    print("Testing CoralPredictor")
    print("="*50)
    
    try:
        predictor = CoralPredictor("../models")
        print("\n✅ Ready!")
        print(json.dumps(predictor.get_model_info(), indent=2))
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()