import schemaSql from '../../flask_app/schema.sql?raw';
import requirementsTxt from '../../flask_app/requirements.txt?raw';
import envExample from '../../flask_app/.env.example?raw';
import dbPy from '../../flask_app/db.py?raw';
import appPy from '../../flask_app/app.py?raw';
import styleCss from '../../flask_app/static/style.css?raw';
import baseHtml from '../../flask_app/templates/base.html?raw';
import indexHtml from '../../flask_app/templates/index.html?raw';
import loginHtml from '../../flask_app/templates/login.html?raw';
import registerHtml from '../../flask_app/templates/register.html?raw';
import healthHtml from '../../flask_app/templates/health.html?raw';
import healthEditHtml from '../../flask_app/templates/health_edit.html?raw';
import workoutsHtml from '../../flask_app/templates/workouts.html?raw';
import workoutEditHtml from '../../flask_app/templates/workout_edit.html?raw';
import readmeWindows from '../../flask_app/README_WINDOWS.md?raw';

export interface ProjectFile {
  path: string;
  label: string;
  language: string;
  step: number;
  summary: string;
  content: string;
}

export interface StepGuide {
  step: number;
  title: string;
  explanation: string;
  howToTest: string;
  files: string[];
}

export const FLASK_FILES: ProjectFile[] = [
  {
    path: 'schema.sql',
    label: 'schema.sql',
    language: 'sql',
    step: 1,
    summary: 'Tạo database nhip_khoe và 3 bảng users, health_metrics, workouts có khóa ngoại.',
    content: schemaSql,
  },
  {
    path: 'requirements.txt',
    label: 'requirements.txt',
    language: 'text',
    step: 1,
    summary: 'Danh sách thư viện Python: Flask, mysql-connector-python, python-dotenv, Flask-WTF.',
    content: requirementsTxt,
  },
  {
    path: '.env.example',
    label: '.env.example',
    language: 'env',
    step: 1,
    summary: 'Mẫu biến môi trường cấu hình MySQL và SECRET_KEY (đổi tên thành .env khi chạy).',
    content: envExample,
  },
  {
    path: 'db.py',
    label: 'db.py',
    language: 'python',
    step: 1,
    summary: 'Hàm get_db_connection() đọc thông tin MySQL từ file .env.',
    content: dbPy,
  },
  {
    path: 'app.py',
    label: 'app.py',
    language: 'python',
    step: 2,
    summary: 'Toàn bộ route Flask: xác thực, CSRF, CRUD sức khỏe/BMI, nhật ký tập/lọc, tổng quan 7 ngày.',
    content: appPy,
  },
  {
    path: 'static/style.css',
    label: 'static/style.css',
    language: 'css',
    step: 2,
    summary: 'CSS tách từ giao diện gốc, bổ sung định dạng thông báo lỗi/thành công và nút Sửa/Xóa.',
    content: styleCss,
  },
  {
    path: 'templates/base.html',
    label: 'templates/base.html',
    language: 'html',
    step: 2,
    summary: 'Khung trang chung: header, thanh điều hướng, nút đăng xuất POST có CSRF, flash message.',
    content: baseHtml,
  },
  {
    path: 'templates/login.html',
    label: 'templates/login.html',
    language: 'html',
    step: 2,
    summary: 'Trang đăng nhập riêng biệt, gửi form POST kèm csrf_token.',
    content: loginHtml,
  },
  {
    path: 'templates/register.html',
    label: 'templates/register.html',
    language: 'html',
    step: 2,
    summary: 'Trang đăng ký tài khoản riêng biệt, kiểm tra họ tên, email và độ dài mật khẩu.',
    content: registerHtml,
  },
  {
    path: 'templates/health.html',
    label: 'templates/health.html',
    language: 'html',
    step: 3,
    summary: 'Form thêm chỉ số và bảng lịch sử hiển thị BMI + phân loại, nút Sửa/Xóa.',
    content: healthHtml,
  },
  {
    path: 'templates/health_edit.html',
    label: 'templates/health_edit.html',
    language: 'html',
    step: 3,
    summary: 'Trang chỉnh sửa bản ghi chỉ số sức khỏe thuộc về đúng người dùng.',
    content: healthEditHtml,
  },
  {
    path: 'templates/workouts.html',
    label: 'templates/workouts.html',
    language: 'html',
    step: 4,
    summary: 'Form thêm buổi tập, bộ lọc GET theo ngày và môn tập, bảng lịch sử có Sửa/Xóa.',
    content: workoutsHtml,
  },
  {
    path: 'templates/workout_edit.html',
    label: 'templates/workout_edit.html',
    language: 'html',
    step: 4,
    summary: 'Trang chỉnh sửa buổi tập thuộc về đúng người dùng.',
    content: workoutEditHtml,
  },
  {
    path: 'templates/index.html',
    label: 'templates/index.html',
    language: 'html',
    step: 5,
    summary: 'Trang tổng quan: số liệu mới nhất, tổng phút/calo tuần này, biểu đồ cột 7 ngày.',
    content: indexHtml,
  },
  {
    path: 'README_WINDOWS.md',
    label: 'README_WINDOWS.md',
    language: 'markdown',
    step: 6,
    summary: 'Hướng dẫn cài đặt Python venv, import MySQL bằng XAMPP và chạy thử trên Windows.',
    content: readmeWindows,
  },
];

export const STEP_GUIDES: StepGuide[] = [
  {
    step: 1,
    title: 'Thiết kế bảng MySQL & cấu hình .env',
    explanation:
      'Tạo 3 bảng users, health_metrics và workouts với chuẩn utf8mb4 hỗ trợ tiếng Việt. Cột user_id làm khóa ngoại tham chiếu users(id) kèm ON DELETE CASCADE để tách riêng dữ liệu từng người dùng. File db.py đọc mật khẩu MySQL từ .env.',
    howToTest:
      'Bật MySQL trong XAMPP -> mở phpMyAdmin -> dán schema.sql vào tab SQL -> bấm Go. Kiểm tra thấy database nhip_khoe với đủ 3 bảng.',
    files: ['schema.sql', 'requirements.txt', '.env.example', 'db.py'],
  },
  {
    step: 2,
    title: 'Đăng ký, đăng nhập, đăng xuất & bảo mật',
    explanation:
      'Mật khẩu được mã hóa bằng generate_password_hash và kiểm tra bằng check_password_hash (werkzeug.security). Flask-WTF bật CSRFProtect cho toàn bộ form POST (kể cả đăng xuất). Decorator @login_required chặn người chưa đăng nhập vào các trang dữ liệu.',
    howToTest:
      'Chạy python app.py -> vào /register tạo tài khoản -> kiểm tra cột password_hash trong phpMyAdmin đã được băm -> đăng nhập -> thử đăng xuất rồi truy cập /health sẽ tự quay về /login.',
    files: ['app.py', 'static/style.css', 'templates/base.html', 'templates/login.html', 'templates/register.html'],
  },
  {
    step: 3,
    title: 'Chỉ số sức khỏe (CRUD) & tự tính BMI',
    explanation:
      'Các route /health, /health/<id>/edit và /health/<id>/delete dùng truy vấn tham số %s và luôn kèm điều kiện AND user_id = %s. Hàm calc_bmi() tính BMI theo công thức cân nặng / (chiều cao mét)² và phân loại Gầy, Bình thường, Thừa cân, Béo phì.',
    howToTest:
      'Vào mục Sức khỏe -> thêm 62 kg, 170 cm -> bảng hiện BMI 21,5 (Bình thường) -> bấm Sửa đổi cân nặng thành 75 kg xem BMI cập nhật thành 26,0 (Thừa cân) -> thử Xóa.',
    files: ['templates/health.html', 'templates/health_edit.html'],
  },
  {
    step: 4,
    title: 'Nhật ký tập luyện (CRUD) & bộ lọc',
    explanation:
      'Route /workouts hỗ trợ thêm buổi tập (POST), xem danh sách và lọc theo ngày/môn tập (GET ?ngay=...&mon=...). Môn tập được kiểm tra theo danh sách cho phép ALLOWED_SPORTS, mọi thao tác Sửa/Xóa đều kiểm tra quyền sở hữu user_id.',
    howToTest:
      'Thêm 2 buổi tập khác môn (ví dụ Chạy bộ 45 phút, Gym 60 phút) -> lọc theo môn Chạy bộ -> kiểm tra bảng chỉ còn buổi chạy -> bấm Bỏ lọc -> thử Sửa và Xóa.',
    files: ['templates/workouts.html', 'templates/workout_edit.html'],
  },
  {
    step: 5,
    title: 'Tổng quan & biểu đồ 7 ngày từ MySQL',
    explanation:
      'Trang chủ (/) truy vấn chỉ số sức khỏe mới nhất (ORDER BY recorded_date DESC LIMIT 1), tổng phút và calo tuần hiện tại từ Thứ 2 đến Chủ Nhật (BETWEEN monday AND sunday), và nhóm phút tập theo từng ngày để tính chiều cao % cho 7 cột biểu đồ HTML/CSS.',
    howToTest:
      'Mở Tổng quan đối chiếu số liệu mới nhất và cột thứ hôm nay. Sau đó đăng ký tài khoản B khác để xác nhận không nhìn thấy hoặc sửa được dữ liệu của tài khoản A.',
    files: ['templates/index.html'],
  },
  {
    step: 6,
    title: 'Chạy từng bước trên Windows',
    explanation:
      'Tạo môi trường ảo venv, cài requirements.txt, sao chép .env.example thành .env, sinh SECRET_KEY ngẫu nhiên bằng Python và chạy python app.py tại địa chỉ http://127.0.0.1:5000.',
    howToTest:
      'Làm theo lần lượt 6 mục trong file README_WINDOWS.md hoặc bấm nút "Tải trọn bộ ZIP" để giải nén chạy ngay trên máy Windows.',
    files: ['README_WINDOWS.md'],
  },
];
