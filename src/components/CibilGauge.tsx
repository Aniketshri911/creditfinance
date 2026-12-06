"use client";

export function CibilGauge({ score }: { score: number }) {
  const min = 300;
  const max = 900;
  const clamped = Math.max(min, Math.min(max, score));
  const pct = (clamped - min) / (max - min);
  const angle = -90 + pct * 180; // -90deg to +90deg

  let color = "#ef4444";
  let label = "Needs Improvement";
  if (clamped >= 760) {
    color = "#00A86B";
    label = "Excellent";
  } else if (clamped >= 710) {
    color = "#0B5FFF";
    label = "Good";
  } else if (clamped >= 650) {
    color = "#f59e0b";
    label = "Fair";
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 240 140" className="w-64 h-36 overflow-visible">
        <defs>
          <linearGradient id="cibilArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#0B5FFF" />
            <stop offset="100%" stopColor="#00A86B" />
          </linearGradient>
        </defs>

        {/* Background Track */}
        <path
          d="M 20 120 A 100 100 0 0 1 220 120"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Colored Arc */}
        <path
          d="M 20 120 A 100 100 0 0 1 220 120"
          fill="none"
          stroke="url(#cibilArcGrad)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Needle */}
        <g transform={`translate(120, 120) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-78" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="7" fill="#0f172a" />
          <circle cx="0" cy="0" r="3" fill="#ffffff" />
        </g>

        <text x="16" y="138" fontSize="11" fill="#64748b" fontWeight="600">
          300
        </text>
        <text x="206" y="138" fontSize="11" fill="#64748b" fontWeight="600">
          900
        </text>
      </svg>

      <div className="-mt-4 text-center">
        <div className="text-4xl font-extrabold tracking-tight text-slate-900">{clamped}</div>
        <span
          className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {label} Credit Score
        </span>
      </div>
    </div>
  );
}
