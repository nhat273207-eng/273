import { FormEvent, useState } from 'react';
import { calcBmi, formatDateIso, formatVnDecimal, HealthRecord } from '../types';

interface HealthViewProps {
  records: HealthRecord[];
  onAdd: (data: Omit<HealthRecord, 'id' | 'userId'>) => void;
  onUpdate: (id: number, data: Omit<HealthRecord, 'id' | 'userId'>) => void;
  onDelete: (id: number) => void;
  onError: (msg: string) => void;
}

export function HealthView({ records, onAdd, onUpdate, onDelete, onError }: HealthViewProps) {
  const today = formatDateIso(new Date());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [recordedDate, setRecordedDate] = useState(today);
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [sleepHours, setSleepHours] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setRecordedDate(today);
    setWeightKg('');
    setHeightCm('');
    setHeartRate('');
    setSleepHours('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const w = Number(weightKg);
    const h = Number(heightCm);
    const hr = heartRate.trim() === '' ? null : Number(heartRate);
    const sl = sleepHours.trim() === '' ? null : Number(sleepHours);

    if (!recordedDate) {
      onError('Ngày đo không hợp lệ.');
      return;
    }
    if (!Number.isFinite(w) || w < 20 || w > 300) {
      onError('Cân nặng phải nằm trong khoảng 20 - 300 kg.');
      return;
    }
    if (!Number.isFinite(h) || h < 100 || h > 250) {
      onError('Chiều cao phải nằm trong khoảng 100 - 250 cm.');
      return;
    }
    if (hr !== null && (!Number.isInteger(hr) || hr < 30 || hr > 220)) {
      onError('Nhịp tim phải nằm trong khoảng 30 - 220 lần/phút.');
      return;
    }
    if (sl !== null && (!Number.isFinite(sl) || sl < 0 || sl > 24)) {
      onError('Giờ ngủ phải nằm trong khoảng 0 - 24 giờ.');
      return;
    }

    const payload = {
      recordedDate,
      weightKg: w,
      heightCm: h,
      heartRate: hr,
      sleepHours: sl,
    };

    if (editingId !== null) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    resetForm();
  };

  const startEdit = (r: HealthRecord) => {
    setEditingId(r.id);
    setRecordedDate(r.recordedDate);
    setWeightKg(String(r.weightKg));
    setHeightCm(String(r.heightCm));
    setHeartRate(r.heartRate !== null ? String(r.heartRate) : '');
    setSleepHours(r.sleepHours !== null ? String(r.sleepHours) : '');
  };

  const sorted = [...records].sort((a, b) => {
    if (a.recordedDate !== b.recordedDate) return b.recordedDate.localeCompare(a.recordedDate);
    return b.id - a.id;
  });

  return (
    <div>
      <div className="nk-box">
        <h2 className="text-[1.2rem] font-bold mb-3">
          {editingId !== null ? 'Sửa chỉ số sức khỏe' : 'Ghi chỉ số hôm nay'}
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
              value={recordedDate}
              onChange={(e) => setRecordedDate(e.target.value)}
              required
            />
          </label>
          <label className="nk-label">
            Cân nặng (kg)
            <input
              className="nk-input"
              type="number"
              min={20}
              max={300}
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>
          <label className="nk-label">
            Chiều cao (cm)
            <input
              className="nk-input"
              type="number"
              min={100}
              max={250}
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              required
            />
          </label>
          <label className="nk-label">
            Nhịp tim (lần/phút)
            <input
              className="nk-input"
              type="number"
              min={30}
              max={220}
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
            />
          </label>
          <label className="nk-label">
            Giờ ngủ
            <input
              className="nk-input"
              type="number"
              min={0}
              max={24}
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="nk-btn">
              {editingId !== null ? 'Cập nhật' : 'Lưu chỉ số'}
            </button>
            {editingId !== null && (
              <button type="button" onClick={resetForm} className="nk-btn nk-btn-secondary">
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="nk-box overflow-x-auto">
        <div className="flex flex-wrap justify-between items-baseline gap-2 mb-3">
          <h2 className="text-[1.2rem] font-bold m-0">Lịch sử chỉ số</h2>
          <small className="text-[var(--mute)]">{sorted.length} bản ghi</small>
        </div>
        <table className="nk-table">
          <thead>
            <tr>
              <th>Ngày</th>
              <th>Cân nặng</th>
              <th>Chiều cao</th>
              <th>BMI</th>
              <th>Nhịp tim</th>
              <th>Giờ ngủ</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const bmi = calcBmi(r.weightKg, r.heightCm);
              return (
                <tr key={r.id}>
                  <td>{r.recordedDate}</td>
                  <td>{formatVnDecimal(r.weightKg)} kg</td>
                  <td>{formatVnDecimal(r.heightCm)} cm</td>
                  <td>
                    <strong>{formatVnDecimal(bmi.value)}</strong>{' '}
                    <span className="text-[var(--mute)] text-[0.82rem]">({bmi.label})</span>
                  </td>
                  <td>{r.heartRate !== null ? r.heartRate : '—'}</td>
                  <td>{r.sleepHours !== null ? formatVnDecimal(r.sleepHours) : '—'}</td>
                  <td>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(r)}
                        className="nk-btn nk-btn-secondary nk-btn-sm"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingId === r.id) resetForm();
                          onDelete(r.id);
                        }}
                        className="nk-btn nk-btn-danger nk-btn-sm"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-[var(--mute)] py-5">
                  Chưa có chỉ số sức khỏe nào. Hãy thêm bản ghi đầu tiên ở trên!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
