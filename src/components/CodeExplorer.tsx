import { useState } from 'react';
import JSZip from 'jszip';
import { Check, Copy, Download, FileCode2, FolderTree } from 'lucide-react';
import { FLASK_FILES, STEP_GUIDES } from '../data/flaskProject';

export function CodeExplorer() {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [selectedPath, setSelectedPath] = useState<string>('schema.sql');
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const stepInfo = STEP_GUIDES.find((s) => s.step === activeStep) ?? STEP_GUIDES[0];
  const currentFile = FLASK_FILES.find((f) => f.path === selectedPath) ?? FLASK_FILES[0];

  const handleSelectStep = (step: number) => {
    setActiveStep(step);
    const guide = STEP_GUIDES.find((s) => s.step === step);
    if (guide && guide.files.length > 0) {
      setSelectedPath(guide.files[0]);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadOne = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.path.split('/').pop() ?? currentFile.path;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      const root = zip.folder('nhip_khoe');
      if (root) {
        for (const f of FLASK_FILES) {
          root.file(f.path, f.content);
        }
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nhip-khoe-flask.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="nk-box !mb-0 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[1.25rem] font-extrabold m-0">
            Trọn bộ mã nguồn Python Flask + MySQL
          </h2>
          <p className="text-[0.9rem] text-[var(--mute)] mt-1">
            Gồm 15 file hoàn chỉnh: <code>schema.sql</code>, <code>app.py</code>, <code>db.py</code>,{' '}
            <code>requirements.txt</code>, <code>.env.example</code>, CSS, 8 template Jinja2 và hướng dẫn Windows.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloadingZip}
          className="nk-btn shrink-0"
        >
          <Download size={17} />
          {downloadingZip ? 'Đang đóng gói...' : 'Tải trọn bộ ZIP'}
        </button>
      </div>

      {/* Thanh chọn từng bước */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {STEP_GUIDES.map((g) => (
          <button
            key={g.step}
            type="button"
            onClick={() => handleSelectStep(g.step)}
            className={`text-left p-2.5 rounded-lg border text-[0.82rem] cursor-pointer transition-colors ${
              activeStep === g.step
                ? 'bg-[var(--blue)] text-white border-[var(--blue)] font-bold'
                : 'bg-white text-[var(--ink)] border-[var(--line)] hover:border-[var(--blue)]'
            }`}
          >
            <span className={`block text-[0.72rem] ${activeStep === g.step ? 'text-[var(--lime)]' : 'text-[var(--mute)]'}`}>
              Bước {g.step}
            </span>
            <span className="line-clamp-2 leading-snug">{g.title}</span>
          </button>
        ))}
      </div>

      {/* Giải thích ngắn + cách chạy thử bước đang chọn */}
      <div className="nk-box !mb-0">
        <h3 className="text-[1.05rem] font-bold mb-2">
          Bước {stepInfo.step}: {stepInfo.title}
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-[0.9rem]">
          <div>
            <strong className="block text-[var(--blue)] text-[0.8rem] mb-1">Giải thích ngắn gọn</strong>
            <p className="m-0 text-[var(--ink)]">{stepInfo.explanation}</p>
          </div>
          <div className="bg-[var(--bg)] rounded-lg p-3 border border-[var(--line)]">
            <strong className="block text-[var(--ink)] text-[0.8rem] mb-1">Cách chạy thử</strong>
            <p className="m-0 text-[var(--ink)]">{stepInfo.howToTest}</p>
          </div>
        </div>
      </div>

      {/* Cây thư mục & trình xem code */}
      <div className="grid lg:grid-cols-[260px_1fr] gap-4 items-start">
        <aside className="nk-box !mb-0 !p-3">
          <div className="flex items-center gap-2 text-[0.85rem] font-bold pb-2 mb-2 border-b border-[var(--line)]">
            <FolderTree size={16} className="text-[var(--blue)]" />
            <span>nhip_khoe/</span>
          </div>
          <div className="grid gap-1">
            {FLASK_FILES.map((f) => {
              const inStep = stepInfo.files.includes(f.path);
              const isSelected = f.path === currentFile.path;
              return (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => setSelectedPath(f.path)}
                  className={`flex items-center gap-2 w-full text-left px-2.5 py-1.5 rounded-md text-[0.82rem] cursor-pointer border-0 transition-colors ${
                    isSelected
                      ? 'bg-[var(--lime)] text-[var(--ink)] font-bold'
                      : inStep
                      ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold hover:bg-[#dfe8ee]'
                      : 'bg-transparent text-[var(--mute)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
                  }`}
                >
                  <FileCode2 size={14} className="shrink-0" />
                  <span className="truncate">{f.path}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="nk-box !mb-0 !p-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--line)] bg-[#f7fafc]">
            <div className="min-w-0">
              <div className="font-bold text-[0.92rem] truncate">{currentFile.path}</div>
              <div className="text-[0.8rem] text-[var(--mute)]">{currentFile.summary}</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="nk-btn nk-btn-secondary nk-btn-sm"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Đã copy' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadOne}
                className="nk-btn nk-btn-sm"
              >
                <Download size={14} />
                Tải file
              </button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[560px] bg-[#0f1f2e] text-[#e6eef5]">
            <pre className="m-0 p-4 text-[0.82rem] leading-relaxed font-mono whitespace-pre">
              {currentFile.content}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
