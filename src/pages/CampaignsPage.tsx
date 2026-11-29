import React from 'react';
import { CheckCircle2, Flag, Lock, ShieldCheck } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { RANKS } from '../data/initialData';

export const CampaignsPage: React.FC = () => {
  const { state, claimCampaignMission } = useGame();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
          STRATEGIC CAMPAIGNS
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          6 chiến dịch cốt truyện đưa sĩ quan từ Recruit gia nhập OPERATION ZERO đến cấp độ NEXUS ASCENSION.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {state.campaigns.map((cmp) => {
          const reqRank = RANKS.find((r) => r.order === cmp.requiredRankOrder);
          const doneCount = cmp.missions.filter((m) => m.completed).length;
          const totalCount = cmp.missions.length;
          const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);

          return (
            <div
              key={cmp.id}
              className={`p-6 rounded-2xl border space-y-4 ${
                cmp.unlocked
                  ? 'bg-white dark:bg-[#0B1221] border-cyan-500/30'
                  : 'bg-white/50 dark:bg-[#080D18] border-slate-200 dark:border-white/10 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-cyan-400 font-semibold">
                    {cmp.code} · {cmp.focusArea}
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
                    <Flag className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{cmp.title}</span>
                  </h2>
                </div>
                {cmp.unlocked ? (
                  <span className="font-mono text-xs font-bold text-emerald-400 shrink-0 tabular-nums">
                    {pct}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-400 shrink-0">
                    <Lock className="w-3.5 h-3.5" /> Lv.{cmp.requiredLevel} · {reqRank?.name}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">{cmp.description}</p>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-cyan-400 transition-all" style={{ width: `${pct}%` }} />
              </div>

              {/* Campaign Missions */}
              <div className="space-y-2.5 pt-2">
                {cmp.missions.map((m) => {
                  const mPct = Math.min(100, Math.round((m.progress / m.target) * 100));
                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {m.objective} ·{' '}
                          <span className="font-mono text-amber-400">
                            +{m.rewardExp} EXP · +{m.rewardCredits} CR · +{m.rewardRp} RP
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1 max-w-[160px] h-1 rounded-full bg-slate-800 overflow-hidden">
                            <div className="h-full bg-cyan-400" style={{ width: `${mPct}%` }} />
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                            {m.progress}/{m.target}
                          </span>
                        </div>
                      </div>

                      {!cmp.unlocked ? (
                        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : m.claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 shrink-0">
                          <CheckCircle2 className="w-4 h-4" /> CLAIMED
                        </span>
                      ) : m.completed ? (
                        <button
                          onClick={() => claimCampaignMission(cmp.id, m.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shrink-0"
                        >
                          Nhận thưởng
                        </button>
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
