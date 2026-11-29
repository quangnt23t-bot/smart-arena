import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Compass, Lock, MapPin, Plus, Target, Unlock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { NEXUS_MAP_IMAGE } from '../data/initialData';
import { OperationCategory, OperationDifficulty, OperationObjectiveType } from '../types/game';

const OP_CATEGORIES: Array<'All' | OperationCategory> = [
  'All',
  'Daily',
  'Weekly',
  'Academic',
  'Intelligence',
  'Special',
  'Emergency',
  'Long-term',
];

export const OperationsPage: React.FC = () => {
  const { state, claimOperationReward, createCustomOperation, exploreRegion } = useGame();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialView = searchParams.get('view') === 'map' ? 'map' : 'ops';
  const [viewMode, setViewMode] = useState<'ops' | 'map'>(initialView);
  const [catFilter, setCatFilter] = useState<'All' | OperationCategory>('All');
  const [selectedOpId, setSelectedOpId] = useState<string>(state.operations[0]?.id || '');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(state.regions[0]?.id || 'reg_hq');
  const [showCreate, setShowCreate] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newBriefing, setNewBriefing] = useState('');
  const [newDiff, setNewDiff] = useState<OperationDifficulty>('NORMAL');
  const [newObjType, setNewObjType] = useState<OperationObjectiveType>('training_minutes');
  const [newTarget, setNewTarget] = useState(20);

  useEffect(() => {
    if (searchParams.get('view') === 'map') setViewMode('map');
  }, [searchParams]);

  const filteredOps = state.operations.filter((o) =>
    catFilter === 'All' ? true : o.category === catFilter
  );
  const selectedOp =
    state.operations.find((o) => o.id === selectedOpId) || filteredOps[0] || state.operations[0];
  const selectedRegion =
    state.regions.find((r) => r.id === selectedRegionId) || state.regions[0];

  const handleCreateOp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createCustomOperation({
      title: newTitle.trim(),
      briefing: newBriefing.trim(),
      difficulty: newDiff,
      objectiveType: newObjType,
      target: Math.max(1, newTarget),
    });
    setNewTitle('');
    setNewBriefing('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            OPERATIONS & TACTICAL MAP
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Bảng điều phối nhiệm vụ 7 phân loại và Bản đồ vệ tinh holographic 8 phân khu.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center bg-slate-100 dark:bg-[#0B1221] p-1 rounded-lg border border-slate-200 dark:border-cyan-500/20">
            <button
              onClick={() => {
                setViewMode('ops');
                setSearchParams({});
              }}
              className={`px-3.5 py-1.5 rounded text-xs font-display font-bold tracking-wider ${
                viewMode === 'ops'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              OPERATIONS
            </button>
            <button
              onClick={() => {
                setViewMode('map');
                setSearchParams({ view: 'map' });
              }}
              className={`px-3.5 py-1.5 rounded text-xs font-display font-bold tracking-wider ${
                viewMode === 'map'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              TACTICAL MAP (8)
            </button>
          </div>

          {viewMode === 'ops' && (
            <button
              onClick={() => setShowCreate((v) => !v)}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo Operation</span>
            </button>
          )}
        </div>
      </div>

      {/* OPERATIONS VIEW */}
      {viewMode === 'ops' && (
        <>
          {showCreate && (
            <form
              onSubmit={handleCreateOp}
              className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-cyan-500/35 space-y-4"
            >
              <div className="font-display text-sm font-bold text-cyan-400">
                TRIỂN KHAI OPERATION TÙY CHỈNH
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Tên Operation..."
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 text-sm"
                />
                <select
                  value={newObjType}
                  onChange={(e) => setNewObjType(e.target.value as OperationObjectiveType)}
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 text-sm"
                >
                  <option value="training_minutes">Phút học Training</option>
                  <option value="quiz_questions">Số câu hỏi Quiz</option>
                  <option value="lessons_completed">Số Lessons hoàn thành</option>
                  <option value="simulations_completed">Số Tactical Simulations</option>
                  <option value="bosses_defeated">Số Boss đánh bại</option>
                </select>
                <input
                  type="text"
                  value={newBriefing}
                  onChange={(e) => setNewBriefing(e.target.value)}
                  placeholder="Nội dung Briefing..."
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDiff}
                    onChange={(e) => setNewDiff(e.target.value as OperationDifficulty)}
                    className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 text-sm"
                  >
                    <option value="EASY">EASY</option>
                    <option value="NORMAL">NORMAL</option>
                    <option value="HARD">HARD</option>
                    <option value="EXTREME">EXTREME</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={newTarget}
                    onChange={(e) => setNewTarget(Number(e.target.value))}
                    className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 text-sm font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-3 py-1.5 text-xs text-slate-400"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold"
                >
                  Lưu Operation
                </button>
              </div>
            </form>
          )}

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {OP_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  catFilter === c
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-white dark:bg-[#0B1221] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                }`}
              >
                {c === 'All' ? 'ALL OPS' : c.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Operations List */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3.5 h-fit">
              {filteredOps.map((op) => {
                const pct = Math.min(100, Math.round((op.progress / op.target) * 100));
                const isSelected = op.id === selectedOp?.id;
                return (
                  <div
                    key={op.id}
                    onClick={() => setSelectedOpId(op.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                      op.status === 'completed'
                        ? 'bg-amber-500/5 border-amber-500/50'
                        : isSelected
                          ? 'bg-cyan-500/10 border-cyan-400/50'
                          : op.status === 'claimed'
                            ? 'bg-white/60 dark:bg-[#080D18] border-slate-200 dark:border-white/5 opacity-70'
                            : 'bg-white dark:bg-[#0B1221] border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-cyan-400 font-semibold">{op.codename}</span>
                        <span
                          className={
                            op.difficulty === 'EXTREME' || op.difficulty === 'CLASSIFIED'
                              ? 'text-rose-400 font-bold'
                              : op.difficulty === 'HARD'
                                ? 'text-amber-400'
                                : 'text-slate-400'
                          }
                        >
                          {op.difficulty}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                        {op.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {op.objective}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>{op.category}</span>
                        <span>
                          {op.progress}/{op.target} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full ${
                            op.status === 'claimed'
                              ? 'bg-emerald-500'
                              : op.status === 'completed'
                                ? 'bg-amber-400'
                                : 'bg-cyan-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-mono text-amber-400">
                          +{op.rewardExp} EXP · +{op.rewardCredits} CR · +{op.rewardRp} RP
                        </span>
                        {op.status === 'completed' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              claimOperationReward(op.id);
                            }}
                            className="px-3 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                          >
                            Nhận
                          </button>
                        ) : op.status === 'claimed' ? (
                          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> DONE
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mission Briefing Inspector */}
            {selectedOp && (
              <div className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-cyan-500/30 h-fit sticky top-20 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                  <span>MISSION BRIEFING</span>
                  <span>{selectedOp.timeLimitLabel || 'NO LIMIT'}</span>
                </div>
                <div>
                  <div className="text-xs font-mono text-slate-400">{selectedOp.codename}</div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
                    <Target className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{selectedOp.title}</span>
                  </h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedOp.briefing}
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/10 space-y-2 text-xs">
                  <div>
                    <span className="font-mono text-cyan-400">MISSION INTEL: </span>
                    <span className="text-slate-600 dark:text-slate-300">{selectedOp.intelNote}</span>
                  </div>
                  <div>
                    <span className="font-mono text-emerald-400">REPORT TEMPLATE: </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {selectedOp.completionReport}
                    </span>
                  </div>
                </div>

                {selectedOp.status === 'completed' && (
                  <button
                    onClick={() => claimOperationReward(selectedOp.id)}
                    className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs tracking-wider"
                  >
                    CLAIM OPERATION REWARD
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* TACTICAL MAP VIEW (8 REGIONS) */}
      {viewMode === 'map' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 relative rounded-2xl overflow-hidden border border-cyan-500/35 bg-[#070B14] min-h-[380px] sm:min-h-[480px]">
            <img
              src={NEXUS_MAP_IMAGE}
              alt="Holographic Tactical Map"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
            {state.regions.map((reg) => {
              const isSelected = reg.id === selectedRegion?.id;
              return (
                <button
                  key={reg.id}
                  onClick={() => setSelectedRegionId(reg.id)}
                  style={{ left: `${reg.mapX}%`, top: `${reg.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform ${
                    isSelected ? 'scale-110 z-20' : 'hover:scale-105 z-10'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                      !reg.unlocked
                        ? 'bg-slate-900/90 border-slate-600 text-slate-400'
                        : isSelected
                          ? 'bg-amber-400 border-white text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.7)]'
                          : 'bg-cyan-500/90 border-white text-slate-950 shadow-[0_0_16px_rgba(6,182,212,0.6)]'
                    }`}
                  >
                    {reg.unlocked ? <MapPin className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  <span
                    className={`mt-1 px-2 py-0.5 rounded font-mono text-[11px] font-semibold whitespace-nowrap ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-black/80 text-cyan-200 border border-cyan-500/30'
                    }`}
                  >
                    {reg.sectorCode} · {reg.name}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedRegion && (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-cyan-500/30 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-400">{selectedRegion.sectorCode}</span>
                  <span className={selectedRegion.unlocked ? 'text-emerald-400' : 'text-amber-400'}>
                    {selectedRegion.unlocked ? (
                      <span className="inline-flex items-center gap-1">
                        <Unlock className="w-3.5 h-3.5" /> ACCESS GRANTED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> LV.{selectedRegion.requiredLevel} · RANK {selectedRegion.requiredRankOrder}
                      </span>
                    )}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-2">
                  {selectedRegion.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  {selectedRegion.description}
                </p>

                <div className="mt-5">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-400">SECTOR PROGRESS</span>
                    <span className="tabular-nums">{selectedRegion.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-all"
                      style={{ width: `${selectedRegion.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {selectedRegion.unlocked ? (
                  <>
                    <button
                      onClick={() => exploreRegion(selectedRegion.id)}
                      disabled={selectedRegion.progress >= 100}
                      className="w-full py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-45 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center justify-center gap-2"
                    >
                      <Compass className="w-4 h-4" />
                      <span>
                        {selectedRegion.progress >= 100
                          ? 'SECTOR 100% SECURED'
                          : 'SCAN SECTOR (+25% PROGRESS)'}
                      </span>
                    </button>
                    {selectedRegion.bossId && (
                      <button
                        onClick={() => navigate(`/simulation?tab=battle&boss=${selectedRegion.bossId}`)}
                        className="w-full py-2 px-4 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 text-xs font-mono font-bold"
                      >
                        ENGAGE SECTOR BOSS
                      </button>
                    )}
                  </>
                ) : (
                  <div className="p-3 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-mono text-center text-slate-400">
                    Đạt Level {selectedRegion.requiredLevel} và Rank bậc {selectedRegion.requiredRankOrder} để mở khóa phân khu này.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
