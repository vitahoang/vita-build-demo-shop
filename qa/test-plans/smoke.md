---
id: smoke
title: "Kế hoạch kiểm thử nhanh Kettle & Co. sau khi phát hành"
cases: [TC-101, TC-102, TC-104]
---
## Phạm vi
Kiểm tra nhanh cửa hàng trên môi trường production sau mỗi lần phát hành: xem danh sách, mở sản phẩm, thêm vào giỏ và đặt hàng giả (không thu tiền thật).

## Cách chạy
Chạy spec của từng test case trong `qa/suite/` trên trình duyệt thật, với `BASE_URL` là địa chỉ production. Với mỗi case, chụp ảnh màn hình làm bằng chứng.

## Tiêu chí đạt
Mọi case phải khớp kết quả mong đợi. Case lỗi đã biết (TC-103) không nằm trong kế hoạch này.
