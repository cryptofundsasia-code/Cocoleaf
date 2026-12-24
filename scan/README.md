# Cocoleaf • Quét lá dừa

Chạy độc lập với hệ thống React, MongoDB và tài khoản của Coco-Guard. Giao diện tiếng Việt hỗ trợ nhiều ảnh, camera trên thiết bị tương thích, xem ảnh gốc và vùng tô, phóng to, lưu và xóa báo cáo, xuất CSV, in PDF và tra cứu bốn nhóm dấu hiệu.

## Dùng ngay

Chạy `python scan/build.py` từ thư mục gốc rồi mở `Cocoleaf.html` bằng Chrome hoặc Edge. Bản HTML đóng gói hai ảnh cắt từ bản đồ có sẵn tại `ml/vtm_output`. Font Be Vietnam Pro tải từ Google Fonts khi có mạng. Ảnh được xử lý trong trình duyệt. Báo cáo lưu bằng IndexedDB, có thể mất khi xóa dữ liệu duyệt web, di chuyển tệp hoặc dùng chế độ riêng tư.

**Chỉ quét màu** đánh dấu điểm ảnh vàng và nâu theo ngưỡng RGB. Tỷ lệ tính trên toàn ảnh, có thể bao gồm nền đất, ánh sáng và lá khô. Chức năng này không xác định loài cây, nguyên nhân hay mức độ bệnh. Không dùng kết quả để kê thuốc hoặc bón phân.

## Máy chủ cục bộ với OpenCV và YOLOv8-seg

Dùng môi trường ảo Python 3.11 hoặc 3.12. Tại thư mục gốc chạy

```sh
python -m pip install -r scan/requirements.txt
python -m pip install ultralytics==8.4.10
python scan/server.py
```

Mở http://127.0.0.1:8787/ trong trình duyệt trên cùng máy. Đặt trọng số từ nguồn tin cậy ở `ml/weights/coconut_disease_v5.pt` hoặc đặt biến môi trường `COCO_MODEL` trỏ đến tệp trước khi khởi động. Tệp này chưa có trong kho. Trọng số PyTorch có thể thực thi mã khi tải. Máy chủ chỉ dành cho máy cá nhân. Dữ liệu gửi đến máy chủ cục bộ, video tạm được xóa sau khi đọc.

Máy chủ kiểm tra tác vụ segment và đúng bốn tên lớp, tự ánh xạ thứ tự. Badge YOLOv8-seg chỉ bật khi đã nạp mô hình. Tên lớp và loại tác vụ không chứng minh kiến trúc hay độ chính xác, cần xác minh nguồn mô hình. Kích thước suy luận 1280, ngưỡng tin cậy 0,25. Ảnh lớn được chia ô chồng lấp. Có thể bỏ sót hoặc lặp vùng gần biên. Mỗi vùng có đa giác và điểm tin cậy. Không phát hiện không đồng nghĩa cây khỏe.

## Huấn luyện khi có dữ liệu

Dùng nhãn phân đoạn YOLO với mỗi dòng gồm chỉ số lớp và các cặp tọa độ chuẩn hóa của ít nhất ba đỉnh. Ví dụ data.yaml cho dữ liệu riêng

```yaml
path: /absolute/path/to/coconut
train: images/train
val: images/val
test: images/test
names: [black_beetle_attack, magnesium_deficiency, potassium_deficiency, yellow_patches]
```

Tách tập theo vườn và chuyến bay để tránh trùng ảnh. Đặt nhãn trong labels/train, labels/val và labels/test, cùng tên gốc với ảnh. Từ gốc dự án

```sh
yolo segment train model=ml/yolov8n-seg.pt data=data.yaml imgsz=1280 epochs=100 batch=2 project=runs/cocoleaf name=leaf
yolo segment val model=runs/cocoleaf/leaf/weights/best.pt data=data.yaml split=test imgsz=1280
```

Đánh giá mask mAP, precision và recall từng lớp bằng ảnh độc lập trước khi dùng best.pt. Bộ phân loại ảnh và nhãn hộp VOC/YOLO cần gán đa giác đúng bốn lớp trước khi huấn luyện. Các dự án dưới đây chỉ là tài liệu tham khảo, chưa tích hợp trọng số hoặc dữ liệu.

- [So sánh ML, CNN và ViT](https://github.com/leekhithnunna/From-Handcrafted-Features-to-Vision-Transformers)
- [MobileNetV2](https://github.com/BB2707/CocoNUTS)
- [Huấn luyện CPU](https://github.com/salaivishnu123/plant-disease-agent)
- [CocoAreca](https://github.com/kavananagaraj03/CocoAreca)
- [Dữ liệu phát hiện](https://github.com/lonlonago/Coconut-Tree-Disease-Detection-Dataset)

## Drone và kiểm thử

Dùng đoạn video ngắn dưới 190 MB, bay thẳng và chồng lấp, tránh thay đổi độ cao. Bản HTML thử ghép 9 khung theo phép tịnh tiến, nếu không khớp sẽ hiện bảng thời gian. Máy chủ dùng OpenCV SCANS tối đa 20 khung. Bản đồ tương đối có thể lệch, không có GPS, không đo diện tích thực. Ảnh toàn cảnh có thể thiếu chi tiết để nhận diện lá.

Chạy `cd scan` rồi `python -m unittest`. Kiểm thử dùng dữ liệu giả lập cho đa giác, không đánh giá độ chính xác mô hình.
