import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Medal,
  Trophy,
} from 'lucide-react';
import { ItemIcon } from '../components/ItemIcon';
import { RankInsignia } from '../components/RankInsignia';
import { useFirebase } from '../context/FirebaseContext';
import { useGame } from '../context/GameContext';
import { OFFICER_CLASSES, RANKS, RIVAL_OFFICERS } from '../data/initialData';
import { LeaderboardMember } from '../types/game';

type RecordsTab = 'achievements' | 'streak' | 'leaderboard';
type SortMetric =
  | 'level'
  | 'exp'
  | 'operationsCompleted'
  | 'trainingMinutes'
  | 'quizScore'
  | 'campaignProgress';

export const RecordsPage: React.FC = () => {
  const { state, currentRank } = useGame();
  const { user, cloudLeaderboard } = useFirebase();
  const [tab, setTab] = useState<RecordsTab>('achievements');
  const [achFilter, setAchFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');
  const [sortMetric, setSortMetric] = useState<SortMetric>('level');

  const { player, achievements, campaigns } = state;

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const filteredAchievements = useMemo(() => {
    return achievements.filter((a) => {
      if (achFilter === 'UNLOCKED') return a.unlocked;
      if (achFilter === 'LOCKED') return !a.unlocked;
      return true;
    });
  }, [achFilter, achievements]);

  // Build last 28 days for Training Streak Calendar
  const calendarDays = useMemo(() => {
    const activeSet = new Set(player.trainingDates);
    const days: Array<{ date: string; label: string; active: boolean; isToday: boolean }> = [];
    const todayStr = new Date().toISOString().slice(0, 10);
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        date: iso,
        label: `${d.getDate()}/${d.getMonth() + 1}`,
        active: activeSet.has(iso),
        isToday: iso === todayStr,
      });
    }
    return days;
  }, [player.trainingDates]);

  // Merge live player metrics with RIVAL_OFFICERS
  const leaderboardRows = useMemo(() => {
    const totalCampaignMissions = campaigns.reduce((acc, c) => acc + c.missions.length, 0);
    const doneCampaignMissions = campaigns.reduce(
      (acc, c) => acc + c.missions.filter((m) => m.completed).length,
      0
    );
    const campaignProgress = Math.round(
      (doneCampaignMissions / Math.max(1, totalCampaignMissions)) * 100
    );
    const quizScore =
      player.questionsAnswered > 0
        ? Math.round((player.correctAnswers / player.questionsAnswered) * 100)
        : 0;

    const playerRow: LeaderboardMember = {
      id: 'player_self',
      callsign: player.callsign,
      avatar: player.avatar,
      rankId: player.rankId,
      classId: player.classId,
      level: player.level,
      exp: player.exp,
      operationsCompleted: player.missionsCompleted,
      trainingMinutes: player.trainingMinutes,
      quizScore,
      campaignProgress,
      isPlayer: true,
    };

    const cloudPeers = cloudLeaderboard.filter((entry) => entry.id !== user?.uid);
    const all = [playerRow, ...cloudPeers, ...RIVAL_OFFICERS];
    return all.sort((a, b) => {
      if (sortMetric === 'level' && b.level === a.level) {
        return b.exp - a.exp;
      }
      return b[sortMetric] - a[sortMetric];
    });
  }, [campaigns, cloudLeaderboard, player, sortMetric, user?.uid]);

  const playerPosition = leaderboardRows.findIndex((r) => r.isPlayer) + 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-500 uppercase tracking-widest">
            OFFICER COMMENDATIONS & GLOBAL RANKINGS
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            RECORDS & ACHIEVEMENTS
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Theo dõi 10 huy chương thành tựu NEXUS, chuỗi ngày rèn luyện và bảng xếp hạng Sĩ quan toàn cầu.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">BADGES</div>
            <div className="font-mono text-lg font-bold text-amber-400 tabular-nums">
              {unlockedCount}/{achievements.length}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">STREAK</div>
            <div className="font-mono text-lg font-bold text-cyan-400 tabular-nums">
              {player.streak}d
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">GLOBAL</div>
            <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
              #{playerPosition}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'achievements' as const, label: 'Achievements (10)', icon: Award },
          { id: 'streak' as const, label: 'Training Streak', icon: Flame },
          { id: 'leaderboard' as const, label: 'Global Leaderboard', icon: Trophy },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-display font-semibold tracking-wider border transition-colors whitespace-nowrap ${
                active
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : 'bg-white dark:bg-[#0B1221] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-cyan-500/20 hover:border-cyan-400/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACHIEVEMENTS */}
      {tab === 'achievements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'UNLOCKED', 'LOCKED'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAchFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  achFilter === f
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                    : 'bg-white dark:bg-[#0B1221] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-cyan-500/15'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAchievements.map((ach) => {
              const pct = Math.min(100, Math.round((ach.progress / ach.target) * 100));
              return (
                <div
                  key={ach.id}
                  className={`rounded-xl p-5 border transition-colors ${
                    ach.unlocked
                      ? 'bg-amber-500/10 border-amber-400/40'
                      : 'bg-white dark:bg-[#0B1221] border-slate-200 dark:border-cyan-500/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${
                          ach.unlocked
                            ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                            : 'bg-slate-100 dark:bg-[#060A12] border-slate-200 dark:border-cyan-500/20 text-cyan-400'
                        }`}
                      >
                        <ItemIcon name={ach.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {ach.name}
                          </h3>
                          {ach.unlocked ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {ach.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right font-mono text-[11px] shrink-0">
                      <div className="text-cyan-400 font-bold">+{ach.rewardExp} EXP</div>
                      <div className="text-amber-400">+{ach.rewardCredits} Cr</div>
                      <div className="text-emerald-400">+{ach.rewardRp} RP</div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-500">TIẾN ĐỘ</span>
                      <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                        {ach.progress} / {ach.target} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          ach.unlocked ? 'bg-amber-400' : 'bg-cyan-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: TRAINING STREAK */}
      {tab === 'streak' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Lịch Huấn luyện 28 Ngày gần nhất
                </h2>
              </div>
              <span className="text-xs font-mono text-cyan-400 tabular-nums">
                {player.trainingDates.length} ngày đã kích hoạt
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day) => (
                <div
                  key={day.date}
                  title={day.date}
                  className={`rounded-lg p-2.5 border text-center transition-colors ${
                    day.active
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                      : 'bg-slate-50 dark:bg-[#060A12] border-slate-200 dark:border-cyan-500/15 text-slate-500'
                  } ${day.isToday ? 'ring-1 ring-amber-400' : ''}`}
                >
                  <div className="font-mono text-[11px] font-bold tabular-nums">
                    {day.label}
                  </div>
                  <div className="text-[10px] font-mono mt-1">
                    {day.active ? 'ACTIVE' : '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Thống kê Kỷ luật
            </h2>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15">
                <span className="text-slate-500">CHUỖI HIỆN TẠI</span>
                <span className="text-amber-400 font-bold tabular-nums">
                  {player.streak} ngày
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15">
                <span className="text-slate-500">CHUỖI DÀI NHẤT</span>
                <span className="text-cyan-400 font-bold tabular-nums">
                  {player.longestStreak} ngày
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15">
                <span className="text-slate-500">TỔNG PHÚT HỌC</span>
                <span className="text-emerald-400 font-bold tabular-nums">
                  {player.trainingMinutes} phút
                </span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15">
                <span className="text-slate-500">ĐIỂM KỶ LUẬT</span>
                <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                  {player.discipline}
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/25 p-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Hoàn thành ít nhất 1 Lesson, 1 Quiz hoặc 1 phiên Focus Timer mỗi ngày tại Training Center để duy trì Training Streak và tích lũy tiến độ nhiệm vụ WEEKLY.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LEADERBOARD */}
      {tab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'level' as const, label: 'Level' },
                { id: 'exp' as const, label: 'EXP' },
                { id: 'operationsCompleted' as const, label: 'Operations' },
                { id: 'trainingMinutes' as const, label: 'Training Time' },
                { id: 'quizScore' as const, label: 'Quiz Score' },
                { id: 'campaignProgress' as const, label: 'Campaign %' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSortMetric(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    sortMetric === m.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-white dark:bg-[#0B1221] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-cyan-500/15'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-slate-500">
              Vị trí hiện tại của {player.callsign}:{' '}
              <span className="text-cyan-400 font-bold">
                #{playerPosition} ({currentRank.name})
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#080D18] text-slate-500 font-mono border-b border-slate-200 dark:border-cyan-500/20">
                  <tr>
                    <th className="py-3 px-4">HẠNG</th>
                    <th className="py-3 px-4">SĨ QUAN</th>
                    <th className="py-3 px-4">QUÂN HÀM & CLASS</th>
                    <th className="py-3 px-4">LEVEL</th>
                    <th className="py-3 px-4">OPERATIONS</th>
                    <th className="py-3 px-4">TRAINING</th>
                    <th className="py-3 px-4">QUIZ</th>
                    <th className="py-3 px-4">CAMPAIGN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-cyan-500/10">
                  {leaderboardRows.map((member, index) => {
                    const rankDef =
                      RANKS.find((r) => r.id === member.rankId) || RANKS[0];
                    const clsDef = OFFICER_CLASSES.find((c) => c.id === member.classId);
                    const pos = index + 1;

                    return (
                      <tr
                        key={member.id}
                        className={
                          member.isPlayer
                            ? 'bg-cyan-500/10'
                            : 'hover:bg-slate-50 dark:hover:bg-white/5'
                        }
                      >
                        <td className="py-3 px-4 font-mono font-bold tabular-nums">
                          {pos === 1 ? (
                            <span className="inline-flex items-center gap-1 text-amber-400">
                              <Crown className="w-4 h-4" /> #1
                            </span>
                          ) : pos <= 3 ? (
                            <span className="inline-flex items-center gap-1 text-cyan-400">
                              <Medal className="w-3.5 h-3.5" /> #{pos}
                            </span>
                          ) : (
                            <span className="text-slate-500">#{pos}</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={member.avatar}
                              alt={member.callsign}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-lg object-cover border border-cyan-400/40"
                            />
                            <div>
                              <div className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                <span>{member.callsign}</span>
                                {member.isPlayer && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 font-bold">
                                    YOU
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                                {member.exp} EXP
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <RankInsignia order={rankDef.order} size="sm" />
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {rankDef.name}
                              </div>
                              <div className="text-[11px] font-mono text-cyan-400">
                                {clsDef?.name}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          Lv.{member.level}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">
                          {member.operationsCompleted}
                        </td>
                        <td className="py-3 px-4 font-mono text-cyan-400 tabular-nums">
                          {member.trainingMinutes}m
                        </td>
                        <td className="py-3 px-4 font-mono text-emerald-400 tabular-nums">
                          {member.quizScore}%
                        </td>
                        <td className="py-3 px-4 font-mono text-amber-400 tabular-nums">
                          {member.campaignProgress}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
