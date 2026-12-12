# TikTok Manager · @mit.anh8

App 1 file (`index.html`) quản lý lịch đăng TikTok kênh Toán THPT. Dữ liệu lưu trên trình duyệt, đồng bộ Google Sheet qua Apps Script (tùy chọn).

## Tính năng
- **Hôm nay**: thống kê, bài quá hạn chưa đăng, bài hôm nay (copy từng phần hoặc copy toàn bộ cho TikTok), 7 ngày tới.
- **Lịch tuần**: xem theo tuần, đếm số bài theo trụ nội dung, bấm "+ Thêm" để tạo bài cho đúng ngày.
- **Tất cả**: tìm kiếm, lọc theo trụ / trạng thái.
- **Nhập AI**: tạo prompt sẵn → dán vào ChatGPT/Claude → dán JSON trả về. Nhận cả JSON bọc trong ```` ```json ````; trùng `id` thì cập nhật.
- **Thống kê**: nhập view / like / comment / share / save sau khi đăng (gõ được `12.5K`); xem view trung bình và tỉ lệ tương tác theo trụ nội dung, theo giờ đăng, top 5 bài; nhắc bài chưa nhập số liệu; tải CSV mở bằng Excel.
- Nhân bản bài (+7 ngày), xóa có xác nhận, sao lưu/khôi phục file JSON, đẩy toàn bộ dữ liệu lên Sheet.

## Kết nối Google Sheet
1. Mở Google Sheet → Extensions → Apps Script → dán nội dung `apps-script.js`.
2. Chạy hàm `getSheet` 1 lần để cấp quyền (tự tạo tab `Posts`).
3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
4. Copy URL `/exec` → trong app bấm nút "Chưa kết nối" → dán → Kết nối.

Khi sửa `apps-script.js` (bản có số liệu thêm 6 cột: tiktokUrl, views, likes, comments, shares, saves — Sheet cũ tự bổ sung tiêu đề): Deploy → Manage deployments → Edit → New version (URL giữ nguyên).

## Chạy
Mở trực tiếp `index.html`, hoặc bật GitHub Pages (Settings → Pages → branch `main`).
