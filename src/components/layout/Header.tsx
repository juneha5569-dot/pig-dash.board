import { Database, Moon, RotateCcw, Save, Sun, Upload } from 'lucide-react';

interface HeaderProps {
  title: string;
  farmName: string;
  savedAt: string;
  darkMode: boolean;
  message: string;
  onToggleTheme: () => void;
  onSave: () => void;
  onLoad: () => void;
  onReset: () => void;
}

export function Header({
  title,
  farmName,
  savedAt,
  darkMode,
  message,
  onToggleTheme,
  onSave,
  onLoad,
  onReset,
}: HeaderProps) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Farm Analytics</p>
        <h1>{title}</h1>
      </div>
      <div className="top-actions">
        <label className="farm-select">
          <Database size={16} />
          <span aria-label="농장/그룹명">{farmName}</span>
        </label>
        <span className="save-status">{message || (savedAt ? `저장됨 ${new Date(savedAt).toLocaleString('ko-KR')}` : '샘플 데이터 표시 중')}</span>
        <button className="icon-button" onClick={onToggleTheme} title="밝은 모드/어두운 모드 전환">
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="secondary" onClick={onLoad}>
          <Upload size={16} /> 불러오기
        </button>
        <button className="primary" onClick={onSave}>
          <Save size={16} /> 저장
        </button>
        <button className="danger ghost" onClick={onReset}>
          <RotateCcw size={16} /> 샘플 초기화
        </button>
      </div>
    </header>
  );
}
