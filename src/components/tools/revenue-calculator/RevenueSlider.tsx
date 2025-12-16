'use client';

import { useCallback } from 'react';

interface RevenueSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  formatValue?: (value: number) => string;
  suffix?: string;
  description?: string;
}

export function RevenueSlider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  formatValue,
  suffix,
  description,
}: RevenueSliderProps) {
  const displayValue = formatValue ? formatValue(value) : value.toString();
  const percentage = ((value - min) / (max - min)) * 100;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value));
    },
    [onChange]
  );

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <label className="text-sm font-medium text-zinc-300">{label}</label>
        <span className="text-sm font-semibold text-cyan-400">
          {displayValue}
          {suffix}
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer slider-thumb"
          style={{
            background: `linear-gradient(to right, rgb(6 182 212) 0%, rgb(6 182 212) ${percentage}%, rgb(63 63 70) ${percentage}%, rgb(63 63 70) 100%)`,
          }}
        />
      </div>

      {description && (
        <p className="text-xs text-zinc-500">{description}</p>
      )}

      <style jsx>{`
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #06b6d4;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
        }

        input[type='range']::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #06b6d4;
          cursor: pointer;
          border: 2px solid #fff;
          box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
}
