'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}

export default function StatsCard({ title, value, subtitle, icon }: StatsCardProps) {
  return (
    <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl p-6 border border-zinc-700/50 hover:border-zinc-600/50 transition-all hover:scale-[1.02] hover:shadow-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-zinc-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            {value}
          </p>
          {subtitle && <p className="text-zinc-500 text-sm mt-1">{subtitle}</p>}
        </div>
        {icon && <div className="text-zinc-500">{icon}</div>}
      </div>
    </div>
  );
}
