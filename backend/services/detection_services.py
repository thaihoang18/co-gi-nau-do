from schema.detection import ImageResponse
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps
#from ultralytics import YOLO
from rfdetr import RFDETRSmall 
from schema.detection import Detection, ImageResponse

BASE_DIR = Path(__file__).resolve().parent.parent

#model = YOLO(str(BASE_DIR / "models" / "yolo26n.pt"))

model = RFDETRSmall(
    pretrain_weights=str(
        BASE_DIR / "models" / "rfdetr_meat_v10.pth"
    ),
    num_classes=10
)

def process_image(
    image_bytes: bytes,
    filename: str,
) -> ImageResponse:

    #Đọc ảnh từ dữ liệu binary mà mobile gửi lên
    with Image.open(BytesIO(image_bytes)) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")

    #Lấy kích thước ảnh gốc để mobile tính toán
    image_width, image_height = image.size

    #Thực hiện nhận diện bằng RF-DETR Small (50% trở lên)
    results = model.predict(
        image,
        threshold=0.5
    )

    # danh sách lưu các đối tượng nhận diện được
    detections = []

    # Duyệt từng đối tượng, lấy ID, confidence và bounding box
    for class_id, confidence, bbox in zip( # type: ignore
        results.class_id, # type: ignore
        results.confidence, # type: ignore
        results.xyxy # type: ignore
    ):
        # Chuyển class ID sang kiểu int của Python
        class_id = int(class_id) # type: ignore

        # Chuẩn hóa kết quả theo schema Detection
        detection = Detection(
            class_id=class_id,
            name=model.class_names[class_id],
            confidence=float(confidence), # type: ignore

            # Bounding box có dạng (x1, y1, x2, y2)
            bbox=tuple(float(value) for value in bbox) # type: ignore
        )

        # Thêm đối tượng vào danh sách kết quả
        detections.append(detection) # type: ignore

    #Trả về kết quả nhận diện cho mobile thông qua FastAPI
    return ImageResponse(
        filename=filename,
        size_bytes=len(image_bytes),
        message="Đã xử lý nhận diện",
        image_width=image_width,
        image_height=image_height,
        detections=detections # type: ignore
    )