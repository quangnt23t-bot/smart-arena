import React from 'react';

export const RankInsignia: React.FC<{ order: number; size?: 'sm' | 'md' | 'lg' }> = ({
  order,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const tierColor =
    order >= 9
      ? '#F59E0B' // Amber for Colonel / Commander / Director
      : order >= 5
        ? '#38BDF8' // Electric Cyan-Blue for Senior Officer+
        : '#06B6D4'; // Cyan for Recruit..Officer

  const chevrons = Math.min(4, Math.ceil(order / 3));
  const stars = order >= 8 ? order - 7 : 0;

  return (
    <div
      className={`${dim} rounded-lg bg-[#0B1220] border border-cyan-500/35 flex items-center justify-center shrink-0`}
      title={`Rank Tier ${order}`}
    >
      <svg viewBox="0 0 36 36" className="w-4/5 h-4/5" fill="none">
        <polygon
          points="18,2 33,10 33,26 18,34 3,26 3,10"
          stroke={tierColor}
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />
        {Array.from({ length: chevrons }).map((_, idx) => {
          const y = 24 - idx * 4.5;
          return (
            <polyline
              key={idx}
              points={`10,${y} 18,${y - 4.5} 26,${y}`}
              stroke={tierColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
        {stars > 0 && (
          <circle cx="18" cy="8.5" r="2.2" fill={tierColor} />
        )}
      </svg>
    </div>
  );
};
