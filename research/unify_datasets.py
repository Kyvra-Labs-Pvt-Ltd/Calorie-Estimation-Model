import os
import shutil
import yaml
from tqdm import tqdm
from PIL import Image

# Configuration
SOURCE_DIRS = [
    "Food Recognition.v3i.yolov8",
    "Indian Food Recogniiton.v1i.yolov8",
    "Indian Food.v2i.yolov8",
    "south indian food detection.v19i.yolov8",
    "." # Root directory also contains train/test/valid
]

CLASSIFICATION_DIR = "Indian Food Classifier.v1i.folder"
TARGET_BASE_DIR = "datasets/unified"

# Mapping for normalization
NORMALIZATION_MAP = {
    "idly": "idli",
    "biriyani": "biryani",
    "chicken briyani": "chicken biryani",
    "mushroom briyani": "mushroom biryani",
    "mutton briyani": "mutton biryani",
    "paneer briyani": "paneer biryani",
    "veg briyani": "veg biryani",
    "Rice": "rice",
    "plain rice": "rice",
    "satham": "rice",
    "Roti": "roti",
    "gulab_jamun": "gulab jamun",
    "Aloo-fry": "aloo fry",
    "Dal-curry": "dal curry",
    "besan_cheela": "besan cheela",
    "palak_paneer": "palak paneer",
    "chicken-curry": "chicken curry",
    "moong daal barfi": "moong dal barfi",
    "tandoori-chicken": "tandoori chicken",
    "Cooked Pasta": "pasta",
    "kaara chutney": "kara chutney",
    "nei satham": "ghee rice",
    "lemon satham": "lemon rice",
    "sambar satham": "sambar rice",
    "thengai chutney": "coconut chutney",
    "puthina chutney": "mint chutney",
    "medu vadai": "medu vada",
    "parupu vadai": "paruppu vada"
}

def normalize_name(name):
    name = name.lower().strip()
    return NORMALIZATION_MAP.get(name, name)

def get_all_classes():
    all_classes = set()
    
    # Classes from detection datasets
    for source in SOURCE_DIRS:
        yaml_path = os.path.join(source, "data.yaml")
        if os.path.exists(yaml_path):
            with open(yaml_path, 'r') as f:
                data = yaml.safe_load(f)
                for name in data['names']:
                    all_classes.add(normalize_name(name))
    
    # Classes from classification dataset
    if os.path.exists(CLASSIFICATION_DIR):
        for split in ["train", "valid", "test"]:
            split_path = os.path.join(CLASSIFICATION_DIR, split)
            if os.path.exists(split_path):
                for class_name in os.listdir(split_path):
                    if os.path.isdir(os.path.join(split_path, class_name)):
                        all_classes.add(normalize_name(class_name))
    
    return sorted(list(all_classes))

def unify():
    classes = get_all_classes()
    class_to_id = {name: i for i, name in enumerate(classes)}
    
    print(f"Total Unified Classes: {len(classes)}")
    
    # Create target directories
    for split in ["train", "valid", "test"]:
        os.makedirs(os.path.join(TARGET_BASE_DIR, split, "images"), exist_ok=True)
        os.makedirs(os.path.join(TARGET_BASE_DIR, split, "labels"), exist_ok=True)
    
    processed_images = set()

    # Process Detection Datasets
    for source in SOURCE_DIRS:
        print(f"Processing {source}...")
        yaml_path = os.path.join(source, "data.yaml")
        if not os.path.exists(yaml_path):
            print(f"Warning: {yaml_path} not found. Skipping {source}...")
            continue
            
        with open(yaml_path, 'r') as f:
            data = yaml.safe_load(f)
            source_classes = data['names']
            
        for split in ["train", "valid", "test"]:
            # Handle root source differently if needed, but the current logic works
            img_dir = os.path.join(source, split, "images")
            lbl_dir = os.path.join(source, split, "labels")
            
            if not os.path.exists(img_dir): continue
            
            for img_name in tqdm(os.listdir(img_dir), desc=f"Processing {split}"):
                if not img_name.lower().endswith(('.jpg', '.jpeg', '.png')): continue
                
                # Check for duplicates based on Roboflow unique filename
                if img_name in processed_images:
                    continue
                processed_images.add(img_name)
                
                src_img = os.path.join(img_dir, img_name)
                prefix = "root" if source == "." else source.replace(' ', '_')
                new_img_name = f"{prefix}_{img_name}"
                dst_img = os.path.join(TARGET_BASE_DIR, split, "images", new_img_name)
                shutil.copy2(src_img, dst_img)
                
                # Process Label
                lbl_name = os.path.splitext(img_name)[0] + ".txt"
                src_lbl = os.path.join(lbl_dir, lbl_name)
                dst_lbl = os.path.join(TARGET_BASE_DIR, split, "labels", os.path.splitext(new_img_name)[0] + ".txt")
                
                if os.path.exists(src_lbl):
                    with open(src_lbl, 'r') as f_in, open(dst_lbl, 'w') as f_out:
                        for line in f_in:
                            parts = line.strip().split()
                            if not parts: continue
                            old_id = int(parts[0])
                            if old_id >= len(source_classes):
                                continue
                            orig_name = source_classes[old_id]
                            norm_name = normalize_name(orig_name)
                            new_id = class_to_id[norm_name]
                            f_out.write(f"{new_id} {' '.join(parts[1:])}\n")

    # Process Classification Dataset
    if os.path.exists(CLASSIFICATION_DIR):
        print(f"Processing Classification Dataset: {CLASSIFICATION_DIR}...")
        for split in ["train", "valid", "test"]:
            split_path = os.path.join(CLASSIFICATION_DIR, split)
            if not os.path.exists(split_path): continue
            
            for class_name in os.listdir(split_path):
                class_dir = os.path.join(split_path, class_name)
                if not os.path.isdir(class_dir): continue
                
                norm_name = normalize_name(class_name)
                new_id = class_to_id[norm_name]
                
                for img_name in tqdm(os.listdir(class_dir), desc=f"Converting {class_name}"):
                    if not img_name.lower().endswith(('.jpg', '.jpeg', '.png')): continue
                    
                    src_img = os.path.join(class_dir, img_name)
                    new_img_name = f"classifier_{class_name}_{img_name}"
                    dst_img = os.path.join(TARGET_BASE_DIR, split, "images", new_img_name)
                    
                    try:
                        shutil.copy2(src_img, dst_img)
                        dst_lbl = os.path.join(TARGET_BASE_DIR, split, "labels", os.path.splitext(new_img_name)[0] + ".txt")
                        with open(dst_lbl, 'w') as f:
                            f.write(f"{new_id} 0.5 0.5 1.0 1.0\n")
                    except Exception as e:
                        print(f"Error processing {src_img}: {e}")

    # Create unified data.yaml
    unified_yaml = {
        "path": os.path.abspath(TARGET_BASE_DIR).replace("\\", "/"),
        "train": "train/images",
        "val": "valid/images",
        "test": "test/images",
        "nc": len(classes),
        "names": classes
    }
    
    with open(os.path.join(TARGET_BASE_DIR, "data.yaml"), 'w') as f:
        yaml.dump(unified_yaml, f, sort_keys=False)
    
    print("\nUnification Complete!")
    print(f"Unified dataset created at: {TARGET_BASE_DIR}")
    print(f"Data YAML: {os.path.join(TARGET_BASE_DIR, 'data.yaml')}")

if __name__ == "__main__":
    unify()
