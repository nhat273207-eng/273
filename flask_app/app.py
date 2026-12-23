"""
app.py - Ứng dụng web "Nhịp Khỏe": theo dõi sức khỏe và nhật ký luyện tập.
Công nghệ: Python, Flask, Jinja2, MySQL (mysql-connector-python), Flask-WTF (CSRF).
"""

import os
import re
import secrets
from datetime import date, datetime, timedelta
from functools import wraps

import mysql.connector
from dotenv import load_dotenv
from flask import Flask, flash, redirect, render_template, request, session, url_for
from flask_wtf.csrf import CSRFError, CSRFProtect
from werkzeug.security import check_password_hash, generate_password_hash

from db import get_db_connection

# Đọc biến môi trường từ file .env
load_dotenv()

app = Flask(__name__)

# Khóa bí mật dùng để ký cookie session và CSRF token.
# Nếu chưa cấu hình SECRET_KEY trong .env thì sinh ngẫu nhiên trong bộ nhớ.
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY") or secrets.token_hex(32)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
# Khi đưa lên web thật có HTTPS, hãy bỏ comment dòng dưới:
# app.config["SESSION_COOKIE_SECURE"] = True

# Bật bảo vệ chống tấn công CSRF cho toàn bộ form POST
csrf = CSRFProtect(app)

# Danh sách môn tập hợp lệ (khớp với thẻ <select> trong giao diện)
ALLOWED_SPORTS = ["Chạy bộ", "Đạp xe", "Bơi", "Gym", "Yoga"]

# Biểu thức chính quy kiểm tra định dạng email cơ bản
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


# =============================================================
# CÁC HÀM HỖ TRỢ DÙNG CHUNG
# =============================================================

def login_required(view_func):
    """Decorator bắt buộc người dùng phải đăng nhập mới truy cập được trang."""
    @wraps(view_func)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            flash("Vui lòng đăng nhập để sử dụng chức năng này.", "error")
            return redirect(url_for("login"))
        return view_func(*args, **kwargs)
    return wrapped


def calc_bmi(weight_kg, height_cm):
    """
    Tính chỉ số BMI và phân loại theo chuẩn phổ biến.
    Công thức: BMI = cân nặng (kg) / (chiều cao (m)) ^ 2
    """
    height_m = float(height_cm) / 100.0
    if height_m <= 0:
        return 0.0, "Không xác định"
    bmi = round(float(weight_kg) / (height_m * height_m), 1)
    if bmi < 18.5:
        label = "Gầy"
    elif bmi < 25:
        label = "Bình thường"
    elif bmi < 30:
        label = "Thừa cân"
    else:
        label = "Béo phì"
    return bmi, label


def parse_date(value):
    """Kiểm tra chuỗi ngày định dạng YYYY-MM-DD."""
    if not value:
        return None
    try:
        return datetime.strptime(value.strip(), "%Y-%m-%d").date()
    except ValueError:
        return None


def parse_float(value, min_val, max_val, required=True):
    """Chuyển đổi và kiểm tra số thực nằm trong khoảng [min_val, max_val]."""
    raw = (value or "").strip()
    if raw == "":
        return (None, not required)
    try:
        num = float(raw)
    except ValueError:
        return (None, False)
    if num < min_val or num > max_val:
        return (None, False)
    return (num, True)


def parse_int(value, min_val, max_val, required=True):
    """Chuyển đổi và kiểm tra số nguyên nằm trong khoảng [min_val, max_val]."""
    raw = (value or "").strip()
    if raw == "":
        return (None, not required)
    try:
        num = int(raw)
    except ValueError:
        return (None, False)
    if num < min_val or num > max_val:
        return (None, False)
    return (num, True)


def validate_health_form(form):
    """Kiểm tra dữ liệu form thêm/sửa chỉ số sức khỏe. Trả về (data, errors)."""
    errors = []

    recorded_date = parse_date(form.get("ngay"))
    if not recorded_date:
        errors.append("Ngày đo không hợp lệ (định dạng YYYY-MM-DD).")

    weight_kg, ok = parse_float(form.get("can"), 20, 300, required=True)
    if not ok:
        errors.append("Cân nặng phải nằm trong khoảng 20 - 300 kg.")

    height_cm, ok = parse_float(form.get("cao"), 100, 250, required=True)
    if not ok:
        errors.append("Chiều cao phải nằm trong khoảng 100 - 250 cm.")

    heart_rate, ok = parse_int(form.get("tim"), 30, 220, required=False)
    if not ok:
        errors.append("Nhịp tim phải nằm trong khoảng 30 - 220 lần/phút.")

    sleep_hours, ok = parse_float(form.get("ngu"), 0, 24, required=False)
    if not ok:
        errors.append("Giờ ngủ phải nằm trong khoảng 0 - 24 giờ.")

    data = {
        "recorded_date": recorded_date,
        "weight_kg": weight_kg,
        "height_cm": height_cm,
        "heart_rate": heart_rate,
        "sleep_hours": sleep_hours,
    }
    return data, errors


def validate_workout_form(form):
    """Kiểm tra dữ liệu form thêm/sửa buổi tập. Trả về (data, errors)."""
    errors = []

    workout_date = parse_date(form.get("ngay"))
    if not workout_date:
        errors.append("Ngày tập không hợp lệ (định dạng YYYY-MM-DD).")

    sport = (form.get("mon") or "").strip()
    if sport not in ALLOWED_SPORTS:
        errors.append("Môn tập không hợp lệ.")

    duration_min, ok = parse_int(form.get("phut"), 1, 1440, required=True)
    if not ok:
        errors.append("Thời gian tập phải từ 1 đến 1440 phút.")

    calories, ok = parse_int(form.get("calo"), 0, 20000, required=False)
    if not ok:
        errors.append("Calo phải từ 0 đến 20000.")
    elif calories is None:
        calories = 0

    notes = (form.get("ghichu") or "").strip()
    if len(notes) > 255:
        errors.append("Ghi chú tối đa 255 ký tự.")

    data = {
        "workout_date": workout_date,
        "sport": sport,
        "duration_min": duration_min,
        "calories": calories,
        "notes": notes or None,
    }
    return data, errors


@app.errorhandler(CSRFError)
def handle_csrf_error(error):
    """Thông báo thân thiện khi thiếu hoặc hết hạn CSRF token."""
    flash("Phiên biểu mẫu không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.", "error")
    return redirect(url_for("index"))


# Bộ lọc Jinja2 định dạng số theo kiểu Việt Nam: 21.5 -> 21,5 ; 1240 -> 1.240
@app.template_filter("vn_decimal")
def vn_decimal_filter(value):
    if value is None:
        return "—"
    return f"{float(value):.1f}".replace(".", ",")


@app.template_filter("vn_int")
def vn_int_filter(value):
    if value is None:
        return "0"
    return f"{int(value):,}".replace(",", ".")


@app.context_processor
def inject_globals():
    """Tự động truyền ngày hôm nay và thông tin user sang mọi template."""
    return {
        "today_str": date.today().isoformat(),
        "allowed_sports": ALLOWED_SPORTS,
        "current_user_name": session.get("user_name"),
    }


# =============================================================
# BƯỚC 2: ĐĂNG KÝ, ĐĂNG NHẬP, ĐĂNG XUẤT
# =============================================================

@app.route("/register", methods=["GET", "POST"])
def register():
    if "user_id" in session:
        return redirect(url_for("index"))

    if request.method == "POST":
        full_name = (request.form.get("hoten") or "").strip()
        email = (request.form.get("email") or "").strip().lower()
        password = request.form.get("password") or ""

        # Kiểm tra dữ liệu đầu vào
        if not full_name or len(full_name) > 100:
            flash("Vui lòng nhập họ tên hợp lệ (tối đa 100 ký tự).", "error")
            return render_template("register.html", active_tab="register", hoten=full_name, email=email)

        if not EMAIL_RE.match(email) or len(email) > 150:
            flash("Địa chỉ email không hợp lệ.", "error")
            return render_template("register.html", active_tab="register", hoten=full_name, email=email)

        if len(password) < 6:
            flash("Mật khẩu phải có ít nhất 6 ký tự.", "error")
            return render_template("register.html", active_tab="register", hoten=full_name, email=email)

        # Mã hóa mật khẩu trước khi lưu vào MySQL (KHÔNG bao giờ lưu mật khẩu thô)
        password_hash = generate_password_hash(password)

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (full_name, email, password_hash) VALUES (%s, %s, %s)",
                (full_name, email, password_hash),
            )
            conn.commit()
            flash("Đăng ký thành công! Bạn có thể đăng nhập ngay.", "success")
            return redirect(url_for("login"))
        except mysql.connector.IntegrityError:
            flash("Email này đã được sử dụng. Vui lòng chọn email khác.", "error")
            return render_template("register.html", active_tab="register", hoten=full_name, email=email)
        except mysql.connector.Error:
            flash("Không thể kết nối cơ sở dữ liệu. Hãy kiểm tra MySQL và file .env.", "error")
            return render_template("register.html", active_tab="register", hoten=full_name, email=email)
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

    return render_template("register.html", active_tab="register")


@app.route("/login", methods=["GET", "POST"])
def login():
    if "user_id" in session:
        return redirect(url_for("index"))

    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        password = request.form.get("password") or ""

        if not email or not password:
            flash("Vui lòng nhập đầy đủ email và mật khẩu.", "error")
            return render_template("login.html", active_tab="login", email=email)

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                "SELECT id, full_name, email, password_hash FROM users WHERE email = %s",
                (email,),
            )
            user = cursor.fetchone()
        except mysql.connector.Error:
            flash("Không thể kết nối cơ sở dữ liệu. Hãy kiểm tra MySQL và file .env.", "error")
            return render_template("login.html", active_tab="login", email=email)
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

        # So sánh mật khẩu nhập vào với chuỗi băm trong CSDL
        if not user or not check_password_hash(user["password_hash"], password):
            flash("Email hoặc mật khẩu không đúng.", "error")
            return render_template("login.html", active_tab="login", email=email)

        # Xóa session cũ và lưu thông tin đăng nhập mới
        session.clear()
        session["user_id"] = user["id"]
        session["user_name"] = user["full_name"]
        flash(f"Xin chào {user['full_name']}!", "success")
        return redirect(url_for("index"))

    return render_template("login.html", active_tab="login")


@app.route("/logout", methods=["POST"])
@login_required
def logout():
    """Đăng xuất bằng phương thức POST để được bảo vệ CSRF."""
    session.clear()
    flash("Bạn đã đăng xuất thành công.", "success")
    return redirect(url_for("login"))


# =============================================================
# BƯỚC 5: TỔNG QUAN (SỐ LIỆU MỚI NHẤT + TỔNG TUẦN + BIỂU ĐỒ 7 NGÀY)
# =============================================================

@app.route("/")
@login_required
def index():
    user_id = session["user_id"]

    # Xác định khoảng 7 ngày trong tuần hiện tại: từ Thứ 2 đến Chủ Nhật
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    sunday = monday + timedelta(days=6)
    day_labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]

    latest_health = None
    bmi_value = None
    bmi_label = "Chưa có dữ liệu"
    week_minutes = 0
    week_calories = 0
    week_chart = []

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # 1. Lấy chỉ số sức khỏe mới nhất của người dùng hiện tại
        cursor.execute(
            """
            SELECT recorded_date, weight_kg, height_cm, heart_rate, sleep_hours
            FROM health_metrics
            WHERE user_id = %s
            ORDER BY recorded_date DESC, id DESC
            LIMIT 1
            """,
            (user_id,),
        )
        latest_health = cursor.fetchone()
        if latest_health:
            bmi_value, bmi_label = calc_bmi(
                latest_health["weight_kg"], latest_health["height_cm"]
            )

        # 2. Lấy tổng số phút tập và calo trong tuần hiện tại (T2 -> CN)
        cursor.execute(
            """
            SELECT COALESCE(SUM(duration_min), 0) AS total_min,
                   COALESCE(SUM(calories), 0) AS total_cal
            FROM workouts
            WHERE user_id = %s AND workout_date BETWEEN %s AND %s
            """,
            (user_id, monday, sunday),
        )
        totals = cursor.fetchone()
        week_minutes = int(totals["total_min"])
        week_calories = int(totals["total_cal"])

        # 3. Lấy tổng phút tập theo từng ngày để vẽ biểu đồ cột 7 ngày
        cursor.execute(
            """
            SELECT workout_date, SUM(duration_min) AS day_min
            FROM workouts
            WHERE user_id = %s AND workout_date BETWEEN %s AND %s
            GROUP BY workout_date
            """,
            (user_id, monday, sunday),
        )
        minutes_by_date = {
            row["workout_date"]: int(row["day_min"]) for row in cursor.fetchall()
        }
    except mysql.connector.Error:
        flash("Lỗi khi tải dữ liệu tổng quan từ MySQL.", "error")
        minutes_by_date = {}
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    # Tính chiều cao phần trăm cho mỗi cột (tối đa 100%)
    max_minutes = max(minutes_by_date.values(), default=0)
    for idx in range(7):
        d = monday + timedelta(days=idx)
        mins = minutes_by_date.get(d, 0)
        pct = round((mins / max_minutes) * 100) if max_minutes > 0 else 0
        week_chart.append({
            "label": day_labels[idx],
            "date_str": d.strftime("%d/%m"),
            "minutes": mins,
            "pct": pct,
            "is_today": d == today,
        })

    return render_template(
        "index.html",
        active_tab="home",
        latest_health=latest_health,
        bmi_value=bmi_value,
        bmi_label=bmi_label,
        week_minutes=week_minutes,
        week_calories=week_calories,
        week_chart=week_chart,
        week_range=f"{monday.strftime('%d/%m')} - {sunday.strftime('%d/%m/%Y')}",
    )


# =============================================================
# BƯỚC 3: QUẢN LÝ CHỈ SỐ SỨC KHỎE (THÊM, XEM, SỬA, XÓA + BMI)
# =============================================================

@app.route("/health", methods=["GET", "POST"])
@login_required
def health():
    user_id = session["user_id"]

    # Xử lý thêm mới chỉ số
    if request.method == "POST":
        data, errors = validate_health_form(request.form)
        if errors:
            for err in errors:
                flash(err, "error")
            return redirect(url_for("health"))

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO health_metrics
                    (user_id, recorded_date, weight_kg, height_cm, heart_rate, sleep_hours)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    user_id,
                    data["recorded_date"],
                    data["weight_kg"],
                    data["height_cm"],
                    data["heart_rate"],
                    data["sleep_hours"],
                ),
            )
            conn.commit()
            flash("Đã lưu chỉ số sức khỏe thành công.", "success")
        except mysql.connector.Error:
            flash("Không thể lưu chỉ số sức khỏe. Vui lòng thử lại.", "error")
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
        return redirect(url_for("health"))

    # Lấy lịch sử chỉ số của riêng người dùng hiện tại
    rows = []
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT id, recorded_date, weight_kg, height_cm, heart_rate, sleep_hours
            FROM health_metrics
            WHERE user_id = %s
            ORDER BY recorded_date DESC, id DESC
            """,
            (user_id,),
        )
        for row in cursor.fetchall():
            bmi, bmi_label = calc_bmi(row["weight_kg"], row["height_cm"])
            row["bmi"] = bmi
            row["bmi_label"] = bmi_label
            rows.append(row)
    except mysql.connector.Error:
        flash("Lỗi khi tải lịch sử chỉ số sức khỏe.", "error")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("health.html", active_tab="health", rows=rows)


@app.route("/health/<int:record_id>/edit", methods=["GET", "POST"])
@login_required
def health_edit(record_id):
    user_id = session["user_id"]

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Kiểm tra bản ghi có tồn tại và thuộc về đúng người dùng không
        cursor.execute(
            """
            SELECT id, recorded_date, weight_kg, height_cm, heart_rate, sleep_hours
            FROM health_metrics
            WHERE id = %s AND user_id = %s
            """,
            (record_id, user_id),
        )
        record = cursor.fetchone()
        if not record:
            flash("Không tìm thấy bản ghi hoặc bạn không có quyền sửa.", "error")
            return redirect(url_for("health"))

        if request.method == "POST":
            data, errors = validate_health_form(request.form)
            if errors:
                for err in errors:
                    flash(err, "error")
                return render_template("health_edit.html", active_tab="health", record=record)

            cursor.execute(
                """
                UPDATE health_metrics
                SET recorded_date = %s,
                    weight_kg = %s,
                    height_cm = %s,
                    heart_rate = %s,
                    sleep_hours = %s
                WHERE id = %s AND user_id = %s
                """,
                (
                    data["recorded_date"],
                    data["weight_kg"],
                    data["height_cm"],
                    data["heart_rate"],
                    data["sleep_hours"],
                    record_id,
                    user_id,
                ),
            )
            conn.commit()
            flash("Đã cập nhật chỉ số sức khỏe.", "success")
            return redirect(url_for("health"))

        return render_template("health_edit.html", active_tab="health", record=record)
    except mysql.connector.Error:
        flash("Lỗi cơ sở dữ liệu khi cập nhật chỉ số.", "error")
        return redirect(url_for("health"))
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@app.route("/health/<int:record_id>/delete", methods=["POST"])
@login_required
def health_delete(record_id):
    user_id = session["user_id"]
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        # Điều kiện AND user_id = %s đảm bảo người dùng chỉ xóa được dữ liệu của mình
        cursor.execute(
            "DELETE FROM health_metrics WHERE id = %s AND user_id = %s",
            (record_id, user_id),
        )
        conn.commit()
        if cursor.rowcount > 0:
            flash("Đã xóa bản ghi chỉ số sức khỏe.", "success")
        else:
            flash("Không tìm thấy bản ghi để xóa.", "error")
    except mysql.connector.Error:
        flash("Lỗi khi xóa chỉ số sức khỏe.", "error")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
    return redirect(url_for("health"))


# =============================================================
# BƯỚC 4: NHẬT KÝ TẬP LUYỆN (THÊM, XEM, SỬA, XÓA, LỌC)
# =============================================================

@app.route("/workouts", methods=["GET", "POST"])
@login_required
def workouts():
    user_id = session["user_id"]

    # Xử lý thêm mới buổi tập
    if request.method == "POST":
        data, errors = validate_workout_form(request.form)
        if errors:
            for err in errors:
                flash(err, "error")
            return redirect(url_for("workouts"))

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO workouts
                    (user_id, workout_date, sport, duration_min, calories, notes)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (
                    user_id,
                    data["workout_date"],
                    data["sport"],
                    data["duration_min"],
                    data["calories"],
                    data["notes"],
                ),
            )
            conn.commit()
            flash("Đã lưu buổi tập thành công.", "success")
        except mysql.connector.Error:
            flash("Không thể lưu buổi tập. Vui lòng thử lại.", "error")
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()
        return redirect(url_for("workouts"))

    # Lấy tham số lọc từ URL (?ngay=...&mon=...)
    filter_date_raw = (request.args.get("ngay") or "").strip()
    filter_sport = (request.args.get("mon") or "").strip()

    sql = """
        SELECT id, workout_date, sport, duration_min, calories, notes
        FROM workouts
        WHERE user_id = %s
    """
    params = [user_id]

    if filter_date_raw:
        parsed = parse_date(filter_date_raw)
        if parsed:
            sql += " AND workout_date = %s"
            params.append(parsed)
        else:
            flash("Ngày lọc không hợp lệ.", "error")
            filter_date_raw = ""

    if filter_sport:
        if filter_sport in ALLOWED_SPORTS:
            sql += " AND sport = %s"
            params.append(filter_sport)
        else:
            filter_sport = ""

    sql += " ORDER BY workout_date DESC, id DESC"

    rows = []
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(sql, tuple(params))
        rows = cursor.fetchall()
    except mysql.connector.Error:
        flash("Lỗi khi tải nhật ký luyện tập.", "error")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template(
        "workouts.html",
        active_tab="workout",
        rows=rows,
        filter_date=filter_date_raw,
        filter_sport=filter_sport,
    )


@app.route("/workouts/<int:workout_id>/edit", methods=["GET", "POST"])
@login_required
def workout_edit(workout_id):
    user_id = session["user_id"]

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Kiểm tra quyền sở hữu bản ghi
        cursor.execute(
            """
            SELECT id, workout_date, sport, duration_min, calories, notes
            FROM workouts
            WHERE id = %s AND user_id = %s
            """,
            (workout_id, user_id),
        )
        workout = cursor.fetchone()
        if not workout:
            flash("Không tìm thấy buổi tập hoặc bạn không có quyền sửa.", "error")
            return redirect(url_for("workouts"))

        if request.method == "POST":
            data, errors = validate_workout_form(request.form)
            if errors:
                for err in errors:
                    flash(err, "error")
                return render_template(
                    "workout_edit.html", active_tab="workout", workout=workout
                )

            cursor.execute(
                """
                UPDATE workouts
                SET workout_date = %s,
                    sport = %s,
                    duration_min = %s,
                    calories = %s,
                    notes = %s
                WHERE id = %s AND user_id = %s
                """,
                (
                    data["workout_date"],
                    data["sport"],
                    data["duration_min"],
                    data["calories"],
                    data["notes"],
                    workout_id,
                    user_id,
                ),
            )
            conn.commit()
            flash("Đã cập nhật buổi tập.", "success")
            return redirect(url_for("workouts"))

        return render_template(
            "workout_edit.html", active_tab="workout", workout=workout
        )
    except mysql.connector.Error:
        flash("Lỗi cơ sở dữ liệu khi cập nhật buổi tập.", "error")
        return redirect(url_for("workouts"))
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@app.route("/workouts/<int:workout_id>/delete", methods=["POST"])
@login_required
def workout_delete(workout_id):
    user_id = session["user_id"]
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM workouts WHERE id = %s AND user_id = %s",
            (workout_id, user_id),
        )
        conn.commit()
        if cursor.rowcount > 0:
            flash("Đã xóa buổi tập.", "success")
        else:
            flash("Không tìm thấy buổi tập để xóa.", "error")
    except mysql.connector.Error:
        flash("Lỗi khi xóa buổi tập.", "error")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
    return redirect(url_for("workouts"))


if __name__ == "__main__":
    # Chỉ bật chế độ debug khi đặt FLASK_DEBUG=1 trong file .env
    debug_mode = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(host="127.0.0.1", port=5000, debug=debug_mode)
