import { FormEvent, useState } from 'react';
import { ALLOWED_SPORTS, formatDateIso, formatVnInt, Sport, WorkoutRecord } from '../types';

interface WorkoutsViewProps {
  workouts: WorkoutRecord[];
  onAdd: (data: Omit<WorkoutRecord, 'id' | 'userId'>) => void;
  onUpdate: (id: number, data: Omit<WorkoutRecord, 'id' | 'userId'>) => void;
  onDelete: (id: number) => void;
  onError: (msg: string) => void;
}

export function WorkoutsView({ workouts, onAdd, onUpdate, onDelete, onError }: WorkoutsViewProps) {
  const today = formatDateIso(new Date());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [workoutDate, setWorkoutDate] = useState(today);
  const [sport, setSport] = useState<Sport>('Chạy bộ');
  const [durationMin, setDurationMin] = useState('');
  const [calories, setCalories] = useState('0');
  const [notes, setNotes] = useState('');

  const [filterDate, setFilterDate] = useState('');
  const [filterSport, setFilterSport] = useState<string>('');

  const resetForm = () => {
    setEditingId(null);
    setWorkoutDate(today);
    setSport('Chạy bộ');
    setDurationMin('');
    setCalories('0');
    setNotes('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const mins = Number(durationMin);
    const cal = calories.trim() === '' ? 0 : Number(calories);

    if (!workoutDate) {
      onError('Ngày tập không hợp lệ.');
      return;
    }
    if (!Number.isInteger(mins) || mins < 1 || mins > 1440) {
      onError('Thời gian tập phải từ 1 đến 1440 phút.');
      return;
    }
    if (!Number.isInteger(cal) || cal < 0 || cal > 20000) {
      onError('Calo phải từ 0 đến 20000.');
      return;
    }

    const payload = {
      workoutDate,
      sport,
      durationMin: mins,
      calories: cal,
      notes: notes.trim().slice(0, 255),
    };

    if (editingId !== null) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    resetForm();
  };

  const startEdit = (w: WorkoutRecord) => {
    setEditingId(w.id);
    setWorkoutDate(w.workoutDate);
    setSport(w.sport);
    setDurationMin(String(w.durationMin));
    setCalories(String(w.calories));
    setNotes(w.notes);
  };

  const filtered = workouts
    .filter((w) => {
      if (filterDate && w.workoutDate !== filterDate) return false;
      if (filterSport && w.sport !== filterSport) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.workoutDate !== b.workoutDate) return b.workoutDate.localeCompare(a.workoutDate);
      return b.id - a.id;
    });

  return (
    <div>
      <div className="nk-box">
        <h2 className="text-[1.2rem] font-bold mb-3">
          {editingId !== null ? 'Sửa buổi tập' : 'Thêm buổi tập'}
        </h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-end"
        >
          <label className="nk-label">
            Ngày
            <input
              className="nk-input"
              type="date"
              value={workoutDate}
              onChange={(e) => setWorkoutDate(e.target.value)}
              required
            />
          </label>
          <label className="nk-label">
            Môn tập
            <select
              className="nk-select"
              value={sport}
              onChange={(e) => setSport(e.target.value as Sport)}
            >
              {ALLOWED_SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="nk-label">
            Thời gian (phút)
            <input
              className="nk-input"
              type="number"
              min={1}
              max={1440}
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              required
            />
          </label>
          <label className="nk-label">
            Calo
            <input
              className="nk-input"
              type="number"
              min={0}
              max={20000}
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </label>
          <label className="nk-label">
            Ghi chú
            <input
              className="nk-input"
              type="text"
              maxLength={255}
              placeholder="Ví dụ: 5 km"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="nk-btn">
              {editingId !== null ? 'Cập nhật' : 'Lưu buổi tập'}
            </button>
            {editingId !== null && (
              <button type="button" onClick={resetForm} className="nk-btn nk-btn-secondary">
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="nk-box">
        <h2 className="text-[1.2rem] font-bold mb-3">Lọc buổi tập</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="nk-label">
            Theo ngày
            <input
              className="nk-input"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </label>
          <label className="nk-label">
            Theo môn tập
            <select
              className="nk-select"
              value={filterSport}
              onChange={(e) => setFilterSport(e.target.value)}
            >
              <option value="">Tất cả môn</option>
              {ALLOWED_SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setFilterDate('');
                setFilterSport('');
              }}
              className="nk-btn nk-btn-secondary"
            >
              Bỏ lọc
            </button>
          </div>
        </div>
      </div>

      <div className="nk-box overflow-x-auto">
        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-3">
          <h2 className="text-[1.2rem] font-bold m-0">Các buổi đã tập</h2>
          <small className="text-[var(--mute)]">{filtered.length} buổi tập</small>
        </div>
        <table className="nk-table">
          <thead>
            <tr>
              <th>Ngày</th>
              <th>Môn</th>
              <th>Phút</th>
              <th>Calo</th>
              <th>Ghi chú</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((w) => (
              <tr key={w.id}>
                <td>{w.workoutDate}</td>
                <td>{w.sport}</td>
                <td>{formatVnInt(w.durationMin)}</td>
                <td>{formatVnInt(w.calories)}</td>
                <td>{w.notes || '—'}</td>
                <td>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(w)}
                      className="nk-btn nk-btn-secondary nk-btn-sm"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === w.id) resetForm();
                        onDelete(w.id);
                      }}
                      className="nk-btn nk-btn-danger nk-btn-sm"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-[var(--mute)] py-5">
                  Chưa có buổi tập nào phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
