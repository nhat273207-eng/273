"""
db.py - Quản lý kết nối MySQL bằng mysql-connector-python.
Đọc thông tin đăng nhập từ file .env để không ghi cứng mật khẩu trong code.
"""

import os
import mysql.connector
from dotenv import load_dotenv

# Đọc các biến môi trường trong file .env (nếu có)
load_dotenv()


def get_db_connection():
    """Tạo và trả về 1 kết nối MySQL mới."""
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "nhip_khoe"),
        charset="utf8mb4",
        collation="utf8mb4_unicode_ci",
    )
