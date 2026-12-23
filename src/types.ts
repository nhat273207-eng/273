export const ALLOWED_SPORTS = ['Chạy bộ', 'Đạp xe', 'Bơi', 'Gym', 'Yoga'] as const;

export type Sport = (typeof ALLOWED_SPORTS)[number];

export type ActiveTab = 'home' | 'health' | 'workout' | 'login' | 'register' | 'code';

export interface PreviewUser {
  id: number;
  fullName: string;
  email: string;
}

export interface HealthRecord {
  id: number;
  userId: number;
  recordedDate: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
  heartRate: number | null;
  sleepHours: number | null;
}

export interface WorkoutRecord {
  id: number;
  userId: number;
  workoutDate: string; // YYYY-MM-DD
  sport: Sport;
  durationMin: number;
  calories: number;
  notes: string;
}

export interface FlashMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export function calcBmi(weightKg: number, heightCm: number): { value: number; label: string } {
  const heightM = heightCm / 100;
  if (heightM <= 0) return { value: 0, label: 'Không xác định' };
  const bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
  if (bmi < 18.5) return { value: bmi, label: 'Gầy' };
  if (bmi < 25) return { value: bmi, label: 'Bình thường' };
  if (bmi < 30) return { value: bmi, label: 'Thừa cân' };
  return { value: bmi, label: 'Béo phì' };
}

export function formatVnDecimal(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—';
  return value.toFixed(1).replace('.', ',');
}

export function formatVnInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatDateIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortVn(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
}

export function getMondayOfWeek(ref: Date): Date {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const jsDay = d.getDay(); // 0=CN, 1=T2 ... 6=T7
  const diff = jsDay === 0 ? -6 : 1 - jsDay;
  d.setDate(d.getDate() + diff);
  return d;
}
