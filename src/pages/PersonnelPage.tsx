import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Lock, MessageSquare, Shield, UserCheck, Users } from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { RankInsignia } from '../components/RankInsignia';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { useGame } from '../context/GameContext';
import {
  AVATAR_OPTIONS,
  NPC_OFFICERS,
  OFFICER_CLASSES,
  RANKS,
} from '../data/initialData';

export const PersonnelPage: React.FC = () => {
  const { state, currentRank, updateOfficerProfile, switchClass, unlockClassSkill } = useGame();
  const { player } = state;

  const [callsign, setCallsign] = useState(player.callsign);
  const [avatar, setAvatar] = useState(player.avatar);
  const [title, setTitle] = useState(player.title);
  const [npcDialogueIdx, setNpcDialogueIdx] = useState<Record<string, number>>({});

  const activeClass =
    OFFICER_CLASSES.find((c) => c.id === player.classId) || OFFICER_CLASSES[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOfficerProfile({ callsign, avatar, title });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            PERSONNEL MANAGEMENT & RANKS
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Hồ sơ sĩ quan, 6 chuyên ngành Class kèm Skill Tree, lộ trình 11 quân hàm và Ban Chỉ Huy NPC.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <RoleSwitcher />
          <Link
            to="/characters"
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase flex items-center gap-1.5"
          >
            <Users className="w-4 h-4" /> CHARACTER SELECTOR (16)
          </Link>
        </div>
      </div>

      {/* Officer Profile + Active Class Skill Tree */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSave}
          className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-cyan-500/25 space-y-4"
        >
          <div className="flex items-center gap-4">
            <AvatarBadge
              src={avatar}
              alt={callsign}
              customization={player.avatarCustomization}
              size="lg"
            />
            <div>
              <div className="text-xs font-mono text-cyan-400">
                {currentRank.name.toUpperCase()} · LEVEL {player.level}
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {player.callsign}
              </h2>
              <div className="text-xs font-mono text-slate-400">
                Training Score: {player.trainingScore} · Intel: {player.intelligenceScore} · Discipline: {player.discipline}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">CALLSIGN</label>
              <input
                type="text"
                value={callsign}
                onChange={(e) => setCallsign(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-white/15 text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">CLEARANCE TITLE</label>
              <select
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-white/15 text-sm"
              >
                {player.unlockedTitles.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2">AVATAR UNIT</label>
            <div className="flex flex-wrap gap-3">
              {AVATAR_OPTIONS.map((av) => {
                const unlocked = player.unlockedAvatars.includes(av.src);
                return (
                  <button
                    key={av.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setAvatar(av.src)}
                    className={`relative rounded-xl overflow-hidden border-2 ${
                      avatar === av.src
                        ? 'border-cyan-400 scale-105'
                        : unlocked
                          ? 'border-transparent opacity-80'
                          : 'border-transparent opacity-35 cursor-not-allowed'
                    }`}
                  >
                    <img src={av.src} alt={av.label} referrerPolicy="no-referrer" className="w-12 h-12 object-cover" />
                    {!unlocked && (
                      <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5 text-slate-300" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4" /> UPDATE PROFILE
          </button>
        </form>

        {/* Active Class Skill Tree */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-cyan-500/25 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-cyan-400">ACTIVE CLASS SKILL TREE</div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {activeClass.name} — {activeClass.roleTitle}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-400">
              {player.skillPoints} SP AVAILABLE
            </span>
          </div>

          <div className="text-xs text-amber-400 font-mono">
            Passive Bonus: {activeClass.passiveBonus}
          </div>

          <div className="space-y-2.5">
            {activeClass.skills.map((sk) => {
              const unlocked = player.unlockedClassSkills.includes(sk.id);
              return (
                <div
                  key={sk.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-white/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{sk.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{sk.effect}</div>
                  </div>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 font-bold shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> ACTIVE
                    </span>
                  ) : (
                    <button
                      disabled={player.skillPoints < sk.cost}
                      onClick={() => unlockClassSkill(sk.id, sk.cost)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-mono text-xs font-bold shrink-0"
                    >
                      Unlock ({sk.cost} SP)
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-xs font-mono text-slate-400 pt-1">
            Class Mission: {activeClass.classMissionTitle} · Achievement: {activeClass.classAchievementTitle}
          </div>
        </div>
      </div>

      {/* 6 Officer Classes Switcher */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span>CHỌN CHUYÊN NGÀNH SĨ QUAN (6 CLASSES)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OFFICER_CLASSES.map((cls) => {
            const isCurrent = cls.id === player.classId;
            return (
              <div
                key={cls.id}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'bg-cyan-500/10 border-cyan-400/60'
                    : 'bg-slate-50 dark:bg-[#060A12] border-white/10'
                }`}
              >
                <div>
                  <div className="text-xs font-mono text-cyan-400">{cls.roleTitle}</div>
                  <div className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {cls.name}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">{cls.description}</p>
                  <div className="text-xs font-mono text-amber-400 mt-2">{cls.passiveBonus}</div>
                </div>
                {isCurrent ? (
                  <span className="text-xs font-mono font-bold text-emerald-400">ACTIVE CLASS</span>
                ) : (
                  <button
                    onClick={() => switchClass(cls.id)}
                    className="py-1.5 px-3 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-300 text-xs font-mono font-bold border border-cyan-500/35"
                  >
                    SWITCH TO {cls.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 11-Tier Rank Progression Ladder */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          <span>HỆ THỐNG 11 QUÂN HÀM NEXUS (RANK PROGRESSION)</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RANKS.map((r) => {
            const achieved = currentRank.order >= r.order;
            const isCurrent = currentRank.id === r.id;
            return (
              <div
                key={r.id}
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  isCurrent
                    ? 'bg-amber-500/10 border-amber-400/60'
                    : achieved
                      ? 'bg-cyan-500/5 border-cyan-500/30'
                      : 'bg-slate-50 dark:bg-[#060A12] border-white/10 opacity-70'
                }`}
              >
                <RankInsignia order={r.order} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-mono text-slate-400">TIER {r.order}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{r.name}</div>
                  <div className="text-[11px] font-mono text-cyan-400 mt-1">
                    Lv.{r.requiredLevel} · {r.requiredMissions} Ops · {r.requiredTrainingMinutes}m
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5 Command Staff NPCs */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <span>BAN CHỈ HUY & AI CORE NEXUS (5 NPCs)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {NPC_OFFICERS.map((npc) => {
            const idx = (npcDialogueIdx[npc.id] || 0) % npc.dialogues.length;
            return (
              <div
                key={npc.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-white/10 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={npc.avatar}
                      alt={npc.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover border border-cyan-500/40"
                    />
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{npc.name}</div>
                      <div className="text-[11px] font-mono text-cyan-400">{npc.role}</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 italic">{npc.personality}</div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-white/5 p-3 rounded-lg border border-white/5">
                    "{npc.dialogues[idx]}"
                  </p>
                </div>

                {npc.dialogues.length > 1 && (
                  <button
                    onClick={() =>
                      setNpcDialogueIdx((prev) => ({
                        ...prev,
                        [npc.id]: (prev[npc.id] || 0) + 1,
                      }))
                    }
                    className="text-xs font-mono text-cyan-400 hover:underline text-left"
                  >
                    Hội thoại tiếp theo →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
