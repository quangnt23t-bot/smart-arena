import React from 'react';
import {
  Award,
  BatteryCharging,
  Bot,
  Compass,
  Cpu,
  Crown,
  Database,
  Radio,
  Shield,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ItemRarity } from '../types/game';

export const RARITY_STYLES: Record<
  ItemRarity,
  { border: string; text: string; bg: string }
> = {
  Common: {
    border: 'border-slate-600/50',
    text: 'text-slate-300',
    bg: 'bg-slate-800/70',
  },
  Uncommon: {
    border: 'border-emerald-500/45',
    text: 'text-emerald-400',
    bg: 'bg-emerald-950/40',
  },
  Rare: {
    border: 'border-cyan-500/50',
    text: 'text-cyan-300',
    bg: 'bg-cyan-950/40',
  },
  Epic: {
    border: 'border-blue-500/55',
    text: 'text-blue-300',
    bg: 'bg-blue-950/40',
  },
  Legendary: {
    border: 'border-amber-500/60',
    text: 'text-amber-300',
    bg: 'bg-amber-950/40',
  },
  Prototype: {
    border: 'border-rose-500/60',
    text: 'text-rose-300',
    bg: 'bg-rose-950/40',
  },
};

export const ItemIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'Shield':
      return <Shield className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Radio':
      return <Radio className={className} />;
    case 'Bot':
      return <Bot className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'BatteryCharging':
      return <BatteryCharging className={className} />;
    case 'Crown':
      return <Crown className={className} />;
    default:
      return <Cpu className={className} />;
  }
};
