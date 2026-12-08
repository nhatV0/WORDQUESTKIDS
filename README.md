# WordQuest Kids — Hiệp Sĩ Gõ Chữ (đồ họa v2)

Web Game giáo dục giúp học sinh tiểu học (6–11 tuổi) luyện gõ phím và ôn từ vựng tiếng Anh (374 từ cơ bản 3–6 ký tự kèm nghĩa Việt) thông qua hành trình chiến đấu vượt 12 ải & 2 Boss.

## Tính năng nổi bật
- **Khay 9 ký tự ngẫu nhiên thông minh:** Cơ chế sinh ngược đảm bảo 100% lượt chơi luôn có từ hợp lệ, làm mới liên tục và cấm lặp từ liền kề để chống spam.
- **Sát thương lũy tiến & Khiên bảo vệ:** Từ dài 5–6 chữ gây Chí mạng và bật Khiên giảm 50% sát thương phản công của quái vật.
- **Thân thiện trẻ nhỏ:** Hỗ trợ cả bàn phím vật lý (PC/Laptop) lẫn bấm chạm (Tablet), nút Gợi ý, Đổi khay chữ và Sổ tay ôn tập từ vựng sau mỗi ải.
- **Miễn phí 100% & Chơi Offline:** Chạy hoàn toàn trên trình duyệt (PWA Service Worker), tự lưu tiến độ bằng `localStorage`, không cần đăng nhập hay server.

## Đồ họa đã tích hợp
- Hiệp sĩ, Slime, Nấm, Dơi, Boss Rồng và nền rừng lấy từ `wordquest-kids-v2.zip`, lưu tại `public/assets/`.
- Giữ mã trò chơi hiện tại; đường dẫn ảnh hỗ trợ cả localhost và thư mục con GitHub Pages.
- Service Worker lưu cả ảnh PNG/JPG/WebP để nhân vật và bối cảnh dùng được khi chơi offline sau khi tải bộ nhớ đệm.
- Báo cáo lỗi, nguyên nhân, cách sửa và kết quả kiểm chứng: [BAO_CAO_LOI.md](BAO_CAO_LOI.md).

## Chạy thử trên máy cá nhân (Local Server)
```bash
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:5173`.

## Đưa lên GitHub Pages
1. Tạo repo mới (Public) trên GitHub và đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào **Settings -> Pages -> Build and deployment -> Source** chọn **GitHub Actions**.
3. Chờ tab **Actions** chạy xong (~1 phút) và mở link chơi game.
