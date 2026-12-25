from pathlib import Path
from rfdetr import RFDETRSmall # type: ignore

BASE_DIR = Path(__file__).resolve().parent

model = RFDETRSmall( # type: ignore
    pretrain_weights=str(
        BASE_DIR / "models" / "rfdetr_meat_v10.pth"
    )
)

print("Danh sách class:", model.class_names) # type: ignore

detections = model.predict( # type: ignore
    str(BASE_DIR / "sample.jpg"),
    threshold=0.5
)

print("Class ID:", detections.class_id) # type: ignore
print("Confidence:", detections.confidence) # type: ignore
print("Bounding box:", detections.xyxy) # type: ignore