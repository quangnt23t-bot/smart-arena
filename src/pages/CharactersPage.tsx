import React from 'react';
import { Shield, Users } from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { CharacterSelectorPanel } from '../components/CharacterSelectorPanel';
import { useGame } from '../context/GameContext';
import { CHARACTER_ROSTER } from '../data/characters';

export const CharactersPage: React.FC = () => {
  const { state, currentRank } = useGame();
  const activeChar = CHARACTER_ROSTER.find((c) => c.id === state.player.characterId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarBadge
            src={state.player.avatar}
            alt={state.player.callsign}
            customization={state.player.avatarCustomization}
            size="lg"
          />
          <div>
            <div className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>NEXUS PERSONNEL DATABASE // 16 TACTICAL CHARACTERS</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              CHARACTER & AVATAR SELECTOR
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Nhân vật đang kích hoạt:{' '}
              <strong className="text-cyan-300">{activeChar?.name || 'CUSTOM'}</strong> ·{' '}
              {state.player.callsign} · {currentRank.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-xs font-mono text-cyan-300">
          <Shield className="w-4 h-4" />
          <span>
            UNLOCKED: {state.player.unlockedCharacters.length}/{CHARACTER_ROSTER.length} UNITS
          </span>
        </div>
      </div>

      <CharacterSelectorPanel mode="student" />
    </div>
  );
};
