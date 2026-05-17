import { type FormEvent, useMemo, useState } from 'react';
import { Dashboard } from './components/dashboard/Dashboard';
import { FeedTable } from './components/feed/FeedTable';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { WeightTable } from './components/weight/WeightTable';
import { OutlierReview } from './components/outliers/OutlierReview';
import { CostAnalysis } from './components/cost/CostAnalysis';
import { GraphAnalysis } from './components/charts/GraphAnalysis';
import { ReportPreview } from './components/report/ReportPreview';
import { sampleCostSettings, sampleFeedRecords, sampleWeightRecords } from './lib/sampleData';
import { loadFarmData, saveFarmData } from './lib/storage';
import type { CostSettings, FeedRecord, ViewKey, WeightRecord } from './lib/types';
import { buildChartData, calculateSummary } from './lib/calculations/summary';

const FARM_NAME = '한돈혁신센터';
const ACCESS_PIN = '4922';
const PIN_SESSION_KEY = 'piglet-dashboard-pin-ok';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem(PIN_SESSION_KEY) === 'true');

  if (!isAuthenticated) {
    return <PinLockScreen onSuccess={() => setIsAuthenticated(true)} />;
  }

  return <AuthenticatedApp />;
}

function PinLockScreen({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleChange = (value: string) => {
    setPin(value.replace(/\D/g, '').slice(0, 4));
    if (error) setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pin === ACCESS_PIN) {
      sessionStorage.setItem(PIN_SESSION_KEY, 'true');
      onSuccess();
      return;
    }
    setPin('');
    setError('PIN 번호가 올바르지 않습니다.');
  };

  return (
    <div className="pin-shell">
      <form className="pin-card" onSubmit={handleSubmit}>
        <p className="eyebrow">한돈혁신센터</p>
        <h1>접속 PIN 입력</h1>
        <p>대시보드에 접속하려면 PIN 번호를 입력하세요.</p>
        <label>
          <span>PIN 번호</span>
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={pin}
            onChange={(event) => handleChange(event.target.value)}
            aria-label="접속 PIN 번호"
          />
        </label>
        {error && <div className="pin-error">{error}</div>}
        <button className="primary" type="submit">확인</button>
      </form>
    </div>
  );
}

function AuthenticatedApp() {
  const [activeView, setActiveView] = useState<ViewKey>('dashboard');
  const [weightRecords, setWeightRecords] = useState<WeightRecord[]>(sampleWeightRecords);
  const [feedRecords, setFeedRecords] = useState<FeedRecord[]>(sampleFeedRecords);
  const [costSettings, setCostSettings] = useState<CostSettings>(sampleCostSettings);
  const [darkMode, setDarkMode] = useState(false);
  const [savedAt, setSavedAt] = useState('');
  const [message, setMessage] = useState('');

  const metrics = useMemo(
    () => calculateSummary(weightRecords, feedRecords, costSettings, true),
    [weightRecords, feedRecords, costSettings],
  );
  const chartData = useMemo(
    () => buildChartData(weightRecords, feedRecords, costSettings),
    [weightRecords, feedRecords, costSettings],
  );

  const flash = (value: string) => {
    setMessage(value);
    window.setTimeout(() => setMessage(''), 2200);
  };

  const handleSave = () => {
    const stamp = saveFarmData({ farmName: FARM_NAME, weightRecords, feedRecords, costSettings });
    setSavedAt(stamp);
    flash('localStorage 저장 완료');
  };

  const handleLoad = () => {
    const data = loadFarmData();
    if (!data) {
      flash('저장된 데이터가 없습니다');
      return;
    }
    setWeightRecords(data.weightRecords);
    setFeedRecords(data.feedRecords);
    setCostSettings(data.costSettings);
    setSavedAt(data.savedAt);
    flash('저장 데이터 불러오기 완료');
  };

  const handleReset = () => {
    if (!confirm('샘플 데이터로 초기화할까요? 현재 화면 데이터는 바뀝니다.')) return;
    setWeightRecords(sampleWeightRecords);
    setFeedRecords(sampleFeedRecords);
    setCostSettings(sampleCostSettings);
    flash('샘플 데이터로 초기화했습니다');
  };

  return (
    <div className={`app-shell ${darkMode ? 'dark' : ''}`}>
      <Sidebar active={activeView} onChange={setActiveView} />
      <main>
        <Header
          title="자돈 무게·사료 효율 분석"
          farmName={FARM_NAME}
          savedAt={savedAt}
          darkMode={darkMode}
          message={message}
          onToggleTheme={() => setDarkMode((value) => !value)}
          onSave={handleSave}
          onLoad={handleLoad}
          onReset={handleReset}
        />
        <div className="content">
          {activeView === 'dashboard' && <Dashboard metrics={metrics} chartData={chartData} />}
          {activeView === 'weight' && <WeightTable records={weightRecords} onChange={setWeightRecords} />}
          {activeView === 'feed' && <FeedTable records={feedRecords} onChange={setFeedRecords} />}
          {activeView === 'outliers' && (
            <OutlierReview
              weights={weightRecords}
              feeds={feedRecords}
              costSettings={costSettings}
              metrics={metrics}
              onChange={setWeightRecords}
            />
          )}
          {activeView === 'cost' && (
            <CostAnalysis
              settings={costSettings}
              feeds={feedRecords}
              weights={weightRecords}
              metrics={metrics}
              onChange={setCostSettings}
            />
          )}
          {activeView === 'charts' && <GraphAnalysis data={chartData} />}
          {activeView === 'report' && (
            <ReportPreview farmName={FARM_NAME} metrics={metrics} weights={weightRecords} feeds={feedRecords} chartData={chartData} />
          )}
        </div>
      </main>
    </div>
  );
}
