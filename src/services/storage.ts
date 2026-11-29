import { createInitialNexusState } from '../data/initialData';
import {
  INITIAL_CLASSES,
  INITIAL_EXAM_SUBMISSIONS,
  INITIAL_PERIODIC_ASSESSMENTS,
  INITIAL_QUESTION_BANK,
  INITIAL_STUDENTS,
} from '../data/academyData';
import { CHARACTER_ROSTER } from '../data/characters';
import { INITIAL_TRAINING_PROGRAMS } from '../data/trainingPrograms';
import { NexusGameState } from '../types/game';

const STORAGE_KEY = 'nexus_tactical_academy_save_v1';

/**
 * StorageAdapter abstraction enabling drop-in replacement with Supabase
 * (Auth, Postgres persistence, Realtime Leaderboards) in future releases.
 */
export interface NexusStorageAdapter {
  loadState(): NexusGameState;
  saveState(state: NexusGameState): void;
  resetState(): NexusGameState;
  exportJson(state: NexusGameState): string;
  importJson(raw: string): NexusGameState;
}

export function hydrateState(parsed: NexusGameState): NexusGameState {
  const base = createInitialNexusState();
  const freeChars = CHARACTER_ROSTER.filter((c) => c.unlockType === 'free').map(
    (c) => c.id
  );
  // Deduplicate existing questions and merge any missing starter questions by ID / prompt
  const rawQuestions =
    Array.isArray(parsed.questions) && parsed.questions.length > 0
      ? parsed.questions
      : base.questions;
  const seenQuestionIds = new Set<string>();
  const seenQuestionPrompts = new Set<string>();
  const mergedQuestions = [];
  for (const q of [...rawQuestions, ...base.questions]) {
    if (!q || !q.id || !q.prompt) continue;
    const normPrompt = q.prompt.trim().toLowerCase();
    if (seenQuestionIds.has(q.id) || seenQuestionPrompts.has(normPrompt)) continue;
    seenQuestionIds.add(q.id);
    seenQuestionPrompts.add(normPrompt);
    mergedQuestions.push(q);
  }

  // Enrich starter simulations with round IDs and new starter rounds while preserving custom simulations
  const rawSims =
    Array.isArray(parsed.simulations) && parsed.simulations.length > 0
      ? parsed.simulations
      : base.simulations;
  const baseSimMap = new Map(base.simulations.map((s) => [s.id, s]));
  const seenSimIds = new Set<string>();
  const mergedSimulations = rawSims.map((sim) => {
    seenSimIds.add(sim.id);
    const baseSim = baseSimMap.get(sim.id);
    if (!baseSim) {
      return {
        ...sim,
        rounds: (sim.rounds || []).map((r, idx) => ({
          ...r,
          id: r.id || `${sim.id}_r${idx + 1}`,
        })),
      };
    }
    const existingPrompts = new Set(
      (sim.rounds || []).map((r) => r.prompt.trim().toLowerCase())
    );
    const normalizedExisting = (sim.rounds || []).map((r, idx) => {
      const matchedBase = baseSim.rounds.find(
        (br) => br.prompt.trim().toLowerCase() === r.prompt.trim().toLowerCase()
      );
      return {
        ...r,
        id: r.id || matchedBase?.id || `${sim.id}_r${idx + 1}`,
      };
    });
    const extraBaseRounds = baseSim.rounds.filter(
      (br) => !existingPrompts.has(br.prompt.trim().toLowerCase())
    );
    return {
      ...sim,
      rounds: [...normalizedExisting, ...extraBaseRounds],
    };
  });
  for (const baseSim of base.simulations) {
    if (!seenSimIds.has(baseSim.id)) {
      mergedSimulations.push(baseSim);
    }
  }

  return {
    ...base,
    ...parsed,
    activeRole: parsed.activeRole || 'student',
    questions: mergedQuestions,
    simulations: mergedSimulations,
    player: {
      ...base.player,
      ...parsed.player,
      characterId: parsed.player?.characterId || base.player.characterId,
      avatarCustomization: parsed.player?.avatarCustomization || base.player.avatarCustomization,
      educationLevel: parsed.player?.educationLevel || base.player.educationLevel,
      grade: parsed.player?.grade || base.player.grade,
      currentSubjectId: parsed.player?.currentSubjectId || base.player.currentSubjectId,
      unlockedCharacters:
        Array.isArray(parsed.player?.unlockedCharacters) &&
        parsed.player.unlockedCharacters.length > 0
          ? parsed.player.unlockedCharacters
          : freeChars,
    },
    teacher: parsed.teacher ? { ...base.teacher, ...parsed.teacher } : base.teacher,
    classes:
      Array.isArray(parsed.classes) && parsed.classes.length > 0
        ? parsed.classes
        : INITIAL_CLASSES,
    students:
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students
        : INITIAL_STUDENTS,
    customSubjects: Array.isArray(parsed.customSubjects) ? parsed.customSubjects : [],
    questionBank:
      Array.isArray(parsed.questionBank) && parsed.questionBank.length > 0
        ? parsed.questionBank
        : INITIAL_QUESTION_BANK,
    periodicAssessments:
      Array.isArray(parsed.periodicAssessments) && parsed.periodicAssessments.length > 0
        ? parsed.periodicAssessments
        : INITIAL_PERIODIC_ASSESSMENTS,
    examSubmissions: Array.isArray(parsed.examSubmissions)
      ? parsed.examSubmissions
      : INITIAL_EXAM_SUBMISSIONS,
    trainingPrograms:
      Array.isArray(parsed.trainingPrograms) && parsed.trainingPrograms.length > 0
        ? parsed.trainingPrograms
        : INITIAL_TRAINING_PROGRAMS,
    trainingRecords: Array.isArray(parsed.trainingRecords) ? parsed.trainingRecords : [],
    activeTrainingExam: parsed.activeTrainingExam ?? null,
  };
}

class LocalNexusStorage implements NexusStorageAdapter {
  loadState(): NexusGameState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialNexusState();
        this.saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as NexusGameState;
      if (!parsed || !parsed.player || !Array.isArray(parsed.operations)) {
        const fresh = createInitialNexusState();
        this.saveState(fresh);
        return fresh;
      }
      return hydrateState(parsed);
    } catch {
      return createInitialNexusState();
    }
  }

  saveState(state: NexusGameState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota failure
    }
  }

  resetState(): NexusGameState {
    const fresh = createInitialNexusState();
    this.saveState(fresh);
    return fresh;
  }

  exportJson(state: NexusGameState): string {
    return JSON.stringify(state, null, 2);
  }

  importJson(raw: string): NexusGameState {
    const parsed = JSON.parse(raw) as NexusGameState;
    if (!parsed || !parsed.player || typeof parsed.player.level !== 'number' || !Array.isArray(parsed.operations)) {
      throw new Error('Dữ liệu JSON không đúng định dạng NEXUS.');
    }
    const hydrated = hydrateState(parsed);
    this.saveState(hydrated);
    return hydrated;
  }
}

export const nexusStorage: NexusStorageAdapter = new LocalNexusStorage();
