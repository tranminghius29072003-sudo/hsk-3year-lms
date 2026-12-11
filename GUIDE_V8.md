# 🀄 HƯỚNG DẪN CHI TIẾT TỪNG BƯỚC — MING HIUS HSK 2D/3D SMART LMS v7.0

Bản **v7.0** được thiết kế theo phong cách **"2 tính cách"** lấy cảm hứng từ ClassMate:
- **Bên ngoài:** Giao diện học tập hiện đại, dịu mắt, 6 theme, chấm 3 sao (`☆☆☆`), Trợ Lý Hán Tự nổi góc phải.
- **Bên trong:** 5 thế giới game **2D/3D toàn màn hình** tự động chạy từ đúng **1 khối JSON của NotebookLM**:
  1. **⚔️ Kiếm Khách Hán Ngữ (2D Action Canvas):** Sân thành cổ dưới trăng + hoa đào rơi, đấu Boss HSK hoặc 2P chung bàn phím (`A/S/D/F` vs `J/K/L/;`).
  2. **🐼 Vườn Trúc & Gấu Trúc 3D (Three.js):** Hòn đảo 3D xoay/zoom tự do, trồng Trúc/Trà/Mẫu Đơn/Đào Tiên/Nhân Sâm, nuôi Gấu Trúc bằng điểm học mỗi ngày.
  3. **⚡ Wayground Blitz (2.5D Game Show):** 4 thẻ bổ trợ (`2x Điểm`, `Đóng Băng`, `50/50`, `Khiên Chuỗi`), combo bốc lửa & Vòng Phục Thù.
  4. **🖐️ Võ Đường Cử Chỉ 2D (Webcam MediaPipe Hands):** Chém Hán Tự kiểu Fruit Ninja bằng ngón trỏ + Giơ 1–4 ngón chọn đáp án (tự dự phòng chế độ Chuột/Cảm ứng nếu không bật camera).
  5. **🍵 Trà Quán Luyện Nói AI:** Đóng vai hội thoại A↔B & chấm phát âm từng chữ Hán theo thời gian thực.

---

## BƯỚC 1: Mở dùng ngay bản tĩnh (Không cần cài gì)
File tĩnh duy nhất đã được xuất sẵn tại:
- `I:\My Drive\Chinese\MING_HIUS_HSK_Clean_LMS_v6_FINAL\index.html`
- Bản v6 gốc của bạn đã được tự động sao lưu an toàn tại `index.v6.backup.html`.

👉 Bạn chỉ cần **nháy đúp vào `index.html`** (mở bằng Chrome hoặc Edge) là dùng được đầy đủ cả 3D Three.js, 2D Canvas, luyện nói và đồng bộ Google Sheet!

---

## BƯỚC 2: Quy trình Tự Động Hóa từ NotebookLM JSON mỗi ngày (30 giây)
1. Mở tab **📅 Lộ Trình** (hoặc **Trang Chủ**) → bấm nút **🤖 Prompt** cạnh ngày muốn học (ví dụ `DAY-0002`).
2. Bấm **📋 Copy Prompt** rồi dán vào **NotebookLM** (nơi bạn đã tải giáo trình Hán Ngữ / HSK).
3. Copy nguyên câu trả lời của NotebookLM (kể cả có chữ thừa hay khung ```` ```json ````).
4. Quay lại tab **🤖 Bộ Não JSON** → dán vào ô bên phải → bấm **🚀 Dựng Bài Giảng & 5 Thế Giới Game Ngay**.
5. Hệ thống tự động tạo:
   - Bài giảng lý thuyết, Truyện chêm bấm nghe từng chữ, Bảng tập viết Ô Mễ, Nghe chép mù, Kiểm tra chốt ngày.
   - Tự động sinh bộ câu hỏi & mục tiêu cho **cả 5 thế giới game 2D/3D** + tặng ngay **+40 XP, +2🌱 Hạt giống, +3💧 Nước** cho Vườn Trúc 3D!

---

## BƯỚC 3: Kết nối Google Sheet 1.095 Ngày & Zalo Bot (Giữ nguyên `Code.gs`)
1. Mở Google Sheet `Lo_Trinh_Tu_Hoc_HSK1_Den_HSK5_3_Nam` → **Tiện ích mở rộng → Apps Script**.
2. Dán file `apps_script/Code.gs` → **Triển khai (Deploy) → Ứng dụng web (Web App)** → Quyền truy cập: *Bất kỳ ai* → Copy link kết thúc bằng `/exec`.
3. Trên Web App v7.0, bấm **⚙️ Tùy chọn → Kết nối Google Sheet & Backup** → dán link `/exec` → bấm **💾 Lưu & Đồng bộ**.
4. Nếu chuyển giữa máy tính / Google Drive / GitHub Pages, dùng nút **⬇️ Xuất Backup (.json)** và **⬆️ Khôi phục Backup** để mang theo cả Vườn Trúc 3D + Gấu Trúc + XP!

---

## BƯỚC 4: Đưa lên GitHub Pages (`tranminghius29072003-sudo.github.io/hsk-3year-lms/`)
Có 2 cách cực dễ:
- **Cách nhanh nhất (10 giây):** Vào repo `hsk-3year-lms` trên GitHub → chọn **Add file → Upload files** → kéo thả file `I:\My Drive\Chinese\MING_HIUS_HSK_Clean_LMS_v6_FINAL\index.html` lên ghi đè `index.html` cũ → **Commit changes**. Sau 1 phút web GitHub Pages sẽ cập nhật thành bản v7.0!
- **Cách chuyên nghiệp (Auto-deploy bằng GitHub Actions):** Đẩy nguyên thư mục `c:\Users\ADMI\Projects\video\Git\hsk-3year-lms-v7` lên GitHub; file `.github/workflows/deploy.yml` đã cài sẵn sẽ tự động build và deploy lên GitHub Pages mỗi lần bạn `git push`.

---

## BƯỚC 5: Chỉnh sửa & Build lại từ mã nguồn (Dành cho bạn khi muốn nâng cấp thêm)
Mã nguồn React + TypeScript + Tailwind + Three.js nằm gọn tại:
`c:\Users\ADMI\Projects\video\Git\hsk-3year-lms-v7`

Mở terminal trong thư mục đó và chạy:
```powershell
# 1. Chạy thử trực tiếp với Hot Reload (mở http://localhost:5173)
npm.cmd run dev

# 2. Chạy kiểm thử tự động bộ phân tích JSON
npm.cmd run test

# 3. Build ra 1 file tĩnh dist/index.html và tự copy sang Google Drive
npm.cmd run build
npm.cmd run export:drive
```
