# WordQuest Kids v2.0 — Hiệp Sĩ Gõ Chữ

Trò chơi chiến đấu ghép từ tiếng Anh theo lượt dành cho học sinh tiểu học (6–11 tuổi), hoạt động hoàn toàn offline trên trình duyệt (PWA) và triển khai miễn phí qua GitHub Pages.

## Số liệu thực tế trong mã nguồn
- **12 ải phiêu lưu** (`src/data/stages.ts`), gồm các ải thường và ải Trùm Boss.
- **374 từ vựng mục tiêu tiểu học** kèm nghĩa tiếng Việt (`src/data/dictionary.ts`).
- **62.872 từ tiếng Anh phổ thông ngoại tuyến** (`src/data/commonWords.json`) — chấp nhận mọi từ tiếng Anh hợp lệ (3–9 chữ cái), không báo sai oan từ đúng.
- **27 file tài nguyên đồ họa (`public/assets/`, tổng 3.53 MB):**
  - `bg/arena-meadow.jpg`: Nền đấu trường 16:9.
  - `hero/`: Bộ Modular 2D PNG Rig 7 lớp (`shadow`, `cape`, `back-arm`, `legs`, `torso`, `front-arm-wand`, và 5 biểu cảm đầu `head-idle`, `head-focus`, `head-attack`, `head-hurt`, `head-celebrate`).
  - `monster/`: 5 trạng thái Slime (`slime-idle`, `slime-telegraph`, `slime-hurt`, `slime-lowhp`, `slime-crown`, `slime-shadow`) cùng `monster-mushroom.png`, `monster-bat.png`, `boss-dragon.png`.
  - `vfx/`: 6 hiệu ứng chiến đấu (`spell-topic`, `spell-bonus`, `hit-burst`, `shield-bubble`, `heart`, `star`).

## Bản vá đồ họa và chiến đấu

- Cập nhật 10 ảnh ghép nhân vật và 2 ảnh phép thuật đi kèm.
- Điều chỉnh thứ tự lớp tay, thân, chân và áo choàng của hiệp sĩ.
- Giới hạn animation lặp ở các trạng thái chờ/ăn mừng của hiệp sĩ và chờ/ít máu của quái; các trạng thái tấn công, bị thương và bị hạ chạy một lần.
- Cho phép thuật bay theo phần trăm chiều rộng đấu trường, đồng bộ thời điểm gây sát thương với đường bay trên desktop và mobile.

## Chạy thử trên máy cá nhân (Local Dev & Preview)

```bash
npm install
npm run dev
```

Khi chạy thử bản build tĩnh đúng đường dẫn GitHub Pages (`/TEN-REPO/`):

```bash
# Linux / macOS
VITE_BASE_PATH=/TEN-REPO/ npm run build
VITE_BASE_PATH=/TEN-REPO/ npm run preview

# Windows PowerShell
$env:VITE_BASE_PATH="/TEN-REPO/"; npm run build
$env:VITE_BASE_PATH="/TEN-REPO/"; npm run preview

# Windows Git Bash (thêm MSYS_NO_PATHCONV=1 để tránh chuyển thành đường dẫn ổ C:)
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/TEN-REPO/ npm run build
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/TEN-REPO/ npm run preview
```

## Triển khai miễn phí lên GitHub Pages

1. Tạo repository mới trên GitHub và đẩy toàn bộ mã nguồn (bao gồm `.github/workflows/deploy.yml` và thư mục `public/assets/`) lên nhánh `main`.
2. Vào **Settings -> Pages -> Build and deployment -> Source**, chọn **`GitHub Actions`** **TRƯỚC** khi workflow chạy (nếu workflow chạy trước khi đổi nguồn sẽ gặp lỗi `HTTP 404`; khi đó chỉ cần đổi sang `GitHub Actions` rồi vào tab **Actions** bấm **Re-run all jobs**).
3. Workflow `.github/workflows/deploy.yml` tự động truyền `VITE_BASE_PATH=/${{ github.event.repository.name }}/`, build với Node.js 22 và xuất bản trang web.
