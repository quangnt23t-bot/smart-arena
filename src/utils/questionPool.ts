import { QuizQuestion, SimulationRound, TacticalSimulation } from '../types/game';

export type ResolvedSimulationRound = SimulationRound & {
  resolvedId: string;
};

/**
 * Fisher-Yates in-place shuffle on a shallow copy.
 */
export function fisherYatesShuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deduplicates QuizQuestion entries by both unique id and normalized prompt text.
 */
export function deduplicateQuestions(questions: readonly QuizQuestion[]): QuizQuestion[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const result: QuizQuestion[] = [];

  for (const q of questions) {
    if (!q || !q.id || !q.prompt) continue;
    const normPrompt = q.prompt.trim().toLowerCase();
    if (seenIds.has(q.id) || seenPrompts.has(normPrompt)) continue;
    seenIds.add(q.id);
    seenPrompts.add(normPrompt);
    result.push(q);
  }

  return result;
}

/**
 * Builds a randomized, non-repeating question queue for Boss Battle.
 * Prioritizes questions matching `moduleId`, or includes all modules when `includeCrossModule` is true.
 * Never returns questions already present in `usedIds`.
 */
export function buildBossQuestionQueue(
  allQuestions: readonly QuizQuestion[],
  moduleId: string,
  usedIds: ReadonlySet<string>,
  includeCrossModule = false,
  rng: () => number = Math.random
): {
  queue: QuizQuestion[];
  totalScopeCount: number;
  unusedCrossModuleCount: number;
} {
  const uniqueAll = deduplicateQuestions(allQuestions);
  const modSpecific = uniqueAll.filter((q) => q.moduleId === moduleId);
  const hasModulePool = modSpecific.length > 0;

  const scopePool = includeCrossModule || !hasModulePool ? uniqueAll : modSpecific;
  const unusedInScope = scopePool.filter((q) => !usedIds.has(q.id));

  let queue: QuizQuestion[];
  if (includeCrossModule && hasModulePool) {
    // Present unused module-specific questions first (shuffled), then unused cross-module questions (shuffled)
    const primaryUnused = fisherYatesShuffle(
      unusedInScope.filter((q) => q.moduleId === moduleId),
      rng
    );
    const secondaryUnused = fisherYatesShuffle(
      unusedInScope.filter((q) => q.moduleId !== moduleId),
      rng
    );
    queue = [...primaryUnused, ...secondaryUnused];
  } else {
    queue = fisherYatesShuffle(unusedInScope, rng);
  }

  const unusedCrossModuleCount = uniqueAll.filter(
    (q) => q.moduleId !== moduleId && !usedIds.has(q.id)
  ).length;

  return {
    queue,
    totalScopeCount: scopePool.length,
    unusedCrossModuleCount,
  };
}

/**
 * Draws the next eligible question whose id is not in `usedIds`.
 */
export function drawNextQuestion(
  queue: readonly QuizQuestion[],
  usedIds: ReadonlySet<string>
): {
  nextQuestion: QuizQuestion | null;
  remainingQueue: QuizQuestion[];
} {
  const eligible = queue.filter((q) => !usedIds.has(q.id));
  if (eligible.length === 0) {
    return { nextQuestion: null, remainingQueue: [] };
  }
  const [nextQuestion, ...remainingQueue] = eligible;
  return { nextQuestion, remainingQueue };
}

/**
 * Normalizes and shuffles simulation rounds with guaranteed unique IDs and zero duplicates.
 */
export function buildSimulationRoundQueue(
  sim: TacticalSimulation,
  usedRoundIds: ReadonlySet<string> = new Set(),
  rng: () => number = Math.random
): ResolvedSimulationRound[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const uniqueRounds: ResolvedSimulationRound[] = [];

  (sim.rounds || []).forEach((round, idx) => {
    const resolvedId = round.id || `${sim.id}_r${idx + 1}`;
    const normPrompt = (round.prompt || '').trim().toLowerCase();
    if (!normPrompt || seenIds.has(resolvedId) || seenPrompts.has(normPrompt)) return;
    seenIds.add(resolvedId);
    seenPrompts.add(normPrompt);
    if (!usedRoundIds.has(resolvedId)) {
      uniqueRounds.push({ ...round, id: resolvedId, resolvedId });
    }
  });

  return fisherYatesShuffle(uniqueRounds, rng);
}

/**
 * Draws the next unused simulation round from the queue.
 */
export function drawNextSimulationRound(
  queue: readonly ResolvedSimulationRound[],
  usedRoundIds: ReadonlySet<string>
): {
  nextRound: ResolvedSimulationRound | null;
  remainingQueue: ResolvedSimulationRound[];
} {
  const eligible = queue.filter((r) => !usedRoundIds.has(r.resolvedId));
  if (eligible.length === 0) {
    return { nextRound: null, remainingQueue: [] };
  }
  const [nextRound, ...remainingQueue] = eligible;
  return { nextRound, remainingQueue };
}
