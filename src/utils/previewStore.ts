import { formatDateIso, getMondayOfWeek, HealthRecord, WorkoutRecord } from '../types';

export interface AuthUserRecord {
  id: number;
  fullName: string;
  email: string;
  salt: string;
  passwordHash: string;
}

export interface PreviewState {
  nextId: number;
  users: AuthUserRecord[];
  healthRecords: HealthRecord[];
  workouts: WorkoutRecord[];
}

const STORAGE_KEY = 'nhip_khoe_preview_v1';

function createInitialState(): PreviewState {
  const today = new Date();
  const monday = getMondayOfWeek(today);
  const dayOffset = (offset: number) =>
    formatDateIso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + offset));

  return {
    nextId: 100,
    users: [],
    healthRecords: [
      {
        id: 1,
        userId: 0,
        recordedDate: formatDateIso(today),
        weightKg: 62,
        heightCm: 170,
        heartRate: 72,
        sleepHours: 7,
      },
    ],
    workouts: [
      {
        id: 11,
        userId: 0,
        workoutDate: dayOffset(0),
        sport: 'Chạy bộ',
        durationMin: 35,
        calories: 270,
        notes: '4 km buổi sáng',
      },
      {
        id: 12,
        userId: 0,
        workoutDate: dayOffset(2),
        sport: 'Gym',
        durationMin: 45,
        calories: 320,
        notes: 'Thân trên',
      },
      {
        id: 13,
        userId: 0,
        workoutDate: dayOffset(3),
        sport: 'Yoga',
        durationMin: 25,
        calories: 110,
        notes: 'Giãn cơ',
      },
      {
        id: 14,
        userId: 0,
        workoutDate: dayOffset(5),
        sport: 'Chạy bộ',
        durationMin: 60,
        calories: 540,
        notes: 'Chạy dài cuối tuần',
      },
    ],
  };
}

export function loadPreviewState(): PreviewState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as PreviewState;
    if (
      !parsed ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.healthRecords) ||
      !Array.isArray(parsed.workouts)
    ) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function savePreviewState(state: PreviewState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in preview
  }
}

export async function hashPasswordBrowser(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
