import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Calendar,
  Cpu,
  Flame,
  Flag,
  MapPin,
  Shield,
  Target,
  Users,
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { RankInsignia } from '../components/RankInsignia';
import { useGame } from '../context/GameContext';
import { BASE_SUBJECTS, EDUCATION_LEVEL_META } from '../data/academyData';
import { CHARACTER_ROSTER } from '../data/characters';
import {
  NEXUS_HQ_IMAGE,
  NEXUS_MAP_IMAGE,
  OFFICER_CLASSES,
} from '../data/initialData';
import { expRequiredForLevel } from '../utils/exp';

export const CommandCenterPage: React.FC = () => {
  const {
    state,
    currentRank,
    nextRank,
    expBonusPercent,
    claimOperationReward,
    exploreRegion,
  } = useGame();
  const navigate = useNavigate();

  const { player, operations, campaigns, modules, techNodes, achievements, records, regions } =
    state;
  const classInfo = OFFICER_CLASSES.find((c) => c.id === player.classId);
  const activeCharacter = CHARACTER_ROSTER.find((c) => c.id === player.characterId);
  const eduLabel =
    EDUCATION_LEVEL_META.find((e) => e.id === player.educationLevel)?.shortLabel ||
    player.educationLevel;
  const allSubjects = [...BASE_SUBJECTS, ...state.customSubjects];
  const currentSubjectName =
    allSubjects.find((s) => s.id === player.currentSubjectId)?.name || 'Mathematics';
  const upcomingPeriodic = state.periodicAssessments.find((p) => p.published);

  const reqExp = expRequiredForLevel(player.level);
  const expPct = Math.min(100, Math.round((player.exp / reqExp) * 100));

  const currentOp =
    operations.find((o) => o.status === 'completed') ||
    operations.find((o) => o.status === 'active');
  const dailyOps = operations.filter((o) => o.category === 'Daily').slice(0, 4);
  const weeklyOps = operations.filter((o) => o.category === 'Weekly').slice(0, 3);
  const activeCampaign =
    campaigns.find((c) => c.unlocked && c.missions.some((m) => !m.claimed)) || campaigns[0];
  const campDone = activeCampaign.missions.filter((m) => m.completed).length;
  const avgMastery = Math.round(
    modules.reduce((acc, m) => acc + m.mastery, 0) / Math.max(1, modules.length)
  );
  const unlockedTech = techNodes.filter((t) => t.unlocked).length;
  const unlockedAch = achievements.filter((a) => a.unlocked);

  // Deterministic AI Core NEXUS tactical recommendation
  const aiGuidance = currentOp?.status === 'completed'
    ? `Operation ${currentOp.codename} đã đạt 100% chỉ tiêu. Khuyến nghị nhận thưởng ngay để tăng tốc thăng cấp quân hàm.`
    : player.trainingMinutes < 15
      ? `Recruit ${player.callsign}, hãy bắt đầu với Training Center để tích lũy 15 phút học đầu tiên và kích hoạt chuỗi nhiệm vụ OPERATION ZERO.`
      : player.researchPoints >= 15 && unlockedTech === 0
        ? `Bạn đang sở hữu ${player.researchPoints} RP. Truy cập Technology Tree để mở khóa "Quantum Indexing I" (+8% EXP).`
        : `Trạng thái hệ thống NOMINAL. Tiếp tục chạy Tactical Simulation hoặc chạm trán Boss DATA TITAN để thu thập Research Points.`;

  return (
    <div className="space-y-6">
      {/* Orbital Command Hero HUD */}
      <section className="relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-[#0A111F]">
        <div className="absolute inset-0">
          <img
            src={NEXUS_HQ_IMAGE}
            alt="NEXUS Orbital Command HQ"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060A12] via-[#060A12]/88 to-[#060A12]/50" />
        </div>

        <div className="relative p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1 min-w-0">
            <Link to="/characters" title="Đổi Nhân vật & Tùy chỉnh Avatar">
              <AvatarBadge
                src={player.avatar}
                alt={player.callsign}
                customization={player.avatarCustomization}
                size="xl"
              />
            </Link>
            <div className="flex-1 min-w-0 w-full">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-300">
                <span>YEAR 2189</span>
                <span className="text-slate-500">·</span>
                <span>{activeCharacter?.name || 'OPERATIVE'}</span>
                <span className="text-slate-500">·</span>
                <span>{classInfo?.name}</span>
                <span className="text-slate-500">·</span>
                <span className="text-amber-300">
                  {eduLabel} ({player.grade}) · {currentSubjectName}
                </span>
              </div>

              <div className="flex items-center gap-3 mt-1">
                <RankInsignia order={currentRank.order} size="sm" />
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide truncate">
                  {player.callsign}
                </h1>
                <span className="font-mono text-sm text-amber-400 font-bold">
                  {currentRank.name}
                </span>
              </div>

              {/* EXP Progress */}
              <div className="mt-4 max-w-xl">
                <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-1">
                  <span>LEVEL {player.level} · EXP BONUS +{expBonusPercent}%</span>
                  <span className="tabular-nums">
                    {player.exp} / {reqExp} ({expPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                    style={{ width: `${expPct}%` }}
                  />
                </div>
                {nextRank && (
                  <div className="text-[11px] font-mono text-slate-400 mt-1.5">
                    Thăng hàm kế tiếp: {nextRank.name} (Yêu cầu Lv.{nextRank.requiredLevel} ·{' '}
                    {nextRank.requiredMissions} Missions · {nextRank.requiredTrainingMinutes}p Training)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Primary Tactical Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => navigate('/training')}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>ENTER TRAINING CENTER</span>
            </button>
            <button
              onClick={() => navigate('/periodic')}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-display font-bold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              <span>PERIODIC ASSESSMENT</span>
            </button>
            <button
              onClick={() => navigate('/characters')}
              className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 font-display font-semibold text-xs tracking-wider border border-white/15 flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Users className="w-4 h-4" />
              <span>CHARACTER & AVATAR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Personnel Status & KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>TRAINING PROGRESS</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {avgMastery}% Mastery
          </div>
          <div className="text-xs font-mono text-slate-400 mt-1">
            {player.trainingMinutes} phút tích lũy
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>MISSION PROGRESS</span>
            <Target className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {player.missionsCompleted} Ops
          </div>
          <div className="text-xs font-mono text-slate-400 mt-1">
            {player.bossesDefeated} Boss đã vô hiệu hóa
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>PERSONNEL & STREAK</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {player.streak} ngày
          </div>
          <div className="text-xs font-mono text-slate-400 mt-1">
            Intel Score: {player.intelligenceScore} · Disc: {player.discipline}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>TECH & ACHIEVEMENTS</span>
            <Cpu className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {unlockedTech}/{techNodes.length} Tech
          </div>
          <div className="text-xs font-mono text-slate-400 mt-1">
            {unlockedAch.length}/{achievements.length} Achievements
          </div>
        </div>
      </section>

      {/* AI Assistant Briefing */}
      <section className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-mono font-bold text-cyan-400">
            AI CORE NEXUS · TACTICAL ADVISORY
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{aiGuidance}</p>
        </div>
      </section>

      {/* Main Tactical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Current Operation, Campaign, Daily/Weekly, Tactical Map */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Operation & Current Campaign */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentOp && (
              <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-cyan-500/25 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                    <span>CURRENT OPERATION</span>
                    <span>{currentOp.difficulty}</span>
                  </div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
                    {currentOp.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {currentOp.objective}
                  </p>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-400">{currentOp.codename}</span>
                    <span className="tabular-nums">
                      {currentOp.progress}/{currentOp.target}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400"
                      style={{
                        width: `${Math.min(100, Math.round((currentOp.progress / currentOp.target) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="mt-3 flex justify-end">
                    {currentOp.status === 'completed' ? (
                      <button
                        onClick={() => claimOperationReward(currentOp.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                      >
                        Claim Reward
                      </button>
                    ) : (
                      <Link to="/operations" className="text-xs font-mono text-cyan-400 hover:underline">
                        Mở Operations →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                  <span>CURRENT CAMPAIGN</span>
                  <Flag className="w-3.5 h-3.5" />
                </div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
                  {activeCampaign.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeCampaign.focusArea}
                </p>
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-400">{activeCampaign.code}</span>
                  <span className="tabular-nums">
                    {campDone}/{activeCampaign.missions.length} Missions
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400"
                    style={{
                      width: `${Math.round(
                        (campDone / Math.max(1, activeCampaign.missions.length)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <div className="mt-3 flex justify-end">
                  <Link to="/campaigns" className="text-xs font-mono text-cyan-400 hover:underline">
                    Chi tiết chiến dịch →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Assignments & Weekly Objectives */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white">
                DAILY ASSIGNMENTS & WEEKLY OBJECTIVES
              </h2>
              <Link to="/operations" className="text-xs font-mono text-cyan-400 hover:underline">
                Xem tất cả ({operations.length})
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-white/5">
              {[...dailyOps, ...weeklyOps].map((op) => {
                const pct = Math.min(100, Math.round((op.progress / op.target) * 100));
                return (
                  <div key={op.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        <span className="font-mono text-cyan-400 mr-2">{op.category}</span>
                        {op.title}
                      </div>
                      <div className="mt-1 flex items-center gap-3">
                        <div className="flex-1 max-w-xs h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-cyan-400" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {op.progress}/{op.target}
                        </span>
                      </div>
                    </div>
                    {op.status === 'completed' ? (
                      <button
                        onClick={() => claimOperationReward(op.id)}
                        className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shrink-0"
                      >
                        Nhận
                      </button>
                    ) : op.status === 'claimed' ? (
                      <span className="text-xs font-mono text-emerald-400 shrink-0">CLAIMED</span>
                    ) : (
                      <span className="text-xs font-mono text-slate-400 shrink-0">+{op.rewardExp} EXP</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Holographic Tactical Map Preview */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white">
                TACTICAL SATELLITE MAP
              </h2>
              <Link to="/operations?view=map" className="text-xs font-mono text-cyan-400 hover:underline">
                Mở bản đồ đầy đủ →
              </Link>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-cyan-500/30 h-56 bg-[#070B14]">
              <img
                src={NEXUS_MAP_IMAGE}
                alt="NEXUS Tactical Map"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85"
              />
              {regions.map((r) => (
                <button
                  key={r.id}
                  onClick={() => (r.unlocked ? exploreRegion(r.id) : navigate('/operations?view=map'))}
                  style={{ left: `${r.mapX}%`, top: `${r.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                  title={`${r.name} (${r.progress}%)`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                      r.unlocked
                        ? 'bg-cyan-500/90 border-white text-slate-950'
                        : 'bg-slate-900/90 border-slate-600 text-slate-400'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <span className="mt-0.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-cyan-200 whitespace-nowrap">
                    {r.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Upcoming Periodic Exam, Tech Tree Preview, Recent Achievements, Recent Records */}
        <div className="space-y-6">
          {upcomingPeriodic && (
            <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-amber-400/35 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  <span>UPCOMING PERIODIC EXAM</span>
                </h2>
                <Link to="/periodic" className="text-xs font-mono text-amber-400 hover:underline">
                  Mở lịch thi →
                </Link>
              </div>
              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 space-y-1">
                <div className="text-[11px] font-mono text-cyan-400">
                  {upcomingPeriodic.assessmentId} · {upcomingPeriodic.className}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {upcomingPeriodic.name}
                </div>
                <div className="text-xs font-mono text-slate-400">
                  {upcomingPeriodic.date} · {upcomingPeriodic.durationMinutes} phút · {upcomingPeriodic.subject}
                </div>
              </div>
            </div>
          )}

          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>TECHNOLOGY PREVIEW</span>
              </h2>
              <Link to="/technology" className="text-xs font-mono text-cyan-400 hover:underline">
                Tech Tree →
              </Link>
            </div>
            <div className="space-y-2.5">
              {techNodes.slice(0, 4).map((node) => (
                <div
                  key={node.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {node.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      {node.branch} · {node.rewardLabel}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-bold shrink-0 ${
                      node.unlocked ? 'text-emerald-400' : 'text-cyan-400'
                    }`}
                  >
                    {node.unlocked ? 'ACTIVE' : `${node.costRp} RP`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>ACHIEVEMENTS</span>
              </h2>
              <Link to="/records" className="text-xs font-mono text-cyan-400 hover:underline">
                Records →
              </Link>
            </div>
            <div className="space-y-2.5">
              {achievements.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between text-xs gap-2">
                  <span
                    className={`font-medium truncate ${
                      a.unlocked ? 'text-amber-400' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {a.name}
                  </span>
                  <span className="font-mono text-slate-400 shrink-0 tabular-nums">
                    {a.unlocked ? 'UNLOCKED' : `${a.progress}/${a.target}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-3">
            <h2 className="font-display text-sm font-bold tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>RECENT RECORDS</span>
            </h2>
            <div className="space-y-2.5">
              {records.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="text-xs border-b border-slate-100 dark:border-white/5 pb-2 last:border-0 last:pb-0"
                >
                  <div className="font-mono text-[10px] text-cyan-400">{r.category}</div>
                  <div className="text-slate-700 dark:text-slate-300 mt-0.5">{r.summary}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
