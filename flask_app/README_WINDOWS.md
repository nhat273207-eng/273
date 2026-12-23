# Hướng dẫn chạy "Nhịp Khỏe" (Flask + MySQL) từng bước trên Windows

## 0. Cấu trúc thư mục dự án

```text
nhip_khoe/
├── app.py                  # Code Flask chính (đăng nhập, sức khỏe, nhật ký tập, tổng quan)
├── db.py                   # Hàm kết nối MySQL đọc cấu hình từ .env
├── schema.sql              # File tạo database và 3 bảng MySQL
├── requirements.txt        # Danh sách thư viện Python cần cài
├── .env.example            # Mẫu cấu hình (copy thành .env)
├── static/
│   └── style.css           # CSS tách riêng từ giao diện gốc
└── templates/
    ├── base.html           # Khung chung (header, nav, flash message)
    ├── index.html          # Trang Tổng quan + biểu đồ 7 ngày
    ├── login.html          # Trang Đăng nhập riêng
    ├── register.html       # Trang Đăng ký riêng
    ├── health.html         # Trang Chỉ số sức khỏe + BMI
    ├── health_edit.html    # Trang Sửa chỉ số sức khỏe
    ├── workouts.html       # Trang Nhật ký tập + lọc ngày/môn
    └── workout_edit.html   # Trang Sửa buổi tập
```

---

## 1. Chuẩn bị phần mềm (chỉ làm 1 lần)

1. Cài **Python 3.10 trở lên** (khi cài nhớ tick **Add Python to PATH**).
2. Cài **XAMPP** (có sẵn MySQL + phpMyAdmin) hoặc **MySQL Community Server + MySQL Workbench**.

---

## 2. Tạo cơ sở dữ liệu MySQL (`schema.sql`)

1. Mở **XAMPP Control Panel** -> bấm **Start** ở dòng **Apache** và **MySQL**.
2. Mở trình duyệt vào `http://localhost/phpmyadmin`.
3. Chọn tab **SQL** -> mở file `schema.sql`, copy toàn bộ nội dung dán vào -> bấm **Go**.
4. Kiểm tra cột bên trái thấy database `nhip_khoe` với 3 bảng: `users`, `health_metrics`, `workouts`.

---

## 3. Tạo môi trường ảo và cài thư viện (PowerShell / CMD)

Mở **Command Prompt (CMD)** hoặc **PowerShell** tại thư mục `nhip_khoe`:

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

> Nếu PowerShell báo lỗi chính sách chạy script (`ExecutionPolicy`), hãy dùng **CMD** hoặc chạy:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

---

## 4. Tạo file cấu hình `.env`

Copy file `.env.example` thành `.env`:

```powershell
copy .env.example .env
```

Tạo một `SECRET_KEY` ngẫu nhiên:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

Mở file `.env` bằng Notepad / VS Code và dán giá trị:

```env
SECRET_KEY=<chuỗi-vừa-tạo>
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=nhip_khoe
```

*(Nếu MySQL của bạn có đặt mật khẩu cho `root`, điền vào `DB_PASSWORD=`.)*

---

## 5. Chạy thử ứng dụng

```powershell
python app.py
```

Mở trình duyệt vào: **http://127.0.0.1:5000**

---

## 6. Kịch bản kiểm tra từng bước cho bài thi

1. **Bước 1 — CSDL:** Vào phpMyAdmin kiểm tra 3 bảng `users`, `health_metrics`, `workouts` có khóa ngoại `user_id` nối về `users(id)`.
2. **Bước 2 — Đăng ký / Đăng nhập / Đăng xuất:**
   - Truy cập `/register`, tạo tài khoản A -> kiểm tra trong bảng `users` thấy cột `password_hash` đã được mã hóa (không phải mật khẩu thô).
   - Đăng nhập bằng tài khoản A -> vào được trang Tổng quan.
   - Thử đăng xuất rồi truy cập `/health` -> tự chuyển về `/login`.
3. **Bước 3 — Chỉ số sức khỏe & BMI:**
   - Vào **Sức khỏe**, thêm 1 bản ghi (`62 kg`, `170 cm`, `72`, `7`) -> kiểm tra bảng hiện BMI `21,5 (Bình thường)`.
   - Thử bấm **Sửa**, đổi cân nặng thành `75` -> BMI tự đổi thành `26,0 (Thừa cân)`.
   - Thử bấm **Xóa** -> bản ghi biến mất.
4. **Bước 4 — Nhật ký tập & Lọc:**
   - Vào **Nhật ký tập**, thêm 2 buổi tập khác môn/ngày (ví dụ `Chạy bộ 45 phút`, `Gym 60 phút`).
   - Dùng bộ lọc chọn môn `Chạy bộ` -> chỉ hiện buổi chạy bộ. Bấm **Bỏ lọc** -> hiện lại tất cả.
   - Kiểm tra **Sửa** và **Xóa**.
5. **Bước 5 — Tổng quan & Phân quyền người dùng:**
   - Quay lại **Tổng quan**: kiểm tra cân nặng mới nhất, BMI, tổng phút, tổng calo tuần hiện tại và cột biểu đồ đúng thứ trong tuần.
   - Đăng xuất, đăng ký **tài khoản B**, đăng nhập -> kiểm tra không hề thấy dữ liệu của tài khoản A.
   - Thử sửa trực tiếp URL `/health/1/edit` (ID của tài khoản A) -> báo lỗi không có quyền và quay về `/health`.
