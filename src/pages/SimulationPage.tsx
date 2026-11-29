import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  BatteryCharging,
  Flame,
  Heart,
  Layers,
  RefreshCw,
  Shield,
  Swords,
  Timer,
  Trophy,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ITEM_CATALOG, OFFICER_CLASSES } from '../data/initialData';
import { BossEntity, QuizQuestion, TacticalSimulation } from '../types/game';
import {
  buildBossQuestionQueue,
  buildSimulationRoundQueue,
  deduplicateQuestions,
  drawNextQuestion,
  drawNextSimulationRound,
  ResolvedSimulationRound,
} from '../utils/questionPool';
import { playNexusSound } from '../utils/sound';

interface BattleCombatSnapshot {
  bossHp: number;
  bossMaxHp: number;
  bossShield: number;
  playerHp: number;
  playerShield: number;
  battleScore: number;
  combo: number;
  maxCombo: number;
  questionNumber: number;
}

export const SimulationPage: React.FC = () => {
  const {
    state,
    scoreBonusPercent,
    recordSimulationResult,
    recordBossVictory,
    recordBattleQuestions,
    useItem,
  } = useGame();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'battle' ? 'battle' : 'sim';
  const bossParam = searchParams.get('boss');

  const [mainTab, setMainTab] = useState<'sim' | 'battle'>(initialTab);

  // =========================================================================
  // TACTICAL SIMULATION STATE & REFS (DEDUPLICATED & RACE-SAFE)
  // =========================================================================
  const [activeSim, setActiveSim] = useState<TacticalSimulation | null>(null);
  const [simRoundQueue, setSimRoundQueue] = useState<ResolvedSimulationRound[]>([]);
  const [currentSimRound, setCurrentSimRound] = useState<ResolvedSimulationRound | null>(null);
  const [simRoundNumber, setSimRoundNumber] = useState(1);
  const [simTotalRounds, setSimTotalRounds] = useState(0);
  const [simScore, setSimScore] = useState(0);
  const [simTimeLeft, setSimTimeLeft] = useState(120);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);
  const [simCompleted, setSimCompleted] = useState(false);
  const [simPoolExhausted, setSimPoolExhausted] = useState(false);

  const simScoreRef = useRef(0);
  const simFinishedRef = useRef(false);
  const simProcessingRef = useRef(false);
  const simUsedRoundIdsRef = useRef<Set<string>>(new Set());
  const simAnsweredRoundIdsRef = useRef<Set<string>>(new Set());

  // =========================================================================
  // ARCADE BATTLE STATE & REFS (SESSION TRACKED, NO DUPLICATES, LOCKED)
  // =========================================================================
  const [selectedBossId, setSelectedBossId] = useState<string>(
    bossParam || state.bosses[0]?.id || 'boss_data_titan'
  );
  const [battlePhase, setBattlePhase] = useState<'lobby' | 'fighting' | 'victory' | 'defeat'>('lobby');
  const [bossHp, setBossHp] = useState(120);
  const [bossMaxHp, setBossMaxHp] = useState(120);
  const [bossShield, setBossShield] = useState(30);
  const [playerHp, setPlayerHp] = useState(100);
  const [playerShield, setPlayerShield] = useState(40);
  const [battleScore, setBattleScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [currentQ, setCurrentQ] = useState<QuizQuestion | null>(null);
  const [textAns, setTextAns] = useState('');
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [bossHitAnim, setBossHitAnim] = useState(false);
  const [battlePoolExhausted, setBattlePoolExhausted] = useState(false);
  const [includeCrossModule, setIncludeCrossModule] = useState(false);
  const [isTurnLocked, setIsTurnLocked] = useState(false);
  const [sessionUsedVersion, setSessionUsedVersion] = useState(0);

  // Authoritative refs for battle progression & session tracking
  const sessionUsedQuestionIdsRef = useRef<Set<string>>(new Set());
  const battleAnsweredIdsRef = useRef<Set<string>>(new Set());
  const battleQueueRef = useRef<QuizQuestion[]>([]);
  const battleSubmitLockRef = useRef(false);
  const battleCombatRef = useRef<BattleCombatSnapshot>({
    bossHp: 120,
    bossMaxHp: 120,
    bossShield: 30,
    playerHp: 100,
    playerShield: 40,
    battleScore: 0,
    combo: 0,
    maxCombo: 0,
    questionNumber: 1,
  });

  useEffect(() => {
    if (bossParam) {
      setSelectedBossId(bossParam);
      setMainTab('battle');
    }
  }, [bossParam]);

  // =========================================================================
  // TACTICAL SIMULATION LOGIC
  // =========================================================================
  const finishSim = useCallback(
    (finalScore: number, roundsTotalOverride?: number) => {
      if (!activeSim || simFinishedRef.current) return;
      simFinishedRef.current = true;
      setSimCompleted(true);

      const roundsCount = Math.max(1, roundsTotalOverride ?? simTotalRounds ?? activeSim.rounds.length);
      const maxScore = roundsCount * 50;
      const ratio = Math.max(0.4, finalScore / Math.max(1, maxScore));
      const bonusMult = 1 + scoreBonusPercent / 100;
      const exp = Math.round(activeSim.rewardExp * ratio * bonusMult);
      const credits = Math.round(activeSim.rewardCredits * ratio);
      const rp = Math.round(activeSim.rewardRp * ratio);

      recordSimulationResult({
        title: activeSim.title,
        score: Math.round(finalScore * bonusMult),
        maxScore,
        exp,
        credits,
        rp,
      });
    },
    [activeSim, recordSimulationResult, scoreBonusPercent, simTotalRounds]
  );

  // Stable interval timer (never re-created every second)
  useEffect(() => {
    if (!activeSim || simCompleted || simPoolExhausted) return;
    const id = window.setInterval(() => {
      setSimTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSim, simCompleted, simPoolExhausted]);

  // Trigger completion exactly once when timer hits 0 using authoritative ref score
  useEffect(() => {
    if (!activeSim || simCompleted || simPoolExhausted) return;
    if (simTimeLeft <= 0) {
      finishSim(simScoreRef.current);
    }
  }, [activeSim, finishSim, simCompleted, simPoolExhausted, simTimeLeft]);

  const startSimulation = (sim: TacticalSimulation) => {
    const usedIds = new Set<string>();
    const shuffledRounds = buildSimulationRoundQueue(sim, usedIds);
    const { nextRound, remainingQueue } = drawNextSimulationRound(shuffledRounds, usedIds);

    simUsedRoundIdsRef.current = usedIds;
    simAnsweredRoundIdsRef.current = new Set();
    simProcessingRef.current = false;
    simFinishedRef.current = false;
    simScoreRef.current = 0;

    if (nextRound) {
      simUsedRoundIdsRef.current.add(nextRound.resolvedId);
    }

    setActiveSim(sim);
    setSimRoundQueue(remainingQueue);
    setCurrentSimRound(nextRound);
    setSimRoundNumber(1);
    setSimTotalRounds(shuffledRounds.length);
    setSimScore(0);
    setSimTimeLeft(sim.timeSeconds);
    setSimFeedback(null);
    setSimCompleted(false);
    setSimPoolExhausted(!nextRound);
    playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
  };

  const chooseSimOption = (opt: { scoreDelta: number; feedback: string }) => {
    if (
      !activeSim ||
      !currentSimRound ||
      simCompleted ||
      simPoolExhausted ||
      simFeedback ||
      simProcessingRef.current
    ) {
      return;
    }

    const roundId = currentSimRound.resolvedId;
    if (simAnsweredRoundIdsRef.current.has(roundId)) {
      return;
    }

    simProcessingRef.current = true;
    simAnsweredRoundIdsRef.current.add(roundId);

    const nextScore = simScoreRef.current + opt.scoreDelta;
    simScoreRef.current = nextScore;
    setSimScore(nextScore);
    setSimFeedback(opt.feedback);
    playNexusSound('ui', state.settings.soundEnabled, state.settings.uiSoundEnabled);
    simProcessingRef.current = false;
  };

  const advanceSimRound = () => {
    if (
      !activeSim ||
      !currentSimRound ||
      !simFeedback ||
      simCompleted ||
      simProcessingRef.current
    ) {
      return;
    }

    simProcessingRef.current = true;
    simUsedRoundIdsRef.current.add(currentSimRound.resolvedId);

    const { nextRound, remainingQueue } = drawNextSimulationRound(
      simRoundQueue,
      simUsedRoundIdsRef.current
    );

    if (!nextRound) {
      if (simAnsweredRoundIdsRef.current.size >= simTotalRounds) {
        finishSim(simScoreRef.current, simTotalRounds);
      } else {
        setCurrentSimRound(null);
        setSimPoolExhausted(true);
      }
      simProcessingRef.current = false;
      return;
    }

    simUsedRoundIdsRef.current.add(nextRound.resolvedId);
    setSimRoundQueue(remainingQueue);
    setCurrentSimRound(nextRound);
    setSimRoundNumber((n) => n + 1);
    setSimFeedback(null);
    simProcessingRef.current = false;
  };

  // =========================================================================
  // ARCADE BOSS BATTLE LOGIC
  // =========================================================================
  const activeBoss: BossEntity =
    state.bosses.find((b) => b.id === selectedBossId) || state.bosses[0];

  const poolStats = useMemo(() => {
    void sessionUsedVersion;
    return buildBossQuestionQueue(
      state.questions,
      activeBoss.moduleId,
      sessionUsedQuestionIdsRef.current,
      includeCrossModule
    );
  }, [activeBoss.moduleId, includeCrossModule, sessionUsedVersion, state.questions]);

  const moduleTotalUniqueCount = useMemo(() => {
    const unique = deduplicateQuestions(state.questions);
    const modCount = unique.filter((q) => q.moduleId === activeBoss.moduleId).length;
    return modCount > 0 ? modCount : unique.length;
  }, [activeBoss.moduleId, state.questions]);

  const startBossBattle = () => {
    const classBonusShield = state.player.classId === 'medic' ? 25 : 0;
    const techBonusShield = state.techNodes.find((t) => t.id === 'tech_eng_1')?.unlocked ? 20 : 0;
    const startPlayerShield = 40 + classBonusShield + techBonusShield;

    const { queue } = buildBossQuestionQueue(
      state.questions,
      activeBoss.moduleId,
      sessionUsedQuestionIdsRef.current,
      false
    );
    const { nextQuestion, remainingQueue } = drawNextQuestion(
      queue,
      sessionUsedQuestionIdsRef.current
    );

    battleSubmitLockRef.current = false;
    battleAnsweredIdsRef.current = new Set();
    battleQueueRef.current = remainingQueue;
    setIncludeCrossModule(false);
    setIsTurnLocked(false);

    if (nextQuestion) {
      sessionUsedQuestionIdsRef.current.add(nextQuestion.id);
      setSessionUsedVersion((v) => v + 1);
    }

    const initialCombat: BattleCombatSnapshot = {
      bossHp: activeBoss.hp,
      bossMaxHp: activeBoss.hp,
      bossShield: activeBoss.shield,
      playerHp: 100,
      playerShield: startPlayerShield,
      battleScore: 0,
      combo: 0,
      maxCombo: 0,
      questionNumber: 1,
    };
    battleCombatRef.current = initialCombat;

    setBossHp(initialCombat.bossHp);
    setBossMaxHp(initialCombat.bossMaxHp);
    setBossShield(initialCombat.bossShield);
    setPlayerHp(initialCombat.playerHp);
    setPlayerShield(initialCombat.playerShield);
    setBattleScore(0);
    setCombo(0);
    setMaxCombo(0);
    setQuestionNumber(1);
    setCurrentQ(nextQuestion);
    setBattlePoolExhausted(!nextQuestion);
    setTextAns('');
    setBattleLog([
      `SYSTEM DEPLOYED: Chạm trán ${activeBoss.name} (${activeBoss.hp} HP · ${activeBoss.shield} Shield).`,
      ...(nextQuestion
        ? []
        : ['CẢNH BÁO: Tất cả câu hỏi chuyên ngành trong phiên hiện tại đã được sử dụng hết.']),
    ]);
    setBattlePhase('fighting');
    playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
  };

  const startNewBattleQuestionCycle = () => {
    if (battlePhase !== 'fighting' || battleSubmitLockRef.current) return;

    // Explicit user action: reset session used IDs for a fresh non-repeating cycle
    sessionUsedQuestionIdsRef.current = new Set();
    battleAnsweredIdsRef.current = new Set();

    const { queue } = buildBossQuestionQueue(
      state.questions,
      activeBoss.moduleId,
      sessionUsedQuestionIdsRef.current,
      includeCrossModule
    );
    const { nextQuestion, remainingQueue } = drawNextQuestion(
      queue,
      sessionUsedQuestionIdsRef.current
    );

    battleQueueRef.current = remainingQueue;

    if (nextQuestion) {
      sessionUsedQuestionIdsRef.current.add(nextQuestion.id);
      setSessionUsedVersion((v) => v + 1);
      setCurrentQ(nextQuestion);
      setBattlePoolExhausted(false);
      setTextAns('');
      setBattleLog((l) => [
        `NEW CYCLE INITIALIZED: Đã xáo trộn chu kỳ câu hỏi mới (${queue.length} câu hỏi duy nhất).`,
        ...l.slice(0, 6),
      ]);
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
    }
  };

  const expandBattleToCrossModule = () => {
    if (battlePhase !== 'fighting' || battleSubmitLockRef.current) return;

    const { queue } = buildBossQuestionQueue(
      state.questions,
      activeBoss.moduleId,
      sessionUsedQuestionIdsRef.current,
      true
    );
    const { nextQuestion, remainingQueue } = drawNextQuestion(
      queue,
      sessionUsedQuestionIdsRef.current
    );

    if (!nextQuestion) return;

    sessionUsedQuestionIdsRef.current.add(nextQuestion.id);
    setSessionUsedVersion((v) => v + 1);
    battleQueueRef.current = remainingQueue;
    setIncludeCrossModule(true);
    setCurrentQ(nextQuestion);
    setBattlePoolExhausted(false);
    setTextAns('');
    setBattleLog((l) => [
      `CROSS-DISCIPLINE POOL: Đã mở rộng thêm ${queue.length} câu hỏi chưa sử dụng từ các module khác.`,
      ...l.slice(0, 6),
    ]);
    playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
  };

  const submitBattleAnswer = (answer: string) => {
    if (
      battleSubmitLockRef.current ||
      battlePhase !== 'fighting' ||
      battlePoolExhausted ||
      !currentQ
    ) {
      return;
    }

    const cleaned = answer.trim();
    if (!cleaned) return;

    // Prevent the exact same question ID from ever being validated or scored twice
    if (battleAnsweredIdsRef.current.has(currentQ.id)) {
      return;
    }

    battleSubmitLockRef.current = true;
    setIsTurnLocked(true);
    battleAnsweredIdsRef.current.add(currentQ.id);
    sessionUsedQuestionIdsRef.current.add(currentQ.id);

    const combat = battleCombatRef.current;
    const isCorrect = cleaned.toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();

    // Record stat & operation progress strictly once per submitted question
    recordBattleQuestions(1, isCorrect ? 1 : 0);

    if (isCorrect) {
      const nextCombo = combat.combo + 1;
      const nextMaxCombo = Math.max(combat.maxCombo, nextCombo);
      const diffMult =
        currentQ.difficulty === 'hard' ? 1.5 : currentQ.difficulty === 'medium' ? 1.25 : 1;
      const clsMult = state.player.classId === 'operative' ? 1.18 : 1;
      const comboMult = 1 + Math.min(0.9, (nextCombo - 1) * 0.18);
      const dmg = Math.round(28 * diffMult * clsMult * comboMult * (1 + scoreBonusPercent / 200));

      let remDmg = dmg;
      let nextBossShield = combat.bossShield;
      let nextBossHp = combat.bossHp;
      if (nextBossShield > 0) {
        const absorbed = Math.min(nextBossShield, remDmg);
        nextBossShield -= absorbed;
        remDmg -= absorbed;
      }
      nextBossHp = Math.max(0, nextBossHp - remDmg);

      const nextPlayerHp = state.player.unlockedClassSkills.includes('med_2')
        ? Math.min(100, combat.playerHp + 8)
        : combat.playerHp;
      const nextScore = combat.battleScore + Math.round(dmg * 10);

      const stageNote =
        nextBossHp > 0 && nextBossHp <= combat.bossMaxHp * 0.5 && combat.bossHp > combat.bossMaxHp * 0.5
          ? ` [PHASE 2: ${activeBoss.name} kích hoạt lá chắn phụ!]`
          : '';

      battleCombatRef.current = {
        ...combat,
        bossHp: nextBossHp,
        bossShield: nextBossShield,
        playerHp: nextPlayerHp,
        battleScore: nextScore,
        combo: nextCombo,
        maxCombo: nextMaxCombo,
        questionNumber: combat.questionNumber + 1,
      };

      setBossShield(nextBossShield);
      setBossHp(nextBossHp);
      setPlayerHp(nextPlayerHp);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setBattleScore(nextScore);
      setBossHitAnim(true);
      window.setTimeout(() => setBossHitAnim(false), 260);
      playNexusSound(
        nextCombo >= 3 ? 'crit' : 'hit',
        state.settings.soundEnabled,
        state.settings.uiSoundEnabled
      );

      setBattleLog((l) => [
        `CHÍNH XÁC! Tạo ${dmg} sát thương tri thức (Combo x${nextCombo}).${stageNote}`,
        ...l.slice(0, 6),
      ]);

      if (nextBossHp <= 0) {
        recordBossVictory({
          bossId: activeBoss.id,
          bossName: activeBoss.name,
          moduleId: activeBoss.moduleId,
          exp: activeBoss.rewardExp,
          credits: activeBoss.rewardCredits,
          rp: activeBoss.rewardRp,
          itemId: activeBoss.rewardItemId,
          maxCombo: nextMaxCombo,
        });
        setCurrentQ(null);
        setBattlePhase('victory');
        setSessionUsedVersion((v) => v + 1);
        battleSubmitLockRef.current = false;
        setIsTurnLocked(false);
        return;
      }
    } else {
      const incoming = 15 + activeBoss.level * 2;
      let rem = incoming;
      let nextPShield = combat.playerShield;
      let nextPHp = combat.playerHp;
      if (nextPShield > 0) {
        const abs = Math.min(nextPShield, rem);
        nextPShield -= abs;
        rem -= abs;
      }
      nextPHp = Math.max(0, nextPHp - rem);
      const nextScore = Math.max(0, combat.battleScore - 50);

      battleCombatRef.current = {
        ...combat,
        playerShield: nextPShield,
        playerHp: nextPHp,
        battleScore: nextScore,
        combo: 0,
        questionNumber: combat.questionNumber + 1,
      };

      setCombo(0);
      setPlayerShield(nextPShield);
      setPlayerHp(nextPHp);
      setBattleScore(nextScore);
      playNexusSound('alert', state.settings.soundEnabled, state.settings.uiSoundEnabled);

      setBattleLog((l) => [
        `SAI ĐÁP ÁN! Đáp án chuẩn: "${currentQ.correctAnswer}". Hệ thống mất ${incoming} Shield/HP.`,
        ...l.slice(0, 6),
      ]);

      if (nextPHp <= 0) {
        setCurrentQ(null);
        setBattlePhase('defeat');
        setSessionUsedVersion((v) => v + 1);
        battleSubmitLockRef.current = false;
        setIsTurnLocked(false);
        return;
      }
    }

    // Advance cleanly to the next eligible unused question (never repeat used questions)
    const { nextQuestion, remainingQueue } = drawNextQuestion(
      battleQueueRef.current,
      sessionUsedQuestionIdsRef.current
    );
    battleQueueRef.current = remainingQueue;
    setQuestionNumber(battleCombatRef.current.questionNumber);
    setTextAns('');

    if (nextQuestion) {
      sessionUsedQuestionIdsRef.current.add(nextQuestion.id);
      setCurrentQ(nextQuestion);
      setBattlePoolExhausted(false);
    } else {
      setCurrentQ(null);
      setBattlePoolExhausted(true);
      setBattleLog((l) => [
        'POOL EXHAUSTED: Toàn bộ câu hỏi khả dụng trong chu kỳ đã được giải quyết.',
        ...l.slice(0, 6),
      ]);
    }

    setSessionUsedVersion((v) => v + 1);
    battleSubmitLockRef.current = false;
    setIsTurnLocked(false);
  };

  const shieldCells = state.inventory.find((i) => i.itemId === 'item_shield_cell');
  const currentClass = OFFICER_CLASSES.find((c) => c.id === state.player.classId);
  const remainingBossQuestionsCount = battleQueueRef.current.filter(
    (q) => !sessionUsedQuestionIdsRef.current.has(q.id)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            TACTICAL SIMULATION & ARENA
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            6 mô hình mô phỏng tình huống chiến thuật & 6 Boss kiểm định tri thức Arcade Q&A.
          </p>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-[#0B1221] p-1 rounded-lg border border-slate-200 dark:border-cyan-500/20 self-start">
          <button
            onClick={() => setMainTab('sim')}
            className={`px-3.5 py-1.5 rounded text-xs font-display font-bold tracking-wider ${
              mainTab === 'sim' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            TACTICAL SIMULATIONS (6)
          </button>
          <button
            onClick={() => setMainTab('battle')}
            className={`px-3.5 py-1.5 rounded text-xs font-display font-bold tracking-wider ${
              mainTab === 'battle' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            ARCADE BOSS BATTLE (6)
          </button>
        </div>
      </div>

      {/* TAB 1: TACTICAL SIMULATIONS */}
      {mainTab === 'sim' && (
        <>
          {!activeSim ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.simulations.map((sim) => (
                <div
                  key={sim.id}
                  className="p-5 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/25 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-cyan-400">{sim.type.toUpperCase()}</span>
                      <span className="text-amber-400">
                        {sim.difficulty} · {sim.timeSeconds}s · {sim.rounds.length} Rounds
                      </span>
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white mt-1.5">
                      {sim.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {sim.scenario}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-mono text-cyan-400">
                      +{sim.rewardExp} EXP · +{sim.rewardCredits} CR · +{sim.rewardRp} RP
                    </div>
                    <button
                      onClick={() => startSimulation(sim)}
                      className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <Activity className="w-4 h-4" /> LAUNCH SIMULATION
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : simPoolExhausted ? (
            <div className="p-8 rounded-2xl bg-[#0B1221] border border-amber-500/45 text-center space-y-4 max-w-lg mx-auto">
              <div className="text-xs font-mono text-amber-400">SIMULATION ROUND POOL EXHAUSTED</div>
              <h2 className="font-display text-xl font-bold text-white">
                Đã hoàn tất toàn bộ tình huống khả dụng
              </h2>
              <p className="text-xs text-slate-300">
                Điểm hiện tại: {simScore} / {Math.max(1, simTotalRounds) * 50}. Bạn có thể tổng kết kết quả hoặc khởi chạy chu kỳ mới.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => finishSim(simScoreRef.current, Math.max(1, simAnsweredRoundIdsRef.current.size))}
                  className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Tổng kết kết quả
                </button>
                <button
                  onClick={() => setActiveSim(null)}
                  className="px-4 py-2 rounded-lg bg-white/10 text-xs font-semibold text-slate-200"
                >
                  Quay lại danh sách
                </button>
              </div>
            </div>
          ) : !simCompleted && currentSimRound ? (
            <div
              key={currentSimRound.resolvedId}
              className="p-6 rounded-2xl bg-white dark:bg-[#0B1221] border border-cyan-500/35 space-y-5 max-w-3xl mx-auto"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-cyan-400 font-bold">
                  {activeSim.title} · ROUND {simRoundNumber}/{simTotalRounds}
                </span>
                <div className="flex items-center gap-4">
                  <span className="text-emerald-400">SCORE: {simScore}</span>
                  <span className="text-amber-400 flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5" /> {simTimeLeft}s
                  </span>
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {currentSimRound.prompt}
              </h3>

              {currentSimRound.dataTable && (
                <div className="rounded-xl bg-slate-50 dark:bg-[#060A12] border border-cyan-500/20 divide-y divide-white/5">
                  {currentSimRound.dataTable.map((row) => (
                    <div key={row.label} className="px-4 py-2.5 flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-900 dark:text-white">{row.label}</span>
                      <span className="text-slate-400">{row.value}</span>
                      <span className={row.status === 'DRIFTING' ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2.5">
                {currentSimRound.options.map((opt) => (
                  <button
                    key={`${currentSimRound.resolvedId}_${opt.text}`}
                    disabled={Boolean(simFeedback)}
                    onClick={() => chooseSimOption(opt)}
                    className="w-full text-left p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-white/15 hover:border-cyan-400 disabled:opacity-65 text-sm font-medium transition-colors"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {simFeedback && (
                <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/35 text-xs space-y-3">
                  <div className="text-cyan-200 font-medium">{simFeedback}</div>
                  <div className="flex justify-end">
                    <button
                      onClick={advanceSimRound}
                      className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold"
                    >
                      {simRoundQueue.length === 0 ? 'Xem kết quả' : 'Vòng tiếp theo →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-[#0B1221] border border-cyan-500/45 text-center space-y-4 max-w-lg mx-auto">
              <div className="text-xs font-mono text-cyan-400">SIMULATION OUTCOME REPORT</div>
              <h2 className="font-display text-2xl font-bold text-white">
                SCORE: {simScore} / {Math.max(1, simTotalRounds) * 50}
              </h2>
              <p className="text-xs text-slate-300">
                Phần thưởng EXP, Credits và Research Points đã được cộng vào hồ sơ sĩ quan.
              </p>
              <button
                onClick={() => setActiveSim(null)}
                className="px-6 py-2.5 rounded-lg bg-cyan-500 text-slate-950 font-display font-bold text-xs tracking-wider"
              >
                RETURN TO SIMULATIONS
              </button>
            </div>
          )}
        </>
      )}

      {/* TAB 2: ARCADE BOSS BATTLE */}
      {mainTab === 'battle' && (
        <>
          {battlePhase === 'lobby' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.bosses.map((boss) => {
                  const isSelected = boss.id === selectedBossId;
                  return (
                    <button
                      key={boss.id}
                      onClick={() => setSelectedBossId(boss.id)}
                      className={`text-left rounded-2xl overflow-hidden border transition-all ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-950/25 shadow-[0_0_24px_rgba(6,182,212,0.18)]'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B1221]'
                      }`}
                    >
                      <div className="aspect-square w-full bg-black overflow-hidden">
                        <img
                          src={boss.image}
                          alt={boss.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-cyan-400">{boss.difficulty}</span>
                          <span className="text-rose-400">
                            Lv.{boss.level} · {boss.hp} HP · {boss.shield} SH
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {boss.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {boss.description}
                        </p>
                        <div className="pt-1.5 text-[11px] font-mono text-amber-400">
                          +{boss.rewardExp} EXP · +{boss.rewardCredits} CR · +{boss.rewardRp} RP
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs font-mono text-slate-400">
                  POOL CHUYÊN NGÀNH ({activeBoss.name}):{' '}
                  <span className="text-cyan-400 font-bold">
                    {poolStats.queue.length}/{moduleTotalUniqueCount} câu chưa dùng trong phiên
                  </span>
                </div>
                <button
                  onClick={startBossBattle}
                  className="px-7 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm tracking-wider flex items-center justify-center gap-2"
                >
                  <Swords className="w-4 h-4" />
                  <span>START KNOWLEDGE DUEL: {activeBoss.name}</span>
                </button>
              </div>
            </div>
          )}

          {battlePhase === 'fighting' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Player Side */}
                <div className="p-5 rounded-2xl bg-[#0B1221] border border-cyan-500/35 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={state.player.avatar}
                        alt={state.player.callsign}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover border border-cyan-400/50"
                      />
                      <div>
                        <div className="font-mono text-xs text-cyan-400">{currentClass?.name}</div>
                        <div className="font-display text-lg font-bold text-white">
                          {state.player.callsign}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <div className="text-emerald-400 font-bold">SCORE: {battleScore}</div>
                      {combo > 1 && (
                        <div className="text-amber-400 flex items-center justify-end gap-1 mt-0.5">
                          <Flame className="w-3.5 h-3.5" /> COMBO x{combo}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-rose-400 flex items-center gap-1">
                          <Heart className="w-3 h-3" /> HP
                        </span>
                        <span>{playerHp}/100</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-rose-500 transition-all" style={{ width: `${playerHp}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-cyan-400 flex items-center gap-1">
                          <Shield className="w-3 h-3" /> SHIELD
                        </span>
                        <span>{playerShield}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{ width: `${Math.min(100, playerShield)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {shieldCells && shieldCells.quantity > 0 && (
                    <button
                      onClick={() => {
                        const res = useItem('item_shield_cell');
                        if (res.ok) {
                          const nextShield = battleCombatRef.current.playerShield + 45;
                          battleCombatRef.current.playerShield = nextShield;
                          setPlayerShield(nextShield);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-mono flex items-center gap-1.5"
                    >
                      <BatteryCharging className="w-3.5 h-3.5" />
                      <span>Use Shield Cell ({shieldCells.quantity})</span>
                    </button>
                  )}
                </div>

                {/* Boss Side */}
                <div
                  className={`p-5 rounded-2xl bg-[#0B1221] border border-rose-500/35 space-y-3 transition-transform ${
                    bossHitAnim ? 'translate-x-2 border-amber-400' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={activeBoss.image}
                        alt={activeBoss.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover border border-rose-500/50"
                      />
                      <div>
                        <div className="font-mono text-xs text-rose-400">{activeBoss.designation}</div>
                        <div className="font-display text-lg font-bold text-white">
                          {activeBoss.name}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setBattlePhase('lobby')}
                      className="text-xs font-mono text-slate-400 hover:text-rose-400 underline"
                    >
                      ABORT
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-rose-400">BOSS HP</span>
                        <span>
                          {bossHp}/{bossMaxHp}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all"
                          style={{ width: `${Math.round((bossHp / bossMaxHp) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-blue-400">BOSS SHIELD</span>
                        <span>{bossShield}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all"
                          style={{
                            width: `${Math.round((bossShield / Math.max(1, activeBoss.shield)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Question Console OR Pool Exhausted Panel */}
              {battlePoolExhausted || !currentQ ? (
                <div className="p-6 rounded-2xl bg-[#0B1221] border border-amber-500/45 space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                    <span>QUESTION POOL EXHAUSTED</span>
                    <span>
                      ĐÃ DÙNG {sessionUsedQuestionIdsRef.current.size} CÂU TRONG PHIÊN
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Đã sử dụng hết câu hỏi chưa lặp trong kho hiện tại
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Để đảm bảo không lặp lại câu hỏi trong cùng phiên, hệ thống đã tạm dừng rút câu hỏi mới. Bạn có thể mở rộng sang kho câu hỏi liên môn chưa dùng hoặc chủ động bắt đầu chu kỳ câu hỏi mới (HP, Shield, Score và Combo hiện tại được giữ nguyên).
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    {!includeCrossModule && poolStats.unusedCrossModuleCount > 0 && (
                      <button
                        onClick={expandBattleToCrossModule}
                        className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center gap-2"
                      >
                        <Layers className="w-4 h-4" />
                        MỞ RỘNG KHO ĐA MÔN HỌC (+{poolStats.unusedCrossModuleCount} CÂU MỚI)
                      </button>
                    )}
                    <button
                      onClick={startNewBattleQuestionCycle}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs tracking-wider flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      BẮT ĐẦU CHU KỲ CÂU HỎI MỚI
                    </button>
                    <button
                      onClick={() => setBattlePhase('lobby')}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 font-display font-bold text-xs tracking-wider"
                    >
                      RÚT LUI VỀ LOBBY
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  key={currentQ.id}
                  className="p-6 rounded-2xl bg-[#0B1221] border border-cyan-500/35 space-y-4"
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-cyan-400">
                    <span>
                      Q#{questionNumber} · ACTIVE TURN: PLAYER · DIFFICULTY: {currentQ.difficulty.toUpperCase()}
                    </span>
                    <span>
                      CÒN TRONG HÀNG ĐỢI: {remainingBossQuestionsCount} · +COMBO MULTIPLIER
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{currentQ.prompt}</h3>

                  {currentQ.options && currentQ.options.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentQ.options.map((opt) => (
                        <button
                          key={`${currentQ.id}_${opt}`}
                          disabled={isTurnLocked}
                          onClick={() => submitBattleAnswer(opt)}
                          className="p-3.5 rounded-xl bg-[#060A12] border border-white/15 hover:border-cyan-400 disabled:opacity-60 text-left text-sm font-medium text-slate-100 transition-colors"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitBattleAnswer(textAns);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={textAns}
                        disabled={isTurnLocked}
                        onChange={(e) => setTextAns(e.target.value)}
                        placeholder="Nhập câu trả lời..."
                        className="flex-1 px-4 py-2.5 rounded-lg bg-[#060A12] border border-white/15 text-sm text-white"
                      />
                      <button
                        type="submit"
                        disabled={isTurnLocked}
                        className="px-5 py-2.5 rounded-lg bg-cyan-500 disabled:opacity-60 text-slate-950 font-bold text-xs"
                      >
                        SUBMIT
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Battle Log */}
              <div className="p-4 rounded-xl bg-[#080D18] border border-white/10 space-y-1 text-xs font-mono">
                {battleLog.map((line, i) => (
                  <div key={i} className="text-slate-300">
                    &gt; {line}
                  </div>
                ))}
              </div>
            </div>
          )}

          {battlePhase === 'victory' && (
            <div className="p-8 rounded-2xl bg-[#0B1221] border border-cyan-400/60 text-center space-y-4 max-w-lg mx-auto">
              <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
              <div className="text-xs font-mono text-cyan-400">ENTITY NEUTRALIZED</div>
              <h2 className="font-display text-2xl font-bold text-white">{activeBoss.name} DEFEATED</h2>
              <div className="font-mono text-sm text-slate-300">
                Score: {battleScore} · Max Combo: x{maxCombo}
              </div>
              <div className="flex justify-center gap-4 font-mono text-xs">
                <span className="text-cyan-300">+{activeBoss.rewardExp} EXP</span>
                <span className="text-amber-300">+{activeBoss.rewardCredits} Credits</span>
                <span className="text-emerald-400">+{activeBoss.rewardRp} RP</span>
              </div>
              {activeBoss.rewardItemId && (
                <div className="text-xs text-amber-300">
                  Item Drop: {ITEM_CATALOG.find((i) => i.id === activeBoss.rewardItemId)?.name}
                </div>
              )}
              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => setBattlePhase('lobby')}
                  className="px-4 py-2 rounded-lg bg-white/10 text-xs font-semibold"
                >
                  Chọn Boss khác
                </button>
                <button
                  onClick={startBossBattle}
                  className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Tái đấu
                </button>
              </div>
            </div>
          )}

          {battlePhase === 'defeat' && (
            <div className="p-8 rounded-2xl bg-[#0B1221] border border-rose-500/45 text-center space-y-4 max-w-lg mx-auto">
              <div className="text-xs font-mono text-rose-400">SIMULATION TERMINATED</div>
              <h2 className="font-display text-2xl font-bold text-white">Hệ thống mất kết nối</h2>
              <p className="text-xs text-slate-300">
                Hãy ôn luyện thêm tại Training Center hoặc trang bị item tăng điểm tại Armory trước khi thử lại.
              </p>
              <button
                onClick={() => setBattlePhase('lobby')}
                className="px-5 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
              >
                Quay lại Lobby
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
