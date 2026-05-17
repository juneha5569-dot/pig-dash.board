import { BarChart3, ClipboardList, FileText, Home, LineChart, Scale, TrendingUp, Wheat } from 'lucide-react';
import type { ViewKey } from '../../lib/types';

const items: Array<{ key: ViewKey; label: string; icon: typeof Home }> = [
  { key: 'dashboard', label: '홈 대시보드', icon: Home },
  { key: 'weight', label: '무게 측정', icon: Scale },
  { key: 'feed', label: '사료 급이', icon: Wheat },
  { key: 'outliers', label: '이상치 확인', icon: ClipboardList },
  { key: 'cost', label: '사료단가 분석', icon: TrendingUp },
  { key: 'charts', label: '그래프 분석', icon: LineChart },
  { key: 'report', label: '보고서 출력', icon: FileText },
];

interface SidebarProps {
  active: ViewKey;
  onChange: (key: ViewKey) => void;
}

export function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <BarChart3 size={26} />
        <div>
          <strong>자돈 분석</strong>
          <span>Weight & Feed</span>
        </div>
      </div>
      <nav>
        {items.map(({ key, label, icon: Icon }) => (
          <button key={key} className={active === key ? 'active' : ''} onClick={() => onChange(key)} title={label}>
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
