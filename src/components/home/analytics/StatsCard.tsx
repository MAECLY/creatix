'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}

export default function StatsCard({ title, value, subtitle, icon }: StatsCardProps) {
  return (
    <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-zinc-700/50 hover:border-zinc-600/50 transition-all hover:scale-[1.02] hover:shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-zinc-400 text-xs sm:text-sm font-medium truncate">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            {value}
          </p>
          {subtitle && <p className="text-zinc-500 text-xs sm:text-sm mt-0.5 sm:mt-1 truncate">{subtitle}</p>}
        </div>
        {icon && <div className="text-zinc-500 flex-shrink-0">{icon}</div>}
      </div>
    </div>
  );
}
