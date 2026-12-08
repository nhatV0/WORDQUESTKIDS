# Báo cáo lỗi và tích hợp đồ họa WordQuest Kids

Ngày kiểm chứng: 08/12/2026.

## 1. Nguồn và cách tích hợp

- Nền mã nguồn: dự án đang dùng trong `wordquest-kids/wordquest-kids`, commit nền `54451d1`.
- Nguồn hình ảnh: `E:\Job ngoài\Hiệp sĩ ký tự\wordquest-kids-v2.zip`.
- Không giải nén đè toàn bộ dự án cũ. Chỉ ghép ảnh, thành phần hiển thị nhân vật, nền rừng, tải trước tài nguyên và cấu hình cache ảnh.
- Giữ logic trận đấu, sinh khay chữ, sát thương, chống lặp từ liền kề, bộ đếm giờ và cấu trúc lưu tiến độ. Giữ khóa lưu `wordquest_kids_save_v1`; không xóa dữ liệu của người chơi.
- Giữ cấu hình GitHub Pages đã sửa: nguồn triển khai là **GitHub Actions**, API trả về `build_type: workflow`.

## 2. Lỗi, nguyên nhân và cách xử lý

| Mã | Hiện tượng / vấn đề | Nguyên nhân và bằng chứng | Xử lý |
|---|---|---|---|
| L01 | Web không có bộ đồ họa nhân vật người dùng đã làm | Bản ZIP ban đầu chỉ có nhân vật SVG trong mã và `public/icon.svg`; không chứa bộ ảnh. ZIP v2 mới chứa sáu tài nguyên cần dùng. Không phải GitHub tự xóa hình. | Thêm nguyên bản sáu ảnh vào `public/assets/`; dùng ảnh cho hiệp sĩ, Slime, Nấm, Dơi, Rồng và nền rừng. Đối chiếu từng byte: cả sáu ảnh giống ZIP v2. |
| L02 | Workflow GitHub Pages thất bại ở job `build`, job `deploy` bị bỏ qua | Log lần chạy `48007287776` chỉ ra lỗi `Configure GitHub Pages`/HTTP 404; không phải lỗi TypeScript. Pages chưa được bật/cấu hình đúng cho workflow; khi kiểm tra, nguồn đang là `legacy` từ nhánh `main`. | Đổi Pages sang GitHub Actions. Lần chạy lại đã build/deploy thành công ở lần sửa trước; đợt tích hợp này xác nhận thiết lập vẫn là `workflow`. |
| L03 | Nguy cơ mất ảnh khi chơi offline nếu chỉ thêm ảnh vào cấu hình cũ | `workbox.globPatterns` của nền mã cũ không có PNG/JPG/WebP, nên không đưa bộ ảnh mới vào danh sách precache. Đây là vấn đề phát hiện khi tích hợp, không phải phản ánh offline đã được người dùng tái hiện. | Bổ sung PNG/JPG/WebP. Build tạo 17 mục precache; kiểm tra Cache Storage có đủ sáu ảnh. Tải lại game và mở trận với Boss khi offline đều hiển thị ảnh. |
| L04 | Rủi ro nhân vật giữ góc xoay/độ co giãn từ tư thế trước | Các biến thể hoạt ảnh trong mã v2 không đặt lại đầy đủ transform khi về trạng thái nghỉ. Đây là rủi ro xác định từ mã, không gán thành lỗi người dùng đã quan sát. | Đặt rõ rotate/scale và các giá trị cần khôi phục cho từng tư thế; giữ nguyên ảnh v2. Đã chơi qua các chuỗi đánh, phản đòn, thắng và sang ải kế tiếp. |
| L05 | Hiệu ứng vẫn chuyển động khi người chơi yêu cầu giảm chuyển động | Mã v2 vẫn cho bóng đổ lặp và hiệu ứng kiếm chạy dù bật reduced motion; một số transition vẫn đặt lặp vô hạn. | Tắt vòng lặp nghỉ/bóng và hiệu ứng kiếm khi reduced motion. Trình duyệt giả lập tùy chọn này: transform hiệp sĩ là `none` và ổn định qua các khung hình. |
| L06 | README ghi 360 từ nhưng dữ liệu có 374 từ | Số mô tả không khớp danh sách từ trong dự án. | Cập nhật README thành 374 từ, không thay từ điển. |
| L07 | Trình duyệt đã mở bản cũ vẫn hiện SVG ngay sau khi triển khai | Khi kiểm tra trang công khai, Service Worker cũ phục vụ HTML/JavaScript trong cache dù HTML trên máy chủ đã là bản mới. Không có lỗi JavaScript hay mất tệp ảnh. | Sau khi Service Worker cập nhật, tải lại trang thì hiển thị đúng ảnh v2. Không xóa localStorage; nếu còn thấy hình cũ, tải lại trang sau khi có mạng. |

## 3. Những thành phần được giữ lại

- `src/engine/wordEngine.ts`, `src/engine/storage.ts`, `src/engine/sound.ts`, `src/data/` và `src/types/game.ts` không bị thay bằng phiên bản khác.
- Giữ giao diện props và các tư thế hoạt ảnh mà luồng chiến đấu đang gọi.
- Đường dẫn ảnh có tiền tố `import.meta.env.BASE_URL`, hỗ trợ thư mục `/WORDQUESTKIDS/` trên GitHub Pages.
- Không dùng khối màu/chữ giả thay nhân vật khi tải ảnh lỗi; ảnh thật có mô tả `alt`.
- Thêm `package-lock.json` từ lần cài dependency hiện có để workflow dùng `npm ci`; không thêm thư viện mới.

## 4. Kết quả kiểm chứng đã thực hiện

| Kiểm tra | Kết quả quan sát |
|---|---|
| Build production với `VITE_BASE_PATH=/WORDQUESTKIDS/` | `tsc --noEmit` và Vite thành công; PWA tạo 17 mục precache, 1877.84 KiB. |
| Bản đồ và chiến đấu trên desktop 1365 × 768 | Hiển thị đúng hiệp sĩ và nền rừng. |
| Chơi thật ải 1–6 | Thắng cả sáu ải bằng bàn phím và bấm ô chữ; hiển thị thành công Slime, Nấm, Dơi và Boss Rồng. Không chỉnh state hay localStorage để giả kết quả. |
| Lưu tiến độ và tải lại | Sau ải 6, tải lại vẫn mở ải 7, giữ sao và 21 từ đã học trong lượt kiểm thử. |
| Màn hình 390 × 844 | Hiệp sĩ và Rồng tải được; chiều rộng tài liệu 390 px, không tràn ngang. |
| Offline sau khi Service Worker sẵn sàng | Tải lại bản đồ và mở trận Boss vẫn có ảnh; Cache Storage chứa đủ sáu tài nguyên. |
| Reduced motion | Hiệp sĩ nghỉ không chuyển động; transform trước/sau đều là `none`. |
| Console sau các lượt kiểm thử thành công | Không có lỗi trình duyệt được ghi nhận. |
| Độ nguyên bản của hình ảnh | Sáu ảnh khớp từng byte với ZIP v2. |

Một lần mở preview đầu tiên bị trắng vì server preview chưa dùng cùng base path với bản build; yêu cầu JavaScript nhận về HTML. Một lần khởi động khác bị Git Bash trên Windows đổi đường dẫn môi trường thành đường dẫn cài Git. Đã khởi động lại preview bằng Node với `VITE_BASE_PATH` đúng, không sửa mã game để che lỗi môi trường. Các kết quả trong bảng là sau khi sửa cấu hình preview.

Triển khai bản tích hợp trên GitHub đã thành công: workflow [48011486538](https://github.com/nhatV0/WORDQUESTKIDS/actions/runs/48011486538), commit `653199a`; job build 20 giây, deploy 11 giây. Đã mở trang công khai và xác nhận hiệp sĩ PNG cùng nền rừng mới hiển thị, không có lỗi trình duyệt sau khi tải lại bản PWA cập nhật.

## 5. Kiểm tra an toàn và giới hạn

- Chỉ lấy các đường dẫn tài nguyên được chỉ định trong ZIP; kiểm tra đường dẫn thoát thư mục và symlink khi nhập ảnh.
- URL tài nguyên nội bộ cố định; hiển thị qua JSX/`img`, không chèn HTML thô. Tìm kiếm tập trung trên các tệp liên quan không thấy API chèn HTML nguy hiểm hoặc mẫu khóa bí mật đã kiểm tra.
- Server kiểm thử chỉ lắng nghe `127.0.0.1`.
- Công cụ SecureCoder không hoạt động trong môi trường này; không tuyên bố đã quét bảo mật toàn diện.
- `npm install` có cảnh báo thư viện gián tiếp `glob@11.1.0` lỗi thời. Chưa nâng cấp chuỗi dependency ngoài phạm vi tích hợp đồ họa; build hiện tại vẫn thành công.
- Workflow còn cảnh báo một số action dùng runtime Node.js 20 đã lỗi thời và được GitHub chạy bằng Node.js 24. Cảnh báo không làm build/deploy thất bại; chưa đổi các action ngoài phạm vi tích hợp hình ảnh.
- Chưa chơi hết ải 7–12, chưa kiểm tra đầy đủ màn thua và mọi trình duyệt/thiết bị. Không coi các trường hợp đó là đã kiểm chứng.

## 6. Nơi sử dụng

- Mã nguồn và lịch sử triển khai: https://github.com/nhatV0/WORDQUESTKIDS
- Game: https://nhatv0.github.io/WORDQUESTKIDS/
- Khi thử offline lần đầu, cần mở game online và để Service Worker tải xong bộ nhớ đệm trước.
