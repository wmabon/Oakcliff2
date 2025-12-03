import React from 'react';

interface ModuleCardProps {
  title: string;
  subtitle?: string;
  number: string;
  children: React.ReactNode;
  className?: string;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ title, subtitle, number, children, className = "" }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-sm shadow-sm p-6 ${className}`}>
      <div className="flex items-baseline justify-between mb-4 border-b border-gray-100 pb-2">
        <div>
          <h3 className="text-sm font-mono text-gray-500 uppercase tracking-wider">Module {number}</h3>
          <h2 className="text-xl font-serif text-ink font-semibold">{title}</h2>
        </div>
        {subtitle && <span className="text-sm text-gray-400 font-serif italic">{subtitle}</span>}
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
};

export default ModuleCard;
