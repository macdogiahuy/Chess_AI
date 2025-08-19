# Hướng dẫn sử dụng Chess App

## Mục lục

1. [Cài đặt và chạy dự án](#cài-đặt-và-chạy-dự-án)
2. [Đăng ký và đăng nhập](#đăng-ký-và-đăng-nhập)
3. [Chơi cờ vua](#chơi-cờ-vua)
4. [Chơi với AI](#chơi-với-ai)
5. [Phân tích trận đấu](#phân-tích-trận-đấu)
6. [Cài đặt](#cài-đặt)
7. [Các tính năng khác](#các-tính-năng-khác)

## Cài đặt và chạy dự án

### Yêu cầu hệ thống

- Node.js 16.0 trở lên
- npm hoặc yarn
- Trình duyệt hiện đại (Chrome, Firefox, Safari, Edge)

### Cài đặt

```bash
# Clone dự án
git clone <repository-url>
cd my-react-app

# Cài đặt dependencies
npm install

# Chạy dự án
npm start
```

Dự án sẽ chạy tại `http://localhost:3000`

## Đăng ký và đăng nhập

### Đăng ký tài khoản

1. Nhấn nút "Đăng ký" ở sidebar
2. Điền thông tin:
   - Email: địa chỉ email hợp lệ
   - Username: tên người dùng (3-20 ký tự)
   - Password: mật khẩu (ít nhất 8 ký tự)
3. Nhấn "Đăng ký"
4. Kiểm tra email để xác thực tài khoản

### Đăng nhập

1. Nhấn nút "Đăng nhập" ở sidebar
2. Nhập email/username và password
3. Nhấn "Đăng nhập"
4. Chọn "Ghi nhớ đăng nhập" nếu muốn

## Chơi cờ vua

### Bắt đầu ván mới

1. Chọn tab "Chơi" ở sidebar
2. Nhấn nút "Ván mới" để bắt đầu trận đấu mới

### Di chuyển quân cờ

- **Click và kéo**: Click vào quân cờ và kéo đến ô đích
- **Click đúp**: Click vào quân cờ, sau đó click vào ô đích
- **Hiển thị nước đi hợp lệ**: Các ô có thể đi sẽ được highlight

### Các nút điều khiển

- **🏳️ Đầu hàng**: Nhấn 2 lần để xác nhận đầu hàng
- **⟲ Hoàn tác**: Quay lại nước đi trước
- **⟳ Làm lại**: Làm lại nước đi đã hoàn tác
- **💡 Gợi ý**: Xem gợi ý nước đi tốt nhất
- **📊 Phân tích**: Mở chế độ phân tích trận đấu
- **⏸️ Tạm dừng**: Tạm dừng trận đấu
- **🔊 Âm thanh**: Bật/tắt âm thanh
- **🔄 Lật bàn cờ**: Lật bàn cờ 180 độ
- **⚙️ Cài đặt**: Mở menu cài đặt
- **🔗 Chia sẻ**: Chia sẻ link trận đấu
- **⬇️ Tải xuống**: Tải xuống file PGN

## Chơi với AI

### Bắt đầu chơi với AI

1. Chọn tab "Chơi với AI" ở sidebar
2. Chọn độ khó:

   - **Người mới**: Phù hợp cho người mới chơi
   - **Trung bình**: Trình độ trung bình
   - **Nâng cao**: Thách thức cho người chơi có kinh nghiệm
   - **Chuyên gia**: Trình độ cao, khó đánh bại
   - **Bậc thầy**: Trình độ bậc thầy, rất khó

3. Chọn màu cho AI (trắng hoặc đen)
4. Nhấn "Bắt đầu chơi với AI"

### Trong khi chơi

- AI sẽ tự động đi khi đến lượt
- Có thể thấy AI đang "suy nghĩ" với animation
- Có thể dừng chơi với AI bất cứ lúc nào

## Phân tích trận đấu

### Mở chế độ phân tích

1. Nhấn nút "📊 Phân tích" hoặc chọn tab "Phân tích" ở sidebar
2. Trận đấu hiện tại sẽ được phân tích

### Tính năng phân tích

- **Đánh giá vị trí**: Stockfish sẽ đánh giá lợi thế
- **Gợi ý nước đi**: Hiển thị nước đi tốt nhất
- **Độ sâu phân tích**: Điều chỉnh độ sâu (1-20)
- **Thời gian phân tích**: Điều chỉnh thời gian suy nghĩ

### Replay trận đấu

1. Nhấn nút "▶️ Phát lại" để mở chế độ replay
2. Sử dụng các nút điều khiển:

   - **⏮️ Về đầu**: Quay về vị trí ban đầu
   - **◀️ Nước trước**: Lùi một nước
   - **▶️ Phát**: Phát tự động
   - **⏸️ Tạm dừng**: Tạm dừng phát
   - **▶️ Nước tiếp**: Tiến một nước
   - **⏭️ Về cuối**: Đến nước cuối cùng
   - **⏹️ Dừng**: Dừng phát và quay về đầu

3. Điều chỉnh tốc độ phát lại:
   - **Chậm**: 2 giây/nước
   - **Bình thường**: 1 giây/nước
   - **Nhanh**: 0.5 giây/nước

## Cài đặt

### Mở cài đặt

Nhấn nút "⚙️" ở header hoặc nút "Cài đặt" ở game controls

### Giao diện

- **Theme**: Chọn giao diện (Sáng, Tối, Gỗ, Kính, Tím)
- **Board Theme**: Chọn theme bàn cờ
- **Hiển thị tọa độ**: Bật/tắt hiển thị tọa độ ô
- **Hiển thị nước đi hợp lệ**: Bật/tắt highlight nước đi hợp lệ
- **Hiển thị nước đi cuối**: Bật/tắt highlight nước đi cuối
- **Tự động phong cấp hậu**: Tự động phong cấp thành hậu

### Thời gian chơi

- **Không giới hạn**: Chơi không giới hạn thời gian
- **1 phút**: Mỗi bên có 1 phút
- **3 phút**: Mỗi bên có 3 phút
- **5 phút**: Mỗi bên có 5 phút
- **10 phút**: Mỗi bên có 10 phút
- **15 phút**: Mỗi bên có 15 phút
- **30 phút**: Mỗi bên có 30 phút

### Âm thanh

- **Bật âm thanh**: Bật/tắt tất cả âm thanh
- **Âm thanh di chuyển**: Âm thanh khi di chuyển quân cờ
- **Âm thanh báo chiếu**: Âm thanh khi báo chiếu

## Các tính năng khác

### Puzzle Mode

1. Chọn tab "Câu đố" ở sidebar
2. Giải các thế cờ được đưa ra
3. Tìm nước đi tốt nhất trong thời gian giới hạn

### Chat trong trận

- Gửi tin nhắn cho đối thủ
- Sử dụng emoji reactions
- Lịch sử chat được lưu trong trận

### Hồ sơ người dùng

- Xem thống kê trận đấu
- Lịch sử các trận đã chơi
- Xếp hạng Elo
- Thành tích và huy hiệu

### Xuất/Import

- **Xuất PGN**: Tải xuống file PGN của trận đấu
- **Import PGN**: Tải lên file PGN để xem lại
- **Chia sẻ**: Chia sẻ link trận đấu

## Phím tắt

| Phím    | Chức năng         |
| ------- | ----------------- |
| `Space` | Tạm dừng/tiếp tục |
| `←`     | Nước trước        |
| `→`     | Nước tiếp         |
| `Home`  | Về đầu            |
| `End`   | Về cuối           |
| `F`     | Lật bàn cờ        |
| `S`     | Mở cài đặt        |
| `A`     | Mở phân tích      |
| `R`     | Ván mới           |

## Xử lý sự cố

### Lỗi thường gặp

1. **Không thể di chuyển quân cờ**

   - Kiểm tra xem có phải lượt của bạn không
   - Kiểm tra nước đi có hợp lệ không

2. **AI không phản hồi**

   - Kiểm tra kết nối internet
   - Thử refresh trang

3. **Âm thanh không hoạt động**

   - Kiểm tra cài đặt âm thanh
   - Kiểm tra âm lượng trình duyệt

4. **Không thể đăng nhập**
   - Kiểm tra email và password
   - Thử quên mật khẩu

### Liên hệ hỗ trợ

Nếu gặp vấn đề khác, vui lòng:

- Kiểm tra FAQ
- Gửi email hỗ trợ
- Báo cáo bug qua GitHub

## Cập nhật

Để cập nhật lên phiên bản mới nhất:

```bash
git pull origin main
npm install
npm start
```

---

**Lưu ý**: Hướng dẫn này có thể được cập nhật theo các phiên bản mới của ứng dụng.
