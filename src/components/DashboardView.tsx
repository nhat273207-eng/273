import {
  calcBmi,
  formatDateIso,
  formatShortVn,
  formatVnDecimal,
  formatVnInt,
  getMondayOfWeek,
  HealthRecord,
  WorkoutRecord,
} from '../types';

interface DashboardViewProps {
  healthRecords: HealthRecord[];
  workouts: WorkoutRecord[];
}

const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function DashboardView({ healthRecords, workouts }: DashboardViewProps) {
  const sortedHealth = [...healthRecords].sort((a, b) => {
    if (a.recordedDate !== b.recordedDate) return b.recordedDate.localeCompare(a.recordedDate);
    return b.id - a.id;
  });
  const latest = sortedHealth[0] ?? null;
  const bmi = latest ? calcBmi(latest.weightKg, latest.heightCm) : null;

  const today = new Date();
  const todayIso = formatDateIso(today);
  const monday = getMondayOfWeek(today);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const mondayIso = formatDateIso(monday);
  const sundayIso = formatDateIso(sunday);
  const weekRange = `${formatShortVn(monday)} - ${formatShortVn(sunday)}/${sunday.getFullYear()}`;

  const weekWorkouts = workouts.filter(
    (w) => w.workoutDate >= mondayIso && w.workoutDate <= sundayIso
  );
  const weekMinutes = weekWorkouts.reduce((sum, w) => sum + w.durationMin, 0);
  const weekCalories = weekWorkouts.reduce((sum, w) => sum + w.calories, 0);

  const minutesByDate = new Map<string, number>();
  for (const w of weekWorkouts) {
    minutesByDate.set(w.workoutDate, (minutesByDate.get(w.workoutDate) ?? 0) + w.durationMin);
  }
  const maxMinutes = Math.max(0, ...minutesByDate.values());

  const chartDays = DAY_LABELS.map((label, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const iso = formatDateIso(d);
    const minutes = minutesByDate.get(iso) ?? 0;
    const pct = maxMinutes > 0 ? Math.round((minutes / maxMinutes) * 100) : 0;
    return {
      label,
      iso,
      shortDate: formatShortVn(d),
      minutes,
      pct,
      isToday: iso === todayIso,
    };
  });

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="nk-box !mb-0">
          <small className="text-[var(--mute)] block">Cân nặng</small>
          <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
            {latest ? `${formatVnDecimal(latest.weightKg)} kg` : '—'}
          </b>
          <small className="text-[var(--mute)]">
            {latest ? `Cập nhật ${latest.recordedDate.split('-').reverse().join('/')}` : 'Chưa có chỉ số'}
          </small>
        </div>

        <div className="nk-box !mb-0">
          <small className="text-[var(--mute)] block">BMI</small>
          <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
            {bmi ? formatVnDecimal(bmi.value) : '—'}
          </b>
          <small className="text-[var(--mute)]">{bmi ? bmi.label : 'Chưa có dữ liệu'}</small>
        </div>

        <div className="nk-box !mb-0">
          <small className="text-[var(--mute)] block">Phút tập tuần này</small>
          <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
            {formatVnInt(weekMinutes)}
          </b>
          <small className="text-[var(--mute)]">{weekRange}</small>
        </div>

        <div className="nk-box !mb-0">
          <small className="text-[var(--mute)] block">Calo tiêu hao</small>
          <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
            {formatVnInt(weekCalories)}
          </b>
          <small className="text-[var(--mute)]">kcal trong tuần</small>
        </div>
      </div>

      <div className="nk-box">
        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-3">
          <h2 className="text-[1.2rem] font-bold m-0">Số phút tập trong tuần</h2>
          <small className="text-[var(--mute)]">{weekRange}</small>
        </div>
        <div className="nk-week">
          {chartDays.map((day) => (
            <div key={day.iso} className="flex flex-col justify-end items-center text-center text-[0.8rem] h-full">
              <div className="w-full flex-1 flex flex-col justify-end">
                <span className="text-[0.72rem] text-[var(--mute)] font-semibold mb-1 min-h-[1rem]">
                  {day.minutes > 0 ? `${day.minutes}'` : ''}
                </span>
                <i
                  className="nk-week-bar"
                  style={{ height: `${day.pct}%` }}
                  title={`${day.label} (${day.shortDate}): ${day.minutes} phút`}
                />
              </div>
              <span className={`mt-1.5 font-semibold ${day.isToday ? 'text-[var(--blue)] font-extrabold' : ''}`}>
                {day.label}
              </span>
              <span className="text-[0.7rem] text-[var(--mute)]">{day.shortDate}</span>
            </div>
          ))}
        </div>
      </div>

      {latest && (latest.heartRate !== null || latest.sleepHours !== null) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="nk-box !mb-0">
            <small className="text-[var(--mute)] block">Nhịp tim gần nhất</small>
            <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
              {latest.heartRate !== null ? `${latest.heartRate} bpm` : '—'}
            </b>
          </div>
          <div className="nk-box !mb-0">
            <small className="text-[var(--mute)] block">Giờ ngủ gần nhất</small>
            <b className="block text-[1.9rem] font-extrabold leading-tight my-1">
              {latest.sleepHours !== null ? `${formatVnDecimal(latest.sleepHours)} giờ` : '—'}
            </b>
          </div>
        </div>
      )}
    </div>
  );
}
