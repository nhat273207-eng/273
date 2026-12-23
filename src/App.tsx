import { useEffect, useState } from 'react';
import { AuthUserRecord, hashPasswordBrowser, loadPreviewState, savePreviewState } from './utils/previewStore';
import {
  ActiveTab,
  FlashMessage,
  HealthRecord,
  PreviewUser,
  WorkoutRecord,
} from './types';
import { DashboardView } from './components/DashboardView';
import { HealthView } from './components/HealthView';
import { WorkoutsView } from './components/WorkoutsView';
import { LoginView, RegisterView } from './components/AuthViews';
import { CodeExplorer } from './components/CodeExplorer';

const DEFAULT_PREVIEW_USER: PreviewUser = {
  id: 0,
  fullName: 'Xem trước',
  email: '',
};

export default function App() {
  const [store, setStore] = useState(() => loadPreviewState());
  const [currentUser, setCurrentUser] = useState<PreviewUser | null>(DEFAULT_PREVIEW_USER);
  const [tab, setTab] = useState<ActiveTab>('home');
  const [flashes, setFlashes] = useState<FlashMessage[]>([]);

  useEffect(() => {
    savePreviewState(store);
  }, [store]);

  const pushFlash = (type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.random();
    setFlashes([{ id, type, text }]);
  };

  const clearFlash = () => setFlashes([]);

  const switchTab = (next: ActiveTab) => {
    clearFlash();
    if ((next === 'home' || next === 'health' || next === 'workout') && !currentUser) {
      pushFlash('error', 'Vui lòng đăng nhập để sử dụng chức năng này.');
      setTab('login');
      return;
    }
    setTab(next);
  };

  const handleRegister = async (fullName: string, email: string, password: string) => {
    if (!fullName || fullName.length > 100) {
      pushFlash('error', 'Vui lòng nhập họ tên hợp lệ (tối đa 100 ký tự).');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      pushFlash('error', 'Địa chỉ email không hợp lệ.');
      return;
    }
    if (password.length < 6) {
      pushFlash('error', 'Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      pushFlash('error', 'Email này đã được sử dụng. Vui lòng chọn email khác.');
      return;
    }

    const salt = Array.from(crypto.getRandomValues(new Uint8Array(12)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const passwordHash = await hashPasswordBrowser(password, salt);
    const nextId = store.nextId;
    const newUser: AuthUserRecord = { id: nextId, fullName, email, salt, passwordHash };

    setStore((prev) => ({
      ...prev,
      nextId: prev.nextId + 1,
      users: [...prev.users, newUser],
    }));
    pushFlash('success', 'Đăng ký thành công! Bạn có thể đăng nhập ngay.');
    setTab('login');
  };

  const handleLogin = async (email: string, password: string) => {
    const found = store.users.find((u) => u.email === email);
    if (!found) {
      pushFlash('error', 'Email hoặc mật khẩu không đúng.');
      return;
    }
    const candidate = await hashPasswordBrowser(password, found.salt);
    if (candidate !== found.passwordHash) {
      pushFlash('error', 'Email hoặc mật khẩu không đúng.');
      return;
    }
    setCurrentUser({ id: found.id, fullName: found.fullName, email: found.email });
    pushFlash('success', `Xin chào ${found.fullName}!`);
    setTab('home');
  };

  const handleLogout = () => {
    const wasRegistered = currentUser && currentUser.id !== 0;
    setCurrentUser(null);
    if (wasRegistered) {
      pushFlash('success', 'Bạn đã đăng xuất thành công.');
    } else {
      clearFlash();
    }
    setTab('login');
  };

  const userHealth = currentUser
    ? store.healthRecords.filter((r) => r.userId === currentUser.id)
    : [];
  const userWorkouts = currentUser
    ? store.workouts.filter((w) => w.userId === currentUser.id)
    : [];

  const addHealth = (data: Omit<HealthRecord, 'id' | 'userId'>) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      nextId: prev.nextId + 1,
      healthRecords: [
        { id: prev.nextId, userId: currentUser.id, ...data },
        ...prev.healthRecords,
      ],
    }));
    pushFlash('success', 'Đã lưu chỉ số sức khỏe thành công.');
  };

  const updateHealth = (id: number, data: Omit<HealthRecord, 'id' | 'userId'>) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      healthRecords: prev.healthRecords.map((r) =>
        r.id === id && r.userId === currentUser.id ? { ...r, ...data } : r
      ),
    }));
    pushFlash('success', 'Đã cập nhật chỉ số sức khỏe.');
  };

  const deleteHealth = (id: number) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      healthRecords: prev.healthRecords.filter(
        (r) => !(r.id === id && r.userId === currentUser.id)
      ),
    }));
    pushFlash('success', 'Đã xóa bản ghi chỉ số sức khỏe.');
  };

  const addWorkout = (data: Omit<WorkoutRecord, 'id' | 'userId'>) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      nextId: prev.nextId + 1,
      workouts: [
        { id: prev.nextId, userId: currentUser.id, ...data },
        ...prev.workouts,
      ],
    }));
    pushFlash('success', 'Đã lưu buổi tập thành công.');
  };

  const updateWorkout = (id: number, data: Omit<WorkoutRecord, 'id' | 'userId'>) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) =>
        w.id === id && w.userId === currentUser.id ? { ...w, ...data } : w
      ),
    }));
    pushFlash('success', 'Đã cập nhật buổi tập.');
  };

  const deleteWorkout = (id: number) => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => !(w.id === id && w.userId === currentUser.id)),
    }));
    pushFlash('success', 'Đã xóa buổi tập.');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="nk-header">
        <h1 className="nk-title">
          <button
            type="button"
            onClick={() => switchTab(currentUser ? 'home' : 'login')}
            className="bg-transparent border-0 text-white font-extrabold text-[1.5rem] p-0 cursor-pointer"
          >
            Nhịp Khỏe
          </button>
        </h1>
        <nav className="nk-nav" aria-label="Điều hướng chính">
          {currentUser && (
            <>
              <button
                type="button"
                className={tab === 'home' ? 'on' : ''}
                onClick={() => switchTab('home')}
              >
                Tổng quan
              </button>
              <button
                type="button"
                className={tab === 'health' ? 'on' : ''}
                onClick={() => switchTab('health')}
              >
                Sức khỏe
              </button>
              <button
                type="button"
                className={tab === 'workout' ? 'on' : ''}
                onClick={() => switchTab('workout')}
              >
                Nhật ký tập
              </button>
            </>
          )}
          <button
            type="button"
            className={tab === 'code' ? 'on' : ''}
            onClick={() => switchTab('code')}
          >
            Mã nguồn Flask
          </button>
          {currentUser ? (
            <button type="button" onClick={handleLogout}>
              {currentUser.id === 0 ? 'Đăng nhập / Đăng ký' : `Đăng xuất (${currentUser.fullName})`}
            </button>
          ) : (
            <>
              <button
                type="button"
                className={tab === 'login' ? 'on' : ''}
                onClick={() => switchTab('login')}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className={tab === 'register' ? 'on' : ''}
                onClick={() => switchTab('register')}
              >
                Đăng ký
              </button>
            </>
          )}
        </nav>
      </header>

      <main className={`nk-main w-full flex-1 ${tab === 'code' ? 'wide' : ''}`}>
        {flashes.length > 0 && (
          <div className="mb-4 grid gap-2" role="status">
            {flashes.map((f) => (
              <div
                key={f.id}
                className={`px-3.5 py-2.5 rounded-lg text-[0.92rem] font-semibold flex items-center justify-between gap-3 ${
                  f.type === 'success' ? 'nk-alert-ok' : 'nk-alert-err'
                }`}
              >
                <span>{f.text}</span>
                <button
                  type="button"
                  onClick={clearFlash}
                  className="bg-transparent border-0 text-inherit cursor-pointer font-bold text-[1rem] leading-none px-1"
                  aria-label="Đóng thông báo"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'home' && currentUser && (
          <DashboardView healthRecords={userHealth} workouts={userWorkouts} />
        )}

        {tab === 'health' && currentUser && (
          <HealthView
            records={userHealth}
            onAdd={addHealth}
            onUpdate={updateHealth}
            onDelete={deleteHealth}
            onError={(msg) => pushFlash('error', msg)}
          />
        )}

        {tab === 'workout' && currentUser && (
          <WorkoutsView
            workouts={userWorkouts}
            onAdd={addWorkout}
            onUpdate={updateWorkout}
            onDelete={deleteWorkout}
            onError={(msg) => pushFlash('error', msg)}
          />
        )}

        {tab === 'login' && (
          <LoginView
            onLogin={handleLogin}
            onGoRegister={() => switchTab('register')}
          />
        )}

        {tab === 'register' && (
          <RegisterView
            onRegister={handleRegister}
            onGoLogin={() => switchTab('login')}
          />
        )}

        {tab === 'code' && <CodeExplorer />}
      </main>

      <footer className="max-w-[980px] mx-auto px-4 pb-7 text-center text-[var(--mute)] text-[0.82rem]">
        Nhịp Khỏe — Theo dõi sức khỏe và nhật ký luyện tập cá nhân
      </footer>
    </div>
  );
}
