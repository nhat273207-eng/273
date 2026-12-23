import { FormEvent, useState } from 'react';

interface LoginViewProps {
  onLogin: (email: string, password: string) => void;
  onGoRegister: () => void;
}

export function LoginView({ onLogin, onGoRegister }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(email.trim().toLowerCase(), password);
  };

  return (
    <div className="nk-box max-w-[440px] mx-auto my-6">
      <h2 className="text-[1.2rem] font-bold mb-3">Đăng nhập</h2>
      <form onSubmit={handleSubmit} className="grid gap-3">
        <label className="nk-label">
          Email
          <input
            className="nk-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="nk-label">
          Mật khẩu
          <input
            className="nk-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="nk-btn w-full mt-1">
          Đăng nhập
        </button>
      </form>
      <p className="mt-3.5 text-[0.9rem] text-[var(--mute)] text-center">
        Chưa có tài khoản?{' '}
        <button
          type="button"
          onClick={onGoRegister}
          className="text-[var(--blue)] font-semibold bg-transparent border-0 p-0 cursor-pointer underline"
        >
          Đăng ký ngay
        </button>
      </p>
      <p className="mt-3 text-[0.78rem] text-[var(--mute)] text-center border-t border-[var(--line)] pt-3">
        Đây là bản xem trước giao diện. Bản Python Flask + MySQL thật nằm trong mục{' '}
        <strong>Mã nguồn Flask</strong>.
      </p>
    </div>
  );
}

interface RegisterViewProps {
  onRegister: (fullName: string, email: string, password: string) => void;
  onGoLogin: () => void;
}

export function RegisterView({ onRegister, onGoLogin }: RegisterViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegister(fullName.trim(), email.trim().toLowerCase(), password);
  };

  return (
    <div className="nk-box max-w-[440px] mx-auto my-6">
      <h2 className="text-[1.2rem] font-bold mb-3">Đăng ký tài khoản</h2>
      <form onSubmit={handleSubmit} className="grid gap-3">
        <label className="nk-label">
          Họ tên
          <input
            className="nk-input"
            type="text"
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </label>
        <label className="nk-label">
          Email
          <input
            className="nk-input"
            type="email"
            maxLength={150}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="nk-label">
          Mật khẩu (tối thiểu 6 ký tự)
          <input
            className="nk-input"
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className="nk-btn w-full mt-1">
          Đăng ký
        </button>
      </form>
      <p className="mt-3.5 text-[0.9rem] text-[var(--mute)] text-center">
        Đã có tài khoản?{' '}
        <button
          type="button"
          onClick={onGoLogin}
          className="text-[var(--blue)] font-semibold bg-transparent border-0 p-0 cursor-pointer underline"
        >
          Đăng nhập
        </button>
      </p>
    </div>
  );
}
