import React from 'react';
import { CheckCircle2, Cpu, FlaskConical, Lock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TechBranch } from '../types/game';

const BRANCH_ORDER: TechBranch[] = [
  'COMPUTING',
  'ARTIFICIAL INTELLIGENCE',
  'ENGINEERING',
  'ANALYTICS',
  'COMMUNICATION',
  'MEDICAL SCIENCE',
  'LEADERSHIP',
  'KNOWLEDGE SYSTEM',
];

export const TechnologyPage: React.FC = () => {
  const { state, unlockTechNode } = useGame();
  const discount = state.player.unlockedClassSkills.includes('eng_3') ? 0.85 : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            NEXUS TECHNOLOGY TREE
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Nghiên cứu 8 nhánh công nghệ tương lai bằng Research Points thu thập từ học tập và mô phỏng.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-[#0B1221] border border-cyan-500/35 flex items-center gap-2 text-sm font-mono font-bold text-cyan-300 self-start">
          <FlaskConical className="w-4 h-4 text-cyan-400" />
          <span>{state.player.researchPoints.toLocaleString()} RP AVAILABLE</span>
        </div>
      </div>

      {/* 8-Branch Connected Tech Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {BRANCH_ORDER.map((branch) => {
          const nodes = state.techNodes.filter((n) => n.branch === branch);
          return (
            <div
              key={branch}
              className="p-4 rounded-2xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                <span className="font-display text-xs font-bold tracking-wider text-cyan-500 dark:text-cyan-400">
                  {branch}
                </span>
                <Cpu className="w-4 h-4 text-slate-500" />
              </div>

              {nodes.map((node) => {
                const prereq = node.prerequisiteId
                  ? state.techNodes.find((t) => t.id === node.prerequisiteId)
                  : undefined;
                const prereqMet = !prereq || prereq.unlocked;
                const cost = Math.round(node.costRp * discount);
                const canBuy = !node.unlocked && prereqMet && state.player.researchPoints >= cost;

                return (
                  <div
                    key={node.id}
                    className={`p-3.5 rounded-xl border space-y-2.5 ${
                      node.unlocked
                        ? 'bg-cyan-500/10 border-cyan-400/55 shadow-[0_0_18px_rgba(6,182,212,0.12)]'
                        : prereqMet
                          ? 'bg-slate-50 dark:bg-[#060A12] border-slate-200 dark:border-white/15'
                          : 'bg-slate-50 dark:bg-[#060A12] border-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {node.name}
                      </div>
                      {node.unlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : !prereqMet ? (
                        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : null}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {node.description}
                    </p>

                    {prereq && (
                      <div className="text-[11px] font-mono text-amber-400">
                        Yêu cầu trước: {prereq.name}
                      </div>
                    )}

                    <div className="text-xs font-mono text-cyan-400">{node.rewardLabel}</div>

                    {!node.unlocked && (
                      <button
                        disabled={!canBuy}
                        onClick={() => unlockTechNode(node.id)}
                        className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-display font-bold text-xs tracking-wider transition-colors"
                      >
                        {!prereqMet
                          ? 'LOCKED BY PREREQUISITE'
                          : state.player.researchPoints < cost
                            ? `CẦN ${cost} RP`
                            : `RESEARCH (${cost} RP)`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
