import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}

export function ChartCard({ title, description, children, wide }: ChartCardProps) {
  return (
    <section className={`chart-card ${wide ? 'wide' : ''}`}>
      <div className="section-head compact">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
