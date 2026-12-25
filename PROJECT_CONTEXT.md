# Có Gì Nấu Đó — Project Context & Handoff

Tài liệu này giúp người hỗ trợ tiếp theo nắm mục tiêu, cấu trúc hiện tại, các thử nghiệm đã làm và bước nên tiếp tục. Cập nhật khi có thay đổi về bộ dữ liệu, mô hình hoặc trạng thái ứng dụng.

## 1. Tóm tắt dự án

**Có Gì Nấu Đó** là ứng dụng Android hỗ trợ người dùng chụp/chọn ảnh nguyên liệu, phát hiện các nguyên liệu trong ảnh, cho người dùng xem và xác nhận kết quả, rồi hướng tới gợi ý món ăn và công thức.

Luồng mục tiêu:

```text
Ảnh từ điện thoại → backend nhận diện → người dùng kiểm tra/chỉnh danh sách nguyên liệu
→ gợi ý món → xem công thức
```

Đây là đồ án tốt nghiệp đang ở giai đoạn hoàn thiện phần nhận diện cho MVP. Giáo viên yêu cầu thu hẹp phạm vi ban đầu xuống 15 nguyên liệu tiêu biểu. Tập thịt đang được thử nghiệm có ba nhãn `chicken`, `pork`, `beef`. Danh sách đầy đủ 15 nhãn cần được xác nhận từ bảng nguyên liệu đã chốt với chủ dự án; hiện repo chưa có bảng đó làm nguồn dữ liệu chuẩn.

## 2. Cấu trúc và công nghệ

- `mobile/`: React Native, Expo và TypeScript. Người dùng có thể chụp ảnh hoặc chọn ảnh thư viện, gửi ảnh và xem kết quả cùng bounding box.
- `backend/`: Python 3.12, FastAPI, Pydantic, Pillow và Ultralytics. Endpoint nhận ảnh là `POST /detection/image`; Swagger ở `/docs`.
- `backend/schema/detection.py`: schema kết quả gồm tên lớp, class ID, confidence và bounding box dạng `[x1, y1, x2, y2]` theo pixel của ảnh gốc.
- `mobile/src/services/image-api.ts`: gửi multipart/form-data và khai báo kiểu phản hồi.
- `mobile/src/app/index.tsx`: giao diện chọn/chụp ảnh, gọi API, vẽ box và liệt kê kết quả.
- `MO_TA_DE_TAI.md`: bản mô tả đề tài đã nộp/đang dùng làm nội dung nền. Một số đoạn có thể cũ, cần đồng bộ với quyết định 15 nhãn và kết quả thử nghiệm mới.

Mobile hiện gửi ảnh tới backend; suy luận chưa chạy trực tiếp trên Android. Thiết bị và máy backend cần kết nối tới nhau qua URL API mà ứng dụng được cấu hình.

## 3. Tiến độ đã đạt

### Ứng dụng

- Đã mở app trên điện thoại qua Expo.
- Đã chụp/chọn ảnh, xem trước, gửi đến FastAPI và nhận HTTP 200.
- Đã hiển thị danh sách dự đoán, confidence, kích thước ảnh và bounding box.
- App hiện giao tiếp với backend qua `EXPO_PUBLIC_API_URL`.

### Mô hình và dữ liệu

- Đã thử YOLO26n pretrained trên COCO. Đây là baseline tổng quát, chưa được huấn luyện nhận diện bộ nguyên liệu của dự án.
- Đã fine-tune YOLO26n trên Colab với dataset Roboflow Meat Detection, gồm `beef`, `chicken`, `pork`. Ảnh chụp màn hình notebook cho thấy 68 epoch hoàn thành và checkpoint tốt nhất được lưu ở `/content/runs/detect/train-3/weights/best.pt`.
- Kết quả validation hiển thị trong notebook: tổng mAP50-95 khoảng `0.899`; theo lớp `beef 0.933`, `chicken 0.995`, `pork 0.769`. Đây là số liệu validation trong log được người dùng gửi, không thay cho đánh giá độc lập trên test set. Người dùng nhận xét khi thử tích hợp/thử ảnh thực tế, dự đoán vẫn chưa chính xác ổn định.
- Repo hiện có `backend/models/best.pt` và `backend/models/yolo26n.pt`. Tuy nhiên `backend/services/detection_services.py` hiện vẫn khởi tạo `yolo26n.pt`; file `best.pt` chưa được dùng bởi API này.
- Đã thử một mô hình RF-DETR NAS trên Roboflow/Inference. Một số ảnh thử cho box bao gần hết ảnh, phân loại chồng lấn hoặc sai. Chưa có cơ sở để chọn mô hình NAS đó làm mô hình MVP.
- Dataset Meat Detection đã được fork/chỉnh trên Roboflow. Có lịch sử người dùng sửa nhãn và loại lớp ngoài `chicken`, `pork`, `beef`. Trước khi huấn luyện so sánh, cần chốt một version dataset cụ thể và kiểm tra lớp, box, ảnh chưa gắn nhãn, chia train/valid/test.

## 4. Hướng thử nghiệm tiếp theo được đề xuất

Thử **RF-DETR Small** bằng package RF-DETR chính thức trên Colab, fine-tune từ checkpoint pretrained trên cùng version dataset ba lớp. RF-DETR là kiến trúc detector dựa trên transformer, nên tạo được một nhánh so sánh khác họ YOLO. RF-DETR hỗ trợ fine-tune dataset dạng COCO hoặc YOLO. Nếu GPU Colab không đủ bộ nhớ, dùng biến thể Nano hoặc giảm resolution/batch theo cấu hình model. Chỉ chọn một biến thể và ghi lại rõ trong báo cáo.

Đừng dùng lại kết quả NAS hiện có làm kết luận về mọi mô hình RF-DETR. NAS là lượt tìm kiếm/chọn cấu hình trên Roboflow; thí nghiệm đề xuất là huấn luyện có kiểm soát từ dataset của dự án và đánh giá cùng giao thức với YOLO.

### Quy trình tổng quan

1. **Đóng băng dữ liệu:** chọn một Roboflow version; xác nhận đúng ba nhãn theo thứ tự mapping, rà soát box và xóa ảnh không nhãn/ảnh không thuộc lớp; không thay đổi test split sau khi bắt đầu so sánh.
2. **Kiểm tra cách chia:** đảm bảo các ảnh gần trùng hoặc cùng nguồn không rơi vào cả train và test. Ghi số ảnh và số instance từng lớp trong mỗi split.
3. **Huấn luyện trên Colab:** dùng GPU runtime, cài `rfdetr[train]`, lấy dataset đã export ở định dạng COCO hoặc YOLO rồi fine-tune `RFDETRSmall` từ pretrained checkpoint. Lưu checkpoint tốt nhất, cấu hình và log về Google Drive trước khi runtime bị reset.
4. **Đánh giá độc lập:** dùng đúng test split đã cố định. So sánh YOLO26n và RF-DETR bằng mAP50-95, mAP50, precision, recall theo từng lớp, confusion matrix/ảnh dự đoán, tốc độ suy luận và các ca sai khó. Mỗi metric phải lấy từ cùng test data.
5. **Kiểm tra ảnh thực tế:** xây một bộ ảnh điện thoại chưa dùng trong train/valid, có nhiều nền, ánh sáng, góc chụp, miếng thịt nhỏ/lớn và vật thể chồng lấp. Kiểm tra nhãn sai, bỏ sót và box quá rộng/hẹp; lưu ảnh minh họa.
6. **Chỉ tích hợp sau khi so sánh:** giữ schema API hiện tại để mobile không cần đổi hợp đồng dữ liệu. Tạo adapter suy luận riêng cho RF-DETR ở backend, đổi model qua cấu hình chứ không ghi đè `best.pt` hay `yolo26n.pt`. Đo thời gian trên máy backend thực tế.
7. **Quyết định mô hình MVP:** chọn theo độ đúng trên test/ảnh thực tế, tốc độ, độ ổn định và khả năng chạy trong kiến trúc backend. Một con số mAP cao trên validation không đủ để kết luận mô hình đã đạt.

RF-DETR không đảm bảo sẽ tốt hơn YOLO trên bộ dữ liệu này. Giá trị của thử nghiệm là so sánh công bằng để biết kiến trúc nào phù hợp hơn với chính ảnh và nhãn của dự án.

## 5. Quy tắc so sánh để tránh kết luận sai

- Dùng cùng version dataset, cùng class names/mapping, cùng test split và cùng ảnh kiểm tra cho cả hai mô hình.
- Không điều chỉnh ngưỡng confidence riêng để làm đẹp một metric mà không ghi rõ. Có thể báo cáo thêm kết quả ở một vài threshold, nhưng phải áp dụng như nhau và phân biệt với metric mặc định.
- Không dùng ảnh test để chọn epoch, chỉnh augmentation hay sửa threshold; những việc đó dùng train/validation. Test chỉ dùng để đánh giá cuối.
- Báo cáo từng lớp. Một điểm trung bình tốt có thể che việc `pork` còn yếu.
- Ghi phiên bản package, model variant, checkpoint, resolution, epoch, seed nếu có, thời gian train, thiết bị, metrics và các lỗi định tính.
- Bounding box hiện dùng tọa độ pixel của ảnh gốc. Khi thay model, phải giữ đúng quy ước này để overlay trên mobile không bị lệch.

## 6. Cách tiếp tục hỗ trợ chủ dự án

- Trao đổi bằng tiếng Việt, hướng dẫn tuần tự và giải thích lệnh/code thay vì chỉ đưa thêm đoạn code rời rạc.
- Khi cần sửa repo, đọc file hiện tại và hướng dẫn `AGENTS.md` liên quan trước. Không giả định `best.pt` đang được backend dùng.
- Giữ dataset lớn, `.venv`, `node_modules` và API key ở máy cục bộ. Checkpoint `backend/models/best.pt` được phép đưa vào Git; xem `.gitignore` và README của thư mục models đối với các checkpoint khác.
- Không yêu cầu người dùng gửi API key. Một key Roboflow từng bị dán vào cuộc trò chuyện trước đây; nên thu hồi key đó nếu chưa làm, và chỉ lưu key mới cục bộ/secret store.
- Chưa được xem là hoàn tất bước nhận diện MVP cho tới khi có đánh giá test/ảnh thực tế đủ tin cậy, lựa chọn mô hình có căn cứ và tích hợp ổn định.

## 7. Tài liệu tham khảo mô hình

- RF-DETR train guide: <https://github.com/roboflow/rf-detr/blob/develop/docs/learn/train/index.md>
- RF-DETR dataset formats: <https://github.com/roboflow/rf-detr/blob/develop/docs/learn/train/dataset-formats.md>
- RF-DETR pretrained models: <https://github.com/roboflow/rf-detr/blob/develop/docs/learn/pretrained.md>
- Ultralytics detect/val/predict: <https://docs.ultralytics.com/tasks/detect/>
