-- =============================================================
-- BƯỚC 1: THIẾT KẾ CƠ SỞ DỮ LIỆU CHO ỨNG DỤNG "NHỊP KHỎE"
-- Hệ quản trị CSDL: MySQL / MariaDB (XAMPP)
-- Cách chạy: mở phpMyAdmin hoặc MySQL Workbench -> chọn tab SQL
--            -> dán toàn bộ nội dung file này -> bấm Go / Execute.
-- =============================================================

-- Tạo database hỗ trợ đầy đủ tiếng Việt (utf8mb4)
CREATE DATABASE IF NOT EXISTS nhip_khoe
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nhip_khoe;

-- -------------------------------------------------------------
-- 1. Bảng users: Lưu tài khoản người dùng
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,               -- Họ và tên hiển thị
  email VARCHAR(150) NOT NULL UNIQUE,            -- Email đăng nhập (không trùng lặp)
  password_hash VARCHAR(255) NOT NULL,           -- Mật khẩu đã mã hóa bằng werkzeug.security
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- Thời gian tạo tài khoản
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 2. Bảng health_metrics: Lưu chỉ số sức khỏe theo ngày
--    Mỗi dòng thuộc về 1 người dùng (user_id -> users.id)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS health_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,                          -- Chủ sở hữu bản ghi
  recorded_date DATE NOT NULL,                   -- Ngày đo chỉ số
  weight_kg DECIMAL(5,2) NOT NULL,               -- Cân nặng (kg), ví dụ: 62.50
  height_cm DECIMAL(5,2) NOT NULL,               -- Chiều cao (cm), ví dụ: 170.00
  heart_rate INT NULL,                           -- Nhịp tim (lần/phút), có thể để trống
  sleep_hours DECIMAL(4,2) NULL,                 -- Giờ ngủ (giờ), ví dụ: 7.50
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_health_user_date (user_id, recorded_date),
  CONSTRAINT fk_health_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 3. Bảng workouts: Lưu nhật ký các buổi tập thể thao
--    Mỗi dòng thuộc về 1 người dùng (user_id -> users.id)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workouts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,                          -- Chủ sở hữu bản ghi
  workout_date DATE NOT NULL,                    -- Ngày tập luyện
  sport VARCHAR(50) NOT NULL,                    -- Môn tập (Chạy bộ, Đạp xe, Bơi, Gym, Yoga)
  duration_min INT NOT NULL,                     -- Thời gian tập (phút)
  calories INT NOT NULL DEFAULT 0,               -- Calo tiêu hao (kcal)
  notes VARCHAR(255) NULL,                       -- Ghi chú ngắn (ví dụ: 5 km)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_workouts_user_date (user_id, workout_date),
  INDEX idx_workouts_user_sport (user_id, sport),
  CONSTRAINT fk_workouts_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
