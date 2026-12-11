# WordQuest Kids (v2.2)

Game RPG đánh vần tiếng Anh cho học sinh tiểu học Việt Nam (6–11 tuổi), tối ưu chạy offline (PWA) trên điện thoại, máy tính bảng và máy tính.

## Số liệu kiểm đếm trực tiếp từ mã nguồn (v2.2)

- **Màn chơi:** 12 ải (`src/data/stages.ts`)
- **Từ vựng mục tiêu tiểu học:** 374 từ (`src/data/dictionary.ts`)
- **Từ điển tiếng Anh hợp lệ offline:** 62,872 từ (`src/data/commonWords.json`)
- **Tài nguyên đồ họa (`public/assets/`):** 27 file PNG/JPG (`3.31 MB`, khớp 100% 28/28 tham chiếu trong `src/utils/assetPath.ts`)

## Điểm mới ở bản v2.2 (Rig & Aura Patch)

- Khóa chuẩn toàn bộ khớp xương Hiệp sĩ (`HeroKnight.tsx`): Đầu (`top-[0%] left-[26%] w-[47%]` hết rụt cổ), Chân (`bottom-[1%] left-[27%] w-[46%]` cân đối trên bóng), Tay cầm bút chì vàng (`top-[2%] left-[51%] w-[42%]` bám đúng ổ vai), kèm chống cache ảnh (`?v=2.2.2`).
- Bổ sung độ trễ pha tự nhiên (*follow-through*) cho áo choàng (`+120ms`) và đầu (`+60ms`), nhịp chớp mắt ngẫu nhiên (`2.5–6.0s`, có chớp đúp `15%`).
- Tách Aura Combo (`>= 3`) và Khiên phép thành 2 lớp kẹp Trước–Sau (`fx-back` `z-[5]` dưới chân/sau lưng + `fx-front` `z-[60]` phía trước).
- Nâng cấp quỹ đạo cầu vồng Parabolic kèm xoay tiếp tuyến cho `spell-bonus`, giữ bay thẳng Linear cho `spell-topic`.
- Giữ nguyên cơ chế tự cập nhật PWA (`skipWaiting`, `clientsClaim`, `cleanupOutdatedCaches`), tự reload khi có bản mới và nút **Chơi lại** trên Bản đồ (`wordquest_kids_save_v2`).

## Chạy thử trên máy cá nhân (Local Server)

> Không mở trực tiếp file `index.html` bằng `file://` vì trình duyệt sẽ chặn ES Modules và tải ảnh.

```bash
npm install
npm run dev
```

### Build & Preview mô phỏng đường dẫn GitHub Pages (`VITE_BASE_PATH`)

- **Trên PowerShell (Windows):**
```powershell
$env:VITE_BASE_PATH="/WORDQUESTKIDS/"
npm run build
npm run preview
```

- **Trên Git Bash (Windows — bắt buộc thêm `MSYS_NO_PATHCONV=1`):**
```bash
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/WORDQUESTKIDS/ npm run build
MSYS_NO_PATHCONV=1 VITE_BASE_PATH=/WORDQUESTKIDS/ npm run preview
```

## Triển khai lên GitHub Pages (Thứ tự bắt buộc)

1. Giải nén gói `.zip` và đẩy toàn bộ mã nguồn (kèm thư mục `public/assets/` và `.github/workflows/deploy.yml`) lên nhánh `main` của repo GitHub.
2. Vào **Settings -> Pages -> Build and deployment -> Source**, chọn **`GitHub Actions`** **TRƯỚC** khi workflow chạy. *(Nếu đã lỡ gặp lỗi 404 do để `Deploy from a branch`, đổi sang `GitHub Actions` rồi vào tab **Actions** bấm **Re-run all jobs**.)*

## Smoke Test sau khi Deploy (6 điểm)

1. Mở link web thật bằng cửa sổ ẩn danh.
2. Nếu mở trên trình duyệt từng chơi bản cũ, tải lại trang (`F5` / `Ctrl+R`) 1 lần sau khi Service Worker cập nhật xong để hiển thị bản v2.2.
3. Kiểm tra Console có `0` lỗi đỏ.
4. Kiểm tra tab Network toàn bộ 27 ảnh trong `public/assets/` trả về `200`.
5. Chơi thử 1 ải đến `Combo >= 3` để kiểm tra khớp vai tay cầm bút, nhịp chớp mắt, Aura 2 lớp và đòn `spell-bonus`.
6. Kiểm tra hiển thị trên màn hình điện thoại (`375px`) và thử nút **Chơi lại** trên Bản đồ.
