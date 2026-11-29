import React from 'react';
import {
  AVATAR_BACKGROUNDS,
  AVATAR_EMBLEMS,
  AVATAR_FRAMES,
} from '../data/characters';
import { AvatarCustomization } from '../types/game';

interface AvatarBadgeProps {
  src: string;
  alt: string;
  customization?: AvatarCustomization;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  xs: 'w-8 h-8 rounded-lg',
  sm: 'w-9 h-9 rounded-lg',
  md: 'w-12 h-12 rounded-xl',
  lg: 'w-16 h-16 rounded-xl',
  xl: 'w-20 h-20 rounded-2xl',
};

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  src,
  alt,
  customization,
  size = 'md',
  className = '',
}) => {
  const bgCls =
    AVATAR_BACKGROUNDS.find((b) => b.id === customization?.backgroundId)?.cls ||
    'bg-[#081224]';
  const frameCls =
    AVATAR_FRAMES.find((f) => f.id === customization?.frameId)?.cls ||
    'border-cyan-400/60';
  const emblem = AVATAR_EMBLEMS.find((e) => e.id === customization?.emblemId);

  return (
    <div
      className={`relative shrink-0 overflow-hidden border-2 ${SIZE_CLASSES[size]} ${bgCls} ${frameCls} ${className}`}
    >
      <img
        src={customization?.portraitSrc || src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
      {emblem && emblem.id !== 'none' && (
        <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-black/85 border border-cyan-400/50 text-[8px] font-mono font-bold text-cyan-300 leading-tight">
          {emblem.code}
        </span>
      )}
    </div>
  );
};
