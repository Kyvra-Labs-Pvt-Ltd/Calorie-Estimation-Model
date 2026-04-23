import os
import torch
from ultralytics import YOLO
from typing import List, Dict, Any, Optional
from .calorie_db import CALORIE_DB

def canonicalize_class(label: str) -> str:
    """Map raw YOLO/COCO labels to our canonical database keys."""
    label = label.lower().replace(" ", "_").replace("-", "_")
    
    # Mapping common misidentifications or similar looking items
    mapping = {
        "appam": "idli", 
        "pancake": "dosa", 
        "crepe": "dosa",
        "sandwich": "sandwich",
        "burger": "burger_beef",
        "hot_dog": "sandwich",
        "pizza": "pizza"
    }
    
    return mapping.get(label, label)

class CalorieModel:
    def __init__(
        self,
        model_path: Optional[str] = None,
        conf: float = 0.25,
        warmup: bool = True,
    ):
        # Dynamic device selection
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.conf = conf
        
        # Priority order for model weights
        paths = [
            model_path,
            'e:/Calorie-Estimation-Model/runs/train/master_food_model/weights/best.pt',
            'backend/models/food_v1.pt',
            'yolov8n.pt'
        ]
        
        selected_path = next((p for p in paths if p and os.path.exists(p)), 'yolov8n.pt')
        print(f"Loading model from: {selected_path} on {self.device}")
        self.model = YOLO(selected_path)
        self.names = self.model.names
        
        if warmup:
            self._warmup()

    def _warmup(self):
        """Run a dummy inference to initialize weights."""
        dummy = torch.zeros((1, 3, 640, 640))
        self.model.predict(dummy, device=self.device, verbose=False)

    def predict(
        self,
        src: Any,
        classes: Optional[List[int]] = None,
        conf: Optional[float] = None,
        iou: Optional[float] = None,
        max_det: Optional[int] = None,
    ) -> Dict[str, Any]:
        use_conf = conf if conf is not None else 0.10
        
        # --- PRE-PROCESS DEBUG IMAGE (ALWAYS) ---
        debug_b64 = None
        try:
            import cv2
            import numpy as np
            import base64
            
            # Load original image
            img_cv = cv2.imread(src) if isinstance(src, str) else np.array(src)
            
      
            gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
            inverted = cv2.bitwise_not(gray) 
            clahe_debug = cv2.createCLAHE(clipLimit=4.0, tileGridSize=(8,8))
            debug_final = clahe_debug.apply(inverted)
            
            # Encode for UI
            _, buffer = cv2.imencode('.jpg', debug_final)
            debug_b64 = base64.b64encode(buffer).decode('utf-8')
            
            lab = cv2.cvtColor(img_cv, cv2.COLOR_BGR2LAB)
            l, a, b_ch = cv2.split(lab)
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
            cl = clahe.apply(l)
            limg = cv2.merge((cl,a,b_ch))
            enhanced_img = cv2.cvtColor(limg, cv2.COLOR_LAB2BGR)
        except Exception as e:
            print(f"Debug image gen failed: {e}")

        results = self.model.predict(
            source=src,
            conf=use_conf,
            device=self.device,
            iou=0.6,
            imgsz=640,
            verbose=False
        )
        
        r = results[0]
        
        items: List[Dict[str, Any]] = []
        should_deep_scan = True 
            
        if should_deep_scan and 'debug_final' in locals():
            print("Triggering Circle-Seeker ROI Inference...")
            _, thresh = cv2.threshold(debug_final, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
            contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            roi_detections = []
            img_h, img_w = img_cv.shape[:2]
            
            for cnt in contours:
                area = cv2.contourArea(cnt)
                if area < (img_h * img_w * 0.005) or area > (img_h * img_w * 0.5):
                    continue 
                
                rx, ry, rw, rh = cv2.boundingRect(cnt)
                
                pad = 10
                c_x1, c_y1 = max(0, rx-pad), max(0, ry-pad)
                c_x2, c_y2 = min(img_w, rx+rw+pad), min(img_h, ry+rh+pad)
                
                crop_color = img_cv[c_y1:c_y2, c_x1:c_x2]
                if crop_color.size == 0: continue
                
                crop_results = self.model.predict(source=crop_color, conf=0.40, imgsz=640, verbose=False)
                for cb in crop_results[0].boxes:
                    cx1, cy1, cx2, cy2 = cb.xyxy[0].tolist()
                    conf_score = float(cb.conf[0])
                    
                    if conf_score < 0.35: continue 
                    gx1, gy1, gx2, gy2 = cx1 + c_x1, cy1 + c_y1, cx2 + c_x1, cy2 + c_y1
                    nx1, ny1, nx2, ny2 = gx1/img_w, gy1/img_h, gx2/img_w, gy2/img_h
                    
                    roi_detections.append({
                        "box_norm": [nx1, ny1, nx2, ny2],
                        "conf": float(cb.conf[0]),
                        "cls": int(cb.cls[0])
                    })
            
            if roi_detections:
                print(f"Circle-Seeker found {len(roi_detections)} items!")
                for det in roi_detections:
                    try:
                        box_norm = det["box_norm"]
                        conf = det["conf"]
                        cls_idx = det["cls"]
                        
                        raw_label = self.model.names[cls_idx]
                        canon = canonicalize_class(raw_label.lower())
                        
                        area_ratio = (box_norm[2] - box_norm[0]) * (box_norm[3] - box_norm[1])
                        
                        food_data = CALORIE_DB.get(canon, {})
                        density = food_data.get("density_g_px", 0)
                        estimated_g = max(0, round(area_ratio * density / 10) * 10) if density > 0 else 0
                        
                        items.append({
                            "label": raw_label.replace("_", " ").title(),
                            "label_canonical": canon,
                            "confidence": conf,
                            "box": box_norm,
                            "box_area": area_ratio,
                            "calories": food_data.get("calories", 0),
                            "protein": food_data.get("protein", 0),
                            "fats": food_data.get("fats", 0),
                            "portion_g": estimated_g
                        })
                    except Exception as e:
                        print(f"ROI Item processing error: {e}")
        # -------------------------------

        global_items = []
        if r and hasattr(r, "boxes"):
            for b in r.boxes:
                try:
                    cls_id = int(b.cls.item())
                    conf_score = float(b.conf.item())
                    if conf_score < 0.2: continue
                    
                    raw_label = self.names.get(cls_id, str(cls_id))
                    canon = canonicalize_class(raw_label)
                    
                    if hasattr(b, "xyxyn"):
                        box_tensor = b.xyxyn.squeeze()
                        xyxy = [float(v) for v in box_tensor.tolist()[:4]]
                    else:
                        xyxy = [0.0, 0.0, 0.0, 0.0]

                    x1, y1, x2, y2 = xyxy
                    area_ratio = abs((x2 - x1) * (y2 - y1))
                    food_data = CALORIE_DB.get(canon, {"calories": 0, "protein": 0, "fats": 0})
                    density = food_data.get("density_g_px", 1000)
                    estimated_g = max(30, min(1000, round(area_ratio * density / 10) * 10))

                    global_items.append({
                        "label": raw_label.replace("_", " ").title(),
                        "label_canonical": canon,
                        "confidence": conf_score,
                        "box": xyxy,
                        "box_area": area_ratio,
                        "calories": food_data.get("calories", 0),
                        "protein": food_data.get("protein", 0),
                        "fats": food_data.get("fats", 0),
                        "portion_g": estimated_g
                    })
                except Exception as e:
                    print(f"Global detection error: {e}")

        final_list = items 
        for g in global_items:
            is_duplicate = False
            for f in final_list:
                ix1 = max(g["box"][0], f["box"][0])
                iy1 = max(g["box"][1], f["box"][1])
                ix2 = min(g["box"][2], f["box"][2])
                iy2 = min(g["box"][3], f["box"][3])
                inter = max(0, ix2 - ix1) * max(0, iy2 - iy1)
                
                if inter > (g["box_area"] * 0.4): 
                    is_duplicate = True
                    if g["box_area"] > 0.20:
                        f["label"] = g["label"]
                        f["label_canonical"] = g["label_canonical"]
                        f["confidence"] = g["confidence"]
                    break
            if not is_duplicate:
                final_list.append(g)
        items = final_list

        items.sort(key=lambda x: x["box_area"], reverse=True)
        final_items = []
        for i, large_item in enumerate(items):
            is_container = False
            l_x1, l_y1, l_x2, l_y2 = large_item["box"]
            
            if large_item["label_canonical"] in ["idli", "vada", "egg"] and large_item["box_area"] > 0.4:
                has_internal = False
                for small_item in items[i+1:]:
                    s_x1, s_y1, s_x2, s_y2 = small_item["box"]
                    if s_x1 >= l_x1 and s_y1 >= l_y1 and s_x2 <= l_x2 and s_y2 <= l_y2:
                        has_internal = True
                        break
                if has_internal:
                    is_container = True 
            
            if not is_container:
                for small_item in items[i+1:]:
                    s_x1, s_y1, s_x2, s_y2 = small_item["box"]
                    if s_x1 >= l_x1 and s_y1 >= l_y1 and s_x2 <= l_x2 and s_y2 <= l_y2:
                        if large_item["box_area"] > 0.6:
                            is_container = True
                            break
            
            if not is_container:
                final_items.append(large_item)
        items = final_items
        # ------------------------------------

        avg_conf = sum(i["confidence"] for i in items) / len(items) if items else 0
        total_cal = sum((i["calories"] * i["portion_g"] / 100) for i in items)
        total_pro = sum((i["protein"] * i["portion_g"] / 100) for i in items)
        total_fat = sum((i["fats"] * i["portion_g"] / 100) for i in items)

        return {
            "items": items,
            "total_calories": round(total_cal, 1),
            "total_protein": round(total_pro, 1),
            "total_fats": round(total_fat, 1),
            "average_confidence": avg_conf,
            "debug_image": debug_b64,
            "quality_warning": None if avg_conf > 0.4 else "Low confidence detection."
        }
