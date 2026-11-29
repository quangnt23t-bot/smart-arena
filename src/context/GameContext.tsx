import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE_SUBJECTS,
  DIFFICULTY_TIERS_META,
  TRAINING_TYPES_META,
} from '../data/academyData';
import { CHARACTER_ROSTER } from '../data/characters';
import {
  ITEM_CATALOG,
  OFFICER_CLASSES,
  RANKS,
} from '../data/initialData';
import { useFirebase } from './FirebaseContext';
import {
  deleteClassroomFromCloud,
  deletePeriodicAssessmentFromCloud,
  deleteQuestionBankFromCloud,
  ensureUserProfile,
  gradeExamSubmissionInCloud,
  loadUserCloudSave,
  migrateStarterCollectionsToFirestore,
  namespaceStarterStateForUser,
  saveUserCloudSave,
  syncClassroomToCloud,
  syncExamSubmissionToCloud,
  syncLeaderboardEntry,
  syncPeriodicAssessmentToCloud,
  syncQuestionBankToCloud,
  syncStructuredSubProfiles,
} from '../services/firestoreSync';
import { nexusStorage } from '../services/storage';
import {
  AcademySubject,
  Achievement,
  ActivityRecord,
  ArmorySlot,
  AvatarCustomization,
  Classroom,
  EducationLevel,
  ExamConfigOptions,
  ExamDifficultyTier,
  ExamQuestion,
  ExamSubmission,
  ManagedStudent,
  NexusGameState,
  NexusItem,
  NexusSettings,
  OfficerClassId,
  OperationDifficulty,
  OperationObjectiveType,
  PeriodicAssessment,
  PeriodicExamType,
  QuestionBankItem,
  QuizQuestion,
  QuizReportEntry,
  RankDefinition,
  TeacherProfile,
  TrainingAttemptRecord,
  TrainingDifficulty,
  TrainingProgram,
  TrainingType,
  UserRole,
} from '../types/game';
import { evaluateExamQuestion } from '../utils/examGrader';
import { applyNexusExp, moduleExpRequiredForLevel } from '../utils/exp';
import { playNexusSound, setTacticalMusic } from '../utils/sound';

export interface LevelUpModalData {
  oldLevel: number;
  newLevel: number;
  creditsGained: number;
  rpGained: number;
  skillPointsGained: number;
  milestones: string[];
  promotedRank?: RankDefinition;
  unlockedRegions: string[];
}

export interface NexusToast {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'cyan' | 'amber' | 'emerald' | 'crimson';
}

export interface LaunchExamParams {
  programId: string;
  assessmentId?: string;
  titleOverride?: string;
  trainingIdOverride?: string;
  subjectOverride?: string;
  moduleIdOverride?: string;
  educationLevel?: EducationLevel;
  grade?: string;
  className?: string;
  trainingType?: TrainingType | PeriodicExamType;
  difficultyOverride?: ExamDifficultyTier | TrainingDifficulty;
  examConfig: ExamConfigOptions;
  questions: ExamQuestion[];
}

interface GameContextValue {
  state: NexusGameState;
  currentRank: RankDefinition;
  nextRank: RankDefinition | null;
  expBonusPercent: number;
  scoreBonusPercent: number;
  levelUpModal: LevelUpModalData | null;
  dismissLevelUpModal: () => void;
  toasts: NexusToast[];
  dismissToast: (id: string) => void;
  pushToast: (t: Omit<NexusToast, 'id'>) => void;

  // Role, Education & Custom Subjects
  switchRole: (role: UserRole) => void;
  updateStudentEducation: (opts: {
    educationLevel: EducationLevel;
    grade: string;
    customClassName?: string;
    customEducationLabel?: string;
    currentSubjectId?: string;
  }) => void;
  addCustomSubject: (opts: {
    name: string;
    code: string;
    educationLevels: EducationLevel[];
    description: string;
  }) => AcademySubject;

  // Operations & Campaigns
  claimOperationReward: (opId: string) => void;
  createCustomOperation: (opts: {
    title: string;
    briefing: string;
    difficulty: OperationDifficulty;
    objectiveType: OperationObjectiveType;
    target: number;
  }) => void;
  claimCampaignMission: (campaignId: string, missionId: string) => void;

  // Training Center
  addModule: (opts: { name: string; code: string; category: string; description: string }) => void;
  addLesson: (opts: { moduleId: string; title: string; content: string; durationMinutes: number }) => void;
  completeLesson: (lessonId: string) => void;
  updateLessonNotes: (lessonId: string, notes: string) => void;
  addAssignment: (moduleId: string, title: string) => void;
  completeAssignment: (assignmentId: string) => void;
  addFlashcard: (moduleId: string, front: string, back: string) => void;
  reviewFlashcard: (flashcardId: string, mastered: boolean) => void;
  importModuleContent: (moduleId: string, rawLines: string) => number;
  logTrainingSession: (minutes: number, moduleId?: string) => void;
  addQuestion: (q: Omit<QuizQuestion, 'id'>) => void;
  recordQuizCompletion: (report: Omit<QuizReportEntry, 'id' | 'date'>, perfect: boolean) => void;

  // Military Training Program, Course Selection & Periodic Terminal
  startTrainingProgram: (programId: string, customConfig?: Partial<ExamConfigOptions>) => boolean;
  launchExamSession: (params: LaunchExamParams) => boolean;
  updateActiveExamAnswer: (questionId: string, answer: string) => void;
  toggleActiveExamFlag: (questionId: string) => void;
  setActiveExamIndex: (index: number) => void;
  submitTrainingExam: () => TrainingAttemptRecord | null;
  abandonTrainingExam: () => void;
  createCustomTrainingProgram: (
    opts: Omit<TrainingProgram, 'id' | 'trainingId' | 'isCustom' | 'requiredLevel' | 'requiredRankOrder' | 'rewardExp' | 'rewardCredits' | 'rewardRp'>
  ) => TrainingProgram;

  // Characters & Avatars
  confirmCharacterSelection: (characterId: string, customization: AvatarCustomization) => void;
  confirmTeacherCharacterSelection: (characterId: string, customization: AvatarCustomization) => void;
  updateTeacherProfile: (partial: Partial<TeacherProfile>) => void;

  // Teacher Command Center
  createClass: (opts: Omit<Classroom, 'id' | 'teacherId' | 'teacherName' | 'studentIds'>) => Classroom;
  updateClass: (classId: string, partial: Partial<Classroom>) => void;
  deleteClass: (classId: string) => void;
  addStudentToClass: (
    classId: string,
    opts: { studentId: string; name: string; educationLevel: EducationLevel; grade: string }
  ) => void;
  removeStudentFromClass: (classId: string, studentRowId: string) => void;
  importStudentsBatch: (classId: string, rawLines: string) => number;
  addQuestionBankItem: (
    item: Omit<QuestionBankItem, 'id' | 'createdBy' | 'updatedAt'>
  ) => QuestionBankItem;
  updateQuestionBankItem: (id: string, partial: Partial<QuestionBankItem>) => void;
  deleteQuestionBankItem: (id: string) => void;
  duplicateQuestionBankItem: (id: string) => void;
  importQuestionBankJson: (json: string) => { ok: boolean; count: number; message: string };
  createPeriodicAssessment: (
    opts: Omit<PeriodicAssessment, 'id' | 'assessmentId' | 'teacherId' | 'teacherName' | 'teacherAvatar'>
  ) => PeriodicAssessment;
  updatePeriodicAssessment: (id: string, partial: Partial<PeriodicAssessment>) => void;
  deletePeriodicAssessment: (id: string) => void;
  togglePublishAssessment: (id: string) => void;
  gradeSubmission: (
    submissionId: string,
    opts: {
      manualScores: Record<string, number>;
      questionFeedback: Record<string, string>;
      overallFeedback: string;
      finalize: boolean;
    }
  ) => void;

  // Simulations & Battle
  recordSimulationResult: (opts: {
    title: string;
    score: number;
    maxScore: number;
    exp: number;
    credits: number;
    rp: number;
  }) => void;
  recordBossVictory: (opts: {
    bossId: string;
    bossName: string;
    moduleId: string;
    exp: number;
    credits: number;
    rp: number;
    itemId?: string;
    maxCombo: number;
  }) => void;
  recordBattleQuestions: (answered: number, correct: number) => void;

  // Map & Technology
  exploreRegion: (regionId: string) => void;
  unlockTechNode: (nodeId: string) => { ok: boolean; message: string };

  // Armory, Inventory & Shop
  buyItem: (item: NexusItem) => { ok: boolean; message: string };
  sellItem: (itemId: string) => void;
  equipItem: (itemId: string) => void;
  unequipSlot: (slot: ArmorySlot) => void;
  useItem: (itemId: string) => { ok: boolean; message: string };

  // Personnel & Intelligence
  updateOfficerProfile: (opts: { callsign: string; avatar: string; title: string }) => void;
  switchClass: (classId: OfficerClassId) => void;
  unlockClassSkill: (skillId: string, cost: number) => { ok: boolean; message: string };
  addIntelDoc: (opts: {
    title: string;
    category: 'Mission Intel' | 'Knowledge Note' | 'Research Archive';
    content: string;
  }) => void;
  deleteIntelDoc: (docId: string) => void;

  // Settings & System
  updateSettings: (partial: Partial<NexusSettings>) => void;
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  resetGame: () => void;
  exportSave: () => string;
  importSave: (json: string) => { ok: boolean; message: string };
  syncNow: () => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function updateStreak(
  current: number,
  longest: number,
  lastDate: string | null,
  dates: string[]
) {
  const today = getToday();
  if (lastDate === today) {
    return {
      streak: Math.max(1, current),
      longestStreak: Math.max(1, longest, current),
      lastTrainingDate: today,
      trainingDates: dates.includes(today) ? dates : [...dates, today],
    };
  }
  let next = 1;
  if (lastDate) {
    const prev = new Date(lastDate);
    const curr = new Date(today);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) next = current + 1;
  }
  return {
    streak: next,
    longestStreak: Math.max(longest, next),
    lastTrainingDate: today,
    trainingDates: dates.includes(today) ? dates : [...dates, today],
  };
}

function evaluateWorldAndRanks(draft: NexusGameState): {
  promotedRank?: RankDefinition;
  unlockedRegions: string[];
  unlockedAchievements: Achievement[];
} {
  let promotedRank: RankDefinition | undefined;
  const currentRankDef =
    RANKS.find((r) => r.id === draft.player.rankId) || RANKS[0];

  // Check highest eligible rank
  let bestRank = currentRankDef;
  for (const r of RANKS) {
    if (
      r.order > bestRank.order &&
      draft.player.level >= r.requiredLevel &&
      draft.player.missionsCompleted >= r.requiredMissions &&
      draft.player.trainingMinutes >= r.requiredTrainingMinutes
    ) {
      bestRank = r;
    }
  }
  if (bestRank.order > currentRankDef.order) {
    draft.player.rankId = bestRank.id;
    promotedRank = bestRank;
    draft.records.unshift({
      id: makeId('rec'),
      timestamp: new Date().toISOString(),
      category: 'RANK',
      summary: `Thăng quân hàm lên ${bestRank.name} (Bậc ${bestRank.order}/11).`,
    });
    draft.notifications.unshift({
      id: makeId('notif'),
      title: `RANK PROMOTION: ${bestRank.name.toUpperCase()}`,
      message: bestRank.description,
      timestamp: new Date().toISOString(),
      read: false,
      severity: 'success',
    });
  }

  const rankOrder = bestRank.order;

  // Unlock Campaigns
  draft.campaigns = draft.campaigns.map((c) => ({
    ...c,
    unlocked:
      c.unlocked ||
      (draft.player.level >= c.requiredLevel && rankOrder >= c.requiredRankOrder),
  }));

  // Unlock Map Regions
  const unlockedRegions: string[] = [];
  draft.regions = draft.regions.map((r) => {
    if (
      !r.unlocked &&
      draft.player.level >= r.requiredLevel &&
      rankOrder >= r.requiredRankOrder
    ) {
      unlockedRegions.push(r.name);
      return { ...r, unlocked: true };
    }
    return r;
  });

  // Update level_reached operations & campaign missions
  draft.operations = draft.operations.map((op) => {
    if (op.status === 'active' && op.objectiveType === 'level_reached') {
      const p = Math.min(op.target, draft.player.level);
      return { ...op, progress: p, status: p >= op.target ? 'completed' : 'active' };
    }
    return op;
  });

  draft.campaigns = draft.campaigns.map((cmp) => ({
    ...cmp,
    missions: cmp.missions.map((m) => {
      if (!m.completed && m.objectiveType === 'level_reached') {
        const p = Math.min(m.target, draft.player.level);
        return { ...m, progress: p, completed: p >= m.target };
      }
      return m;
    }),
  }));

  // Evaluate 10 Achievements
  const hasPerfectQuiz = draft.quizReports.some(
    (q) => q.totalQuestions >= 3 && q.accuracy === 100
  );
  const unlockedTechCount = draft.techNodes.filter((t) => t.unlocked).length;
  const unlockedAchievements: Achievement[] = [];

  draft.achievements = draft.achievements.map((ach) => {
    let prog = ach.progress;
    switch (ach.conditionType) {
      case 'missions_completed':
        prog = draft.player.missionsCompleted;
        break;
      case 'perfect_quiz':
        prog = hasPerfectQuiz ? 1 : 0;
        break;
      case 'simulations_completed':
        prog = draft.player.simulationsCompleted;
        break;
      case 'training_minutes':
        prog = draft.player.trainingMinutes;
        break;
      case 'bosses_defeated':
        prog = draft.player.bossesDefeated;
        break;
      case 'rank_order':
        prog = rankOrder;
        break;
      case 'level_reached':
        prog = draft.player.level;
        break;
      case 'tech_unlocked':
        prog = unlockedTechCount;
        break;
      case 'streak_days':
        prog = draft.player.longestStreak;
        break;
    }

    const capped = Math.min(ach.target, prog);
    if (!ach.unlocked && capped >= ach.target) {
      const unlockedAch: Achievement = {
        ...ach,
        progress: capped,
        unlocked: true,
        unlockedAt: new Date().toISOString(),
      };
      unlockedAchievements.push(unlockedAch);
      return unlockedAch;
    }
    return { ...ach, progress: capped };
  });

  // Unlock eligible Character Profiles
  const totalUnlockedAchs = draft.achievements.filter((a) => a.unlocked).length;
  const unlockedSet = new Set(draft.player.unlockedCharacters || []);
  CHARACTER_ROSTER.forEach((char) => {
    if (unlockedSet.has(char.id)) return;
    let eligible = false;
    if (char.unlockType === 'free') eligible = true;
    else if (char.unlockType === 'level' && draft.player.level >= (char.unlockValue || 1)) eligible = true;
    else if (char.unlockType === 'rank' && rankOrder >= (char.unlockValue || 1)) eligible = true;
    else if (char.unlockType === 'missions' && draft.player.missionsCompleted >= (char.unlockValue || 1)) eligible = true;
    else if (char.unlockType === 'achievement' && totalUnlockedAchs >= (char.unlockValue || 1)) eligible = true;
    if (eligible) {
      unlockedSet.add(char.id);
      if (!draft.player.unlockedAvatars.includes(char.portrait)) {
        draft.player.unlockedAvatars.push(char.portrait);
      }
    }
  });
  draft.player.unlockedCharacters = Array.from(unlockedSet);

  // Sync current player row in Teacher's ManagedStudent list
  draft.students = draft.students.map((stu) =>
    stu.isCurrentPlayer
      ? {
          ...stu,
          name: draft.player.callsign,
          avatar: draft.player.avatar,
          level: draft.player.level,
          educationLevel: draft.player.educationLevel,
          grade: draft.player.grade,
        }
      : stu
  );

  return { promotedRank, unlockedRegions, unlockedAchievements };
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, cloudSubmissions, setSyncStatus, setLastSyncedAt } = useFirebase();
  const [state, setState] = useState<NexusGameState>(() => nexusStorage.loadState());
  const [levelUpModal, setLevelUpModal] = useState<LevelUpModalData | null>(null);
  const [toasts, setToasts] = useState<NexusToast[]>([]);
  const [cloudError, setCloudError] = useState<Error | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const hydratedUidRef = useRef<string | null>(null);
  const lastAuthedUidRef = useRef<string | null>(null);
  const knownCloudSaveExistsRef = useRef<boolean>(false);
  const skipNextAutoSaveRef = useRef<boolean>(false);

  useEffect(() => {
    nexusStorage.saveState(state);
  }, [state]);

  // Hydrate or migrate cloud save when user signs in; reset local session on sign-out
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      if (lastAuthedUidRef.current !== null) {
        lastAuthedUidRef.current = null;
        hydratedUidRef.current = null;
        knownCloudSaveExistsRef.current = false;
        setState(nexusStorage.resetState());
      }
      return;
    }

    lastAuthedUidRef.current = user.uid;
    if (hydratedUidRef.current === user.uid) return;

    let cancelled = false;
    (async () => {
      try {
        setSyncStatus('syncing');
        await ensureUserProfile(user, stateRef.current.player.callsign);
        const { state: cloudState, exists } = await loadUserCloudSave(user.uid);
        if (cancelled) return;

        knownCloudSaveExistsRef.current = exists;
        if (exists) {
          skipNextAutoSaveRef.current = true;
          setState(cloudState);
          await Promise.all([
            syncStructuredSubProfiles(user.uid, cloudState, true),
            syncLeaderboardEntry(user.uid, cloudState),
          ]);
        } else {
          const migratedState = namespaceStarterStateForUser(user.uid, stateRef.current);
          skipNextAutoSaveRef.current = true;
          setState(migratedState);
          const created = await saveUserCloudSave(user.uid, migratedState, false);
          knownCloudSaveExistsRef.current = created;
          await Promise.all([
            syncStructuredSubProfiles(user.uid, migratedState, false),
            syncLeaderboardEntry(user.uid, migratedState),
            migrateStarterCollectionsToFirestore(user.uid, migratedState),
          ]);
        }

        if (cancelled) return;
        hydratedUidRef.current = user.uid;
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        if (!cancelled) {
          setSyncStatus('error');
          setCloudError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, setLastSyncedAt, setSyncStatus, user]);

  // Merge real-time cloud examSubmissions (student submissions & teacher grades)
  useEffect(() => {
    if (!authReady || !user || hydratedUidRef.current !== user.uid || cloudSubmissions.length === 0) {
      return;
    }
    setState((prev) => {
      const map = new Map(prev.examSubmissions.map((s) => [s.id, s]));
      let changed = false;
      for (const cs of cloudSubmissions) {
        const existing = map.get(cs.id);
        if (!existing || (existing.status !== 'GRADED' && cs.status === 'GRADED')) {
          map.set(cs.id, cs);
          changed = true;
        }
      }
      if (!changed) return prev;
      skipNextAutoSaveRef.current = true;
      return {
        ...prev,
        examSubmissions: Array.from(map.values()),
      };
    });
  }, [authReady, cloudSubmissions, user]);

  // Debounced auto-save to Firestore whenever state changes for an authenticated user
  useEffect(() => {
    if (!authReady || !user || hydratedUidRef.current !== user.uid) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(() => {
      (async () => {
        try {
          const exists = await saveUserCloudSave(
            user.uid,
            stateRef.current,
            knownCloudSaveExistsRef.current
          );
          knownCloudSaveExistsRef.current = exists;
          await Promise.all([
            syncStructuredSubProfiles(user.uid, stateRef.current, true),
            syncLeaderboardEntry(user.uid, stateRef.current),
          ]);
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
        } catch (err) {
          setSyncStatus('error');
          setCloudError(err instanceof Error ? err : new Error(String(err)));
        }
      })();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [authReady, setLastSyncedAt, setSyncStatus, state, user]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  useEffect(() => {
    setTacticalMusic(state.settings.musicEnabled);
    return () => setTacticalMusic(false);
  }, [state.settings.musicEnabled]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<NexusToast, 'id'>) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissLevelUpModal = useCallback(() => setLevelUpModal(null), []);

  const currentRank = useMemo(
    () => RANKS.find((r) => r.id === state.player.rankId) || RANKS[0],
    [state.player.rankId]
  );

  const nextRank = useMemo(
    () => RANKS.find((r) => r.order === currentRank.order + 1) || null,
    [currentRank.order]
  );

  const expBonusPercent = useMemo(() => {
    const cls = OFFICER_CLASSES.find((c) => c.id === state.player.classId);
    const classPct = cls ? Math.round((cls.expMultiplier - 1) * 100) : 0;
    const gearPct = Object.values(state.player.equipped).reduce((acc, itemId) => {
      const item = ITEM_CATALOG.find((i) => i.id === itemId);
      return acc + (item?.expBonusPercent || 0);
    }, 0);
    const techPct = state.techNodes
      .filter((t) => t.unlocked)
      .reduce((acc, t) => acc + (t.expBonusPercent || 0), 0);
    return classPct + gearPct + techPct;
  }, [state.player.classId, state.player.equipped, state.techNodes]);

  const scoreBonusPercent = useMemo(() => {
    const cls = OFFICER_CLASSES.find((c) => c.id === state.player.classId);
    const classScore = cls?.scoreBonus || 0;
    const gearScore = Object.values(state.player.equipped).reduce((acc, itemId) => {
      const item = ITEM_CATALOG.find((i) => i.id === itemId);
      return acc + (item?.scoreBonusPercent || 0);
    }, 0);
    return classScore + gearScore;
  }, [state.player.classId, state.player.equipped]);

  const applyUpdate = useCallback(
    (
      mutator: (draft: NexusGameState) => {
        exp?: number;
        credits?: number;
        rp?: number;
        itemId?: string;
        moduleId?: string;
        recordCat?: ActivityRecord['category'];
        recordText?: string;
        increments?: Partial<Record<OperationObjectiveType, number>>;
      } | void
    ) => {
      setState((prev) => {
        const draft: NexusGameState = structuredClone(prev);
        const res = mutator(draft) || {};

        // 1. Advance Operations & Campaign Missions
        if (res.increments) {
          const inc = res.increments;
          draft.operations = draft.operations.map((op) => {
            if (op.status !== 'active') return op;
            const d = inc[op.objectiveType] || 0;
            if (d <= 0) return op;
            const nextP = Math.min(op.target, op.progress + d);
            const done = nextP >= op.target;
            if (done) {
              draft.notifications.unshift({
                id: makeId('notif'),
                title: `OPERATION COMPLETE: ${op.codename}`,
                message: `Mục tiêu "${op.title}" đã hoàn tất. Nhận thưởng tại Operations.`,
                timestamp: new Date().toISOString(),
                read: false,
                severity: 'success',
              });
            }
            return { ...op, progress: nextP, status: done ? 'completed' : 'active' };
          });

          draft.campaigns = draft.campaigns.map((cmp) => {
            if (!cmp.unlocked) return cmp;
            return {
              ...cmp,
              missions: cmp.missions.map((m) => {
                if (m.completed) return m;
                const d = inc[m.objectiveType] || 0;
                if (d <= 0) return m;
                const nextP = Math.min(m.target, m.progress + d);
                return { ...m, progress: nextP, completed: nextP >= m.target };
              }),
            };
          });
        }

        // 2. Apply EXP with bonuses
        const rawExp = res.exp || 0;
        const gainedExp =
          rawExp > 0 ? Math.round(rawExp * (1 + expBonusPercent / 100)) : 0;

        const oldLevel = draft.player.level;
        const lv = applyNexusExp(draft.player.level, draft.player.exp, gainedExp);
        draft.player.level = lv.newLevel;
        draft.player.exp = lv.newExp;
        draft.player.credits += (res.credits || 0) + lv.creditsGained;
        draft.player.researchPoints += (res.rp || 0) + lv.rpGained;
        draft.player.skillPoints += lv.skillPointsGained;

        // 3. Module progression
        if (res.moduleId && gainedExp > 0) {
          draft.modules = draft.modules.map((m) => {
            if (m.id !== res.moduleId) return m;
            let mLv = m.level;
            let mExp = m.exp + Math.max(10, Math.round(gainedExp * 0.85));
            while (mExp >= moduleExpRequiredForLevel(mLv)) {
              mExp -= moduleExpRequiredForLevel(mLv);
              mLv += 1;
            }
            return {
              ...m,
              level: mLv,
              exp: mExp,
              mastery: Math.min(100, m.mastery + Math.max(2, Math.round(gainedExp / 18))),
            };
          });
        }

        // 4. Item reward
        if (res.itemId) {
          const existing = draft.inventory.find((i) => i.itemId === res.itemId);
          if (existing) existing.quantity += 1;
          else draft.inventory.push({ itemId: res.itemId, quantity: 1 });
        }

        // 5. Activity Record
        if (res.recordText) {
          draft.records.unshift({
            id: makeId('rec'),
            timestamp: new Date().toISOString(),
            category: res.recordCat || 'TRAINING',
            summary: res.recordText,
          });
          draft.records = draft.records.slice(0, 40);
        }

        // 6. Evaluate Ranks, Regions, Campaigns, Achievements
        const evalRes = evaluateWorldAndRanks(draft);

        if (evalRes.unlockedAchievements.length > 0) {
          evalRes.unlockedAchievements.forEach((ach) => {
            draft.player.credits += ach.rewardCredits;
            draft.player.researchPoints += ach.rewardRp;
            const aLv = applyNexusExp(draft.player.level, draft.player.exp, ach.rewardExp);
            draft.player.level = aLv.newLevel;
            draft.player.exp = aLv.newExp;
            draft.player.credits += aLv.creditsGained;
            draft.player.researchPoints += aLv.rpGained;
            draft.player.skillPoints += aLv.skillPointsGained;

            draft.records.unshift({
              id: makeId('rec'),
              timestamp: new Date().toISOString(),
              category: 'RANK',
              summary: `Mở khóa Achievement "${ach.name}" (+${ach.rewardExp} EXP, +${ach.rewardCredits} Credits).`,
            });
            draft.notifications.unshift({
              id: makeId('notif'),
              title: `ACHIEVEMENT UNLOCKED: ${ach.name}`,
              message: `${ach.description} (+${ach.rewardExp} EXP · +${ach.rewardCredits} Credits)`,
              timestamp: new Date().toISOString(),
              read: false,
              severity: 'success',
            });
          });
          playNexusSound('unlock', draft.settings.soundEnabled, draft.settings.uiSoundEnabled);
        }

        // 7. Level up or Rank promotion modal
        if (draft.player.level > oldLevel || evalRes.promotedRank) {
          draft.records.unshift({
            id: makeId('rec'),
            timestamp: new Date().toISOString(),
            category: 'RANK',
            summary: `Thăng cấp lên Level ${draft.player.level} (+${lv.creditsGained} Credits, +${lv.rpGained} RP).`,
          });

          setTimeout(() => {
            playNexusSound(
              evalRes.promotedRank ? 'promotion' : 'levelup',
              draft.settings.soundEnabled,
              draft.settings.uiSoundEnabled
            );
            setLevelUpModal({
              oldLevel,
              newLevel: draft.player.level,
              creditsGained: lv.creditsGained,
              rpGained: lv.rpGained,
              skillPointsGained: lv.skillPointsGained,
              milestones: lv.milestones,
              promotedRank: evalRes.promotedRank,
              unlockedRegions: evalRes.unlockedRegions,
            });
          }, 80);
        }

        draft.notifications = draft.notifications.slice(0, 30);
        return draft;
      });
    },
    [expBonusPercent]
  );

  const claimOperationReward = useCallback(
    (opId: string) => {
      const op = state.operations.find((o) => o.id === opId);
      if (!op || op.status !== 'completed') return;
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `OPERATION CLAIMED: ${op.codename}`,
        subtitle: `+${op.rewardExp} EXP · +${op.rewardCredits} Credits · +${op.rewardRp} RP`,
        tone: 'cyan',
      });

      applyUpdate((draft) => {
        const target = draft.operations.find((o) => o.id === opId);
        if (!target || target.status !== 'completed') return;
        target.status = 'claimed';
        draft.player.missionsCompleted += 1;
        draft.player.discipline += 5;

        return {
          exp: target.rewardExp,
          credits: target.rewardCredits,
          rp: target.rewardRp,
          itemId: target.rewardItemId,
          recordCat: 'OPERATION',
          recordText: `Hoàn tất ${target.codename}: ${target.title} (+${target.rewardExp} EXP).`,
          increments: { missions_completed: 1 },
        };
      });
    },
    [applyUpdate, pushToast, state.operations, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const createCustomOperation: GameContextValue['createCustomOperation'] = useCallback(
    ({ title, briefing, difficulty, objectiveType, target }) => {
      const mult =
        difficulty === 'EASY'
          ? 1
          : difficulty === 'NORMAL'
            ? 1.4
            : difficulty === 'HARD'
              ? 1.9
              : 2.5;
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        operations: [
          {
            id: makeId('op'),
            codename: `CST-${String(prev.operations.length + 1).padStart(2, '0')} // CUSTOM`,
            title,
            briefing: briefing || 'Nhiệm vụ tự thiết lập bởi Sĩ quan.',
            objective: `Đạt mục tiêu ${target} đơn vị.`,
            category: 'Special',
            difficulty,
            objectiveType,
            target: Math.max(1, target),
            progress: 0,
            rewardExp: Math.round(50 * mult),
            rewardCredits: Math.round(75 * mult),
            rewardRp: Math.round(12 * mult),
            intelNote: 'Nhiệm vụ tự tạo tại Command Operations.',
            completionReport: 'Đạt chỉ tiêu đề ra.',
            status: 'active',
          },
          ...prev.operations,
        ],
      }));
      pushToast({ title: 'Đã triển khai Operation mới', subtitle: title, tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const claimCampaignMission = useCallback(
    (campaignId: string, missionId: string) => {
      const cmp = state.campaigns.find((c) => c.id === campaignId);
      const mis = cmp?.missions.find((m) => m.id === missionId);
      if (!mis || !mis.completed || mis.claimed) return;
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `CAMPAIGN MISSION COMPLETE`,
        subtitle: `${mis.title} · +${mis.rewardExp} EXP · +${mis.rewardCredits} Credits`,
        tone: 'amber',
      });
      applyUpdate((draft) => {
        const c = draft.campaigns.find((x) => x.id === campaignId);
        const m = c?.missions.find((x) => x.id === missionId);
        if (!m || !m.completed || m.claimed) return;
        m.claimed = true;
        draft.player.missionsCompleted += 1;
        return {
          exp: m.rewardExp,
          credits: m.rewardCredits,
          rp: m.rewardRp,
          recordCat: 'OPERATION',
          recordText: `Hoàn tất nhiệm vụ chiến dịch ${c?.title}: "${m.title}".`,
          increments: { missions_completed: 1 },
        };
      });
    },
    [applyUpdate, pushToast, state.campaigns, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const addModule: GameContextValue['addModule'] = useCallback(
    ({ name, code, category, description }) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        modules: [
          ...prev.modules,
          {
            id: makeId('mod'),
            name,
            code: code || `CST-${prev.modules.length + 100}`,
            category: category || 'Custom Module',
            description: description || 'Module học tập tùy chỉnh.',
            level: 1,
            exp: 0,
            mastery: 0,
            trainingMinutes: 0,
            isCustom: true,
          },
        ],
      }));
      pushToast({ title: `Đã khởi tạo Module: ${name}`, tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const addLesson: GameContextValue['addLesson'] = useCallback(
    ({ moduleId, title, content, durationMinutes }) => {
      setState((prev) => ({
        ...prev,
        lessons: [
          ...prev.lessons,
          {
            id: makeId('les'),
            moduleId,
            title,
            content,
            notes: '',
            durationMinutes: Math.max(5, durationMinutes),
            completed: false,
          },
        ],
      }));
    },
    []
  );

  const completeLesson = useCallback(
    (lessonId: string) => {
      const les = state.lessons.find((l) => l.id === lessonId);
      if (!les || les.completed) return;
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `HOÀN THÀNH LESSON`,
        subtitle: `${les.title} (+45 EXP · +12 RP · +${les.durationMinutes}p)`,
        tone: 'emerald',
      });
      applyUpdate((draft) => {
        const l = draft.lessons.find((x) => x.id === lessonId);
        if (!l || l.completed) return;
        l.completed = true;
        draft.player.trainingMinutes += l.durationMinutes;
        draft.player.trainingScore += 15;

        const mod = draft.modules.find((m) => m.id === l.moduleId);
        if (mod) mod.trainingMinutes += l.durationMinutes;

        const st = updateStreak(
          draft.player.streak,
          draft.player.longestStreak,
          draft.player.lastTrainingDate,
          draft.player.trainingDates
        );
        draft.player.streak = st.streak;
        draft.player.longestStreak = st.longestStreak;
        draft.player.lastTrainingDate = st.lastTrainingDate;
        draft.player.trainingDates = st.trainingDates;

        return {
          exp: 45,
          credits: 40,
          rp: 12,
          moduleId: l.moduleId,
          recordCat: 'TRAINING',
          recordText: `Hoàn tất bài học "${l.title}" (+45 EXP, +12 RP).`,
          increments: {
            lessons_completed: 1,
            training_minutes: l.durationMinutes,
          },
        };
      });
    },
    [applyUpdate, pushToast, state.lessons, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const updateLessonNotes = useCallback((lessonId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) => (l.id === lessonId ? { ...l, notes } : l)),
    }));
  }, []);

  const addAssignment = useCallback((moduleId: string, title: string) => {
    setState((prev) => ({
      ...prev,
      assignments: [
        ...prev.assignments,
        { id: makeId('asg'), moduleId, title, completed: false, rewardExp: 35, rewardRp: 8 },
      ],
    }));
  }, []);

  const completeAssignment = useCallback(
    (assignmentId: string) => {
      const asg = state.assignments.find((a) => a.id === assignmentId);
      if (!asg || asg.completed) return;
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: 'Hoàn thành Assignment',
        subtitle: `${asg.title} (+${asg.rewardExp} EXP · +${asg.rewardRp} RP)`,
        tone: 'emerald',
      });
      applyUpdate((draft) => {
        const a = draft.assignments.find((x) => x.id === assignmentId);
        if (!a || a.completed) return;
        a.completed = true;
        draft.player.trainingScore += 10;
        return {
          exp: a.rewardExp,
          credits: 35,
          rp: a.rewardRp,
          moduleId: a.moduleId,
          recordCat: 'TRAINING',
          recordText: `Hoàn thành bài tập "${a.title}" (+${a.rewardExp} EXP).`,
          increments: { assignments_completed: 1 },
        };
      });
    },
    [applyUpdate, pushToast, state.assignments, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const addFlashcard = useCallback((moduleId: string, front: string, back: string) => {
    setState((prev) => ({
      ...prev,
      flashcards: [
        ...prev.flashcards,
        { id: makeId('fc'), moduleId, front, back, reviews: 0, mastered: false },
      ],
    }));
  }, []);

  const reviewFlashcard = useCallback(
    (flashcardId: string, mastered: boolean) => {
      const fc = state.flashcards.find((f) => f.id === flashcardId);
      if (!fc) return;
      playNexusSound('ui', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      applyUpdate((draft) => {
        const f = draft.flashcards.find((x) => x.id === flashcardId);
        if (f) {
          f.reviews += 1;
          f.mastered = mastered;
        }
        return {
          exp: 10,
          credits: 10,
          rp: 3,
          moduleId: fc.moduleId,
          increments: { flashcards_reviewed: 1 },
        };
      });
    },
    [applyUpdate, state.flashcards, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const importModuleContent = useCallback(
    (moduleId: string, rawLines: string) => {
      const lines = rawLines
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return 0;

      setState((prev) => {
        const newLessons = lines.map((line, i) => {
          const [titlePart, contentPart] = line.split('|').map((s) => s.trim());
          return {
            id: makeId(`imp_${i}`),
            moduleId,
            title: titlePart || `Imported Unit ${i + 1}`,
            content: contentPart || titlePart,
            notes: '',
            durationMinutes: 10,
            completed: false,
          };
        });
        return { ...prev, lessons: [...prev.lessons, ...newLessons] };
      });
      pushToast({ title: `Đã Import ${lines.length} bài học mới`, tone: 'cyan' });
      return lines.length;
    },
    [pushToast]
  );

  const logTrainingSession = useCallback(
    (minutes: number, moduleId?: string) => {
      if (minutes <= 0) return;
      const exp = Math.max(15, minutes * 4);
      const credits = Math.max(15, minutes * 3);
      const rp = Math.max(4, Math.round(minutes * 0.8));

      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `TRAINING LOGGED: +${minutes} PHÚT`,
        subtitle: `+${exp} EXP · +${credits} Credits · +${rp} RP`,
        tone: 'cyan',
      });

      applyUpdate((draft) => {
        draft.player.trainingMinutes += minutes;
        draft.player.trainingScore += minutes * 2;
        if (moduleId) {
          const m = draft.modules.find((x) => x.id === moduleId);
          if (m) m.trainingMinutes += minutes;
        }
        const st = updateStreak(
          draft.player.streak,
          draft.player.longestStreak,
          draft.player.lastTrainingDate,
          draft.player.trainingDates
        );
        draft.player.streak = st.streak;
        draft.player.longestStreak = st.longestStreak;
        draft.player.lastTrainingDate = st.lastTrainingDate;
        draft.player.trainingDates = st.trainingDates;

        return {
          exp,
          credits,
          rp,
          moduleId,
          recordCat: 'TRAINING',
          recordText: `Ghi nhận phiên huấn luyện ${minutes} phút (+${exp} EXP, +${rp} RP).`,
          increments: { training_minutes: minutes },
        };
      });
    },
    [applyUpdate, pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const addQuestion: GameContextValue['addQuestion'] = useCallback((q) => {
    setState((prev) => ({
      ...prev,
      questions: [{ ...q, id: makeId('q') }, ...prev.questions],
    }));
  }, []);

  const recordQuizCompletion: GameContextValue['recordQuizCompletion'] = useCallback(
    (report, perfect) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: perfect ? 'PERFECT ANALYST: 100% QUIZ!' : 'QUIZ REPORT LOGGED',
        subtitle: `Đúng ${report.correctCount}/${report.totalQuestions} (${report.accuracy}%) · +${report.expEarned} EXP · +${report.rpEarned} RP`,
        tone: perfect ? 'amber' : 'emerald',
      });

      applyUpdate((draft) => {
        draft.quizReports.unshift({
          ...report,
          id: makeId('qr'),
          date: new Date().toISOString(),
        });
        draft.quizReports = draft.quizReports.slice(0, 40);
        draft.player.questionsAnswered += report.totalQuestions;
        draft.player.correctAnswers += report.correctCount;
        draft.player.intelligenceScore += report.correctCount * 4;

        const st = updateStreak(
          draft.player.streak,
          draft.player.longestStreak,
          draft.player.lastTrainingDate,
          draft.player.trainingDates
        );
        draft.player.streak = st.streak;
        draft.player.longestStreak = st.longestStreak;
        draft.player.lastTrainingDate = st.lastTrainingDate;
        draft.player.trainingDates = st.trainingDates;

        return {
          exp: report.expEarned,
          credits: report.creditsEarned,
          rp: report.rpEarned,
          moduleId: report.moduleId === 'all' ? undefined : report.moduleId,
          recordCat: 'TRAINING',
          recordText: `Hoàn tất Quiz (${report.correctCount}/${report.totalQuestions} · ${report.accuracy}%) (+${report.expEarned} EXP).`,
          increments: { quiz_questions: report.totalQuestions },
        };
      });
    },
    [applyUpdate, pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const launchExamSession = useCallback(
    (params: LaunchExamParams): boolean => {
      if (!params.questions || params.questions.length === 0) {
        pushToast({
          title: 'KHÔNG CÓ CÂU HỎI',
          subtitle: 'Vui lòng chọn hoặc bổ sung ít nhất 1 câu hỏi cho bài kiểm tra.',
          tone: 'crimson',
        });
        return false;
      }

      let pool = [...params.questions];
      if (params.examConfig.randomOrder) {
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
      }
      const targetCount = Math.max(1, Math.min(pool.length, params.examConfig.questionCount || pool.length));
      const snapshot = pool.slice(0, targetCount);
      const now = Date.now();
      const mins = Math.max(0, params.examConfig.timeLimitMinutes);

      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        activeTrainingExam: {
          programId: params.programId,
          assessmentId: params.assessmentId,
          titleOverride: params.titleOverride,
          trainingIdOverride: params.trainingIdOverride,
          subjectOverride: params.subjectOverride,
          educationLevel: params.educationLevel,
          grade: params.grade,
          className: params.className,
          trainingType: params.trainingType,
          difficultyOverride: params.difficultyOverride,
          examConfig: params.examConfig,
          questionsSnapshot: snapshot,
          startedAt: now,
          endsAt: mins > 0 ? now + mins * 60 * 1000 : 0,
          currentIndex: 0,
          answers: {},
          flaggedIds: [],
        },
      }));
      return true;
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const startTrainingProgram = useCallback(
    (programId: string, customConfig?: Partial<ExamConfigOptions>) => {
      const prog = state.trainingPrograms.find((p) => p.id === programId);
      if (!prog) return false;
      if (state.player.level < prog.requiredLevel || currentRank.order < prog.requiredRankOrder) {
        pushToast({
          title: 'CHƯA ĐỦ QUYỀN TRUY CẬP',
          subtitle: `Yêu cầu Level ${prog.requiredLevel} & Rank bậc ${prog.requiredRankOrder}`,
          tone: 'crimson',
        });
        return false;
      }
      const examConfig: ExamConfigOptions = {
        timeLimitMinutes: customConfig?.timeLimitMinutes ?? prog.durationMinutes,
        questionCount: customConfig?.questionCount ?? prog.questions.length,
        passingScore: customConfig?.passingScore ?? prog.passingScore,
        randomOrder: customConfig?.randomOrder ?? false,
        allowPrevious: customConfig?.allowPrevious ?? true,
        allowFlag: customConfig?.allowFlag ?? true,
        autoSubmit: customConfig?.autoSubmit ?? true,
        showResultsAfterSubmission: customConfig?.showResultsAfterSubmission ?? true,
        lockedByTeacher: false,
      };
      return launchExamSession({
        programId: prog.id,
        titleOverride: prog.name,
        trainingIdOverride: prog.trainingId,
        subjectOverride: prog.subject,
        difficultyOverride: prog.difficulty,
        educationLevel: state.player.educationLevel,
        grade: state.player.grade,
        examConfig,
        questions: prog.questions,
      });
    },
    [
      currentRank.order,
      launchExamSession,
      pushToast,
      state.player.educationLevel,
      state.player.grade,
      state.player.level,
      state.trainingPrograms,
    ]
  );

  const updateActiveExamAnswer = useCallback((questionId: string, answer: string) => {
    setState((prev) => {
      if (!prev.activeTrainingExam) return prev;
      return {
        ...prev,
        activeTrainingExam: {
          ...prev.activeTrainingExam,
          answers: {
            ...prev.activeTrainingExam.answers,
            [questionId]: answer,
          },
        },
      };
    });
  }, []);

  const toggleActiveExamFlag = useCallback((questionId: string) => {
    setState((prev) => {
      if (!prev.activeTrainingExam) return prev;
      const exists = prev.activeTrainingExam.flaggedIds.includes(questionId);
      return {
        ...prev,
        activeTrainingExam: {
          ...prev.activeTrainingExam,
          flaggedIds: exists
            ? prev.activeTrainingExam.flaggedIds.filter((id) => id !== questionId)
            : [...prev.activeTrainingExam.flaggedIds, questionId],
        },
      };
    });
  }, []);

  const setActiveExamIndex = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.activeTrainingExam) return prev;
      return {
        ...prev,
        activeTrainingExam: {
          ...prev.activeTrainingExam,
          currentIndex: Math.max(0, index),
        },
      };
    });
  }, []);

  const submitTrainingExam = useCallback((): TrainingAttemptRecord | null => {
    const active = state.activeTrainingExam;
    if (!active) return null;
    const prog = state.trainingPrograms.find((p) => p.id === active.programId) || null;
    const questions =
      active.questionsSnapshot && active.questionsSnapshot.length > 0
        ? active.questionsSnapshot
        : prog?.questions || [];
    if (questions.length === 0) return null;

    const evaluations = questions.map((q) =>
      evaluateExamQuestion(q, active.answers[q.id])
    );
    const maxPoints = evaluations.reduce((acc, e) => acc + e.maxPoints, 0);
    const earnedPoints =
      Math.round(evaluations.reduce((acc, e) => acc + e.earnedPoints, 0) * 10) / 10;
    const scorePercent =
      maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const passingScore = active.examConfig?.passingScore ?? prog?.passingScore ?? 70;
    const passed = scorePercent >= passingScore;
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - active.startedAt) / 1000)
    );
    const loggedMinutes = Math.max(2, Math.round(durationSeconds / 60));

    const diffMeta = DIFFICULTY_TIERS_META.find(
      (d) => d.id === active.difficultyOverride
    );
    const typeMeta = TRAINING_TYPES_META.find(
      (t) => t.id === active.trainingType
    );

    const baseExp = prog
      ? prog.rewardExp
      : Math.round(
          questions.length *
            18 *
            (diffMeta?.rewardMultiplier || 1.25) *
            (typeMeta?.rewardFactor || 1.1)
        );
    const baseCredits = prog
      ? prog.rewardCredits
      : Math.round(questions.length * 22 * (diffMeta?.rewardMultiplier || 1.25));
    const baseRp = prog
      ? prog.rewardRp
      : Math.round(questions.length * 5 * (diffMeta?.rewardMultiplier || 1.2));

    const alreadyPassed = state.trainingRecords.some(
      (r) =>
        (active.assessmentId ? r.assessmentId === active.assessmentId : r.programId === active.programId) &&
        r.passed
    );

    const expEarned = passed
      ? alreadyPassed
        ? Math.round(baseExp * 0.45)
        : baseExp
      : Math.max(15, Math.round(baseExp * 0.25));
    const creditsEarned = passed
      ? alreadyPassed
        ? Math.round(baseCredits * 0.45)
        : baseCredits
      : 15;
    const rpEarned = passed
      ? alreadyPassed
        ? Math.round(baseRp * 0.45)
        : baseRp
      : 4;

    const correctCount = evaluations.filter((e) => e.isCorrect).length;
    const subjectName = active.subjectOverride || prog?.subject || 'General';
    const trainingCode = active.trainingIdOverride || prog?.trainingId || 'TRN-CRS';
    const programName = active.titleOverride || prog?.name || `${subjectName} Assessment`;
    const diffLabel = String(active.difficultyOverride || prog?.difficulty || 'NORMAL');

    const resolvedModuleId =
      prog?.moduleId ||
      BASE_SUBJECTS.find((s) => s.name === subjectName)?.moduleId ||
      state.modules[0]?.id;

    const attempt: TrainingAttemptRecord = {
      id: makeId('trn_rec'),
      programId: active.programId,
      assessmentId: active.assessmentId,
      trainingId: trainingCode,
      programName,
      subject: subjectName,
      educationLevel: active.educationLevel,
      grade: active.grade,
      className: active.className,
      examType: active.trainingType,
      difficulty: diffLabel,
      completedAt: new Date().toISOString(),
      durationSeconds,
      scorePercent,
      passingScore,
      passed,
      earnedPoints,
      maxPoints,
      expEarned,
      creditsEarned,
      rpEarned,
      showResultsAfterSubmission: active.examConfig?.showResultsAfterSubmission ?? true,
      evaluations,
    };

    playNexusSound(
      passed ? 'unlock' : 'confirm',
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled
    );
    pushToast({
      title: passed
        ? `ASSESSMENT PASSED: ${trainingCode}`
        : `ASSESSMENT COMPLETED: ${trainingCode}`,
      subtitle: `Điểm: ${scorePercent}% (Chuẩn ${passingScore}%) · +${expEarned} EXP · +${rpEarned} RP`,
      tone: passed ? 'emerald' : 'amber',
    });

    applyUpdate((draft) => {
      draft.activeTrainingExam = null;
      draft.trainingRecords.unshift(attempt);
      draft.trainingRecords = draft.trainingRecords.slice(0, 80);

      draft.player.trainingMinutes += loggedMinutes;
      draft.player.trainingScore += passed ? diffMeta?.trainingScoreBonus || 25 : 8;
      draft.player.intelligenceScore += correctCount * 5;
      draft.player.questionsAnswered += questions.length;
      draft.player.correctAnswers += correctCount;

      if (resolvedModuleId) {
        const mod = draft.modules.find((m) => m.id === resolvedModuleId);
        if (mod) mod.trainingMinutes += loggedMinutes;
      }

      const st = updateStreak(
        draft.player.streak,
        draft.player.longestStreak,
        draft.player.lastTrainingDate,
        draft.player.trainingDates
      );
      draft.player.streak = st.streak;
      draft.player.longestStreak = st.longestStreak;
      draft.player.lastTrainingDate = st.lastTrainingDate;
      draft.player.trainingDates = st.trainingDates;

      // Update player row in Managed Students
      const allScores = draft.trainingRecords.map((r) => r.scorePercent);
      const avg = Math.round(allScores.reduce((a, b) => a + b, 0) / Math.max(1, allScores.length));
      draft.students = draft.students.map((s) =>
        s.isCurrentPlayer
          ? {
              ...s,
              averageScore: avg,
              trainingProgress: Math.min(100, s.trainingProgress + 8),
              examStatus: passed ? 'COMPLETED' : 'PENDING EXAM',
            }
          : s
      );

      // If this was a Periodic Assessment, log an ExamSubmission for Teacher Grading Center
      if (active.assessmentId) {
        const pa = draft.periodicAssessments.find((a) => a.id === active.assessmentId);
        const hasManual = evaluations.some((e) => e.needsManualGrading);
        const sub: ExamSubmission = {
          id: makeId('sub'),
          assessmentId: active.assessmentId,
          assessmentName: pa?.name || programName,
          classId: pa?.classId || '',
          subject: subjectName,
          studentId: 'stu_player',
          studentName: draft.player.callsign,
          studentAvatar: draft.player.avatar,
          submittedAt: attempt.completedAt,
          durationSeconds,
          answers: { ...active.answers },
          evaluations,
          manualScores: {},
          questionFeedback: {},
          overallFeedback: hasManual
            ? 'Đã tự động chấm các câu trắc nghiệm/số. Câu tự luận/Case Study đang chờ giảng viên chấm.'
            : 'Hệ thống đã tự động chấm toàn bộ bài thi định kỳ.',
          totalScorePercent: scorePercent,
          passed,
          status: hasManual ? 'SUBMITTED' : 'GRADED',
          gradedAt: hasManual ? undefined : attempt.completedAt,
        };
        draft.examSubmissions.unshift(sub);
        if (user) {
          void syncExamSubmissionToCloud(user.uid, sub).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
      }

      return {
        exp: expEarned,
        credits: creditsEarned,
        rp: rpEarned,
        moduleId: resolvedModuleId,
        recordCat: 'TRAINING',
        recordText: `${passed ? 'Đạt' : 'Chưa đạt'} ${trainingCode} (${programName}): ${scorePercent}%.`,
        increments: {
          quiz_questions: questions.length,
          training_minutes: loggedMinutes,
          lessons_completed: passed ? 1 : 0,
        },
      };
    });

    return attempt;
  }, [
    applyUpdate,
    pushToast,
    state.activeTrainingExam,
    state.modules,
    state.settings.soundEnabled,
    state.settings.uiSoundEnabled,
    state.trainingPrograms,
    state.trainingRecords,
  ]);

  const abandonTrainingExam = useCallback(() => {
    setState((prev) => ({ ...prev, activeTrainingExam: null }));
    pushToast({
      title: 'TERMINAL DISCONNECTED',
      subtitle: 'Phiên kiểm tra hiện tại đã bị hủy.',
      tone: 'amber',
    });
  }, [pushToast]);

  const createCustomTrainingProgram: GameContextValue['createCustomTrainingProgram'] = useCallback(
    (opts) => {
      const diffMult =
        opts.difficulty === 'BASIC'
          ? 1
          : opts.difficulty === 'INTERMEDIATE'
            ? 1.3
            : opts.difficulty === 'ADVANCED'
              ? 1.6
              : opts.difficulty === 'EXPERT'
                ? 2
                : 2.4;

      const created: TrainingProgram = {
        ...opts,
        id: makeId('tp_cst'),
        trainingId: `TRN-CST-${Math.floor(100 + Math.random() * 899)}`,
        isCustom: true,
        requiredLevel: 1,
        requiredRankOrder: 1,
        rewardExp: Math.round(70 * diffMult),
        rewardCredits: Math.round(90 * diffMult),
        rewardRp: Math.round(18 * diffMult),
      };

      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        trainingPrograms: [created, ...prev.trainingPrograms],
      }));
      pushToast({
        title: `CUSTOM PROGRAM DEPLOYED`,
        subtitle: `${created.trainingId} · ${created.name}`,
        tone: 'cyan',
      });
      return created;
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  // ---- ROLE, EDUCATION & CUSTOM SUBJECTS ----
  const switchRole = useCallback(
    (role: UserRole) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({ ...prev, activeRole: role }));
      pushToast({
        title: role === 'teacher' ? 'TEACHER COMMAND MODE' : 'STUDENT CADET MODE',
        subtitle:
          role === 'teacher'
            ? `Đã chuyển sang giao diện Giảng viên (${state.teacher.name}).`
            : `Đã chuyển sang giao diện Học viên (${state.player.callsign}).`,
        tone: 'cyan',
      });
    },
    [
      pushToast,
      state.player.callsign,
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled,
      state.teacher.name,
    ]
  );

  const updateStudentEducation: GameContextValue['updateStudentEducation'] = useCallback(
    (opts) => {
      setState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          educationLevel: opts.educationLevel,
          grade: opts.grade,
          customClassName: opts.customClassName ?? prev.player.customClassName,
          customEducationLabel: opts.customEducationLabel ?? prev.player.customEducationLabel,
          currentSubjectId: opts.currentSubjectId ?? prev.player.currentSubjectId,
        },
        students: prev.students.map((s) =>
          s.isCurrentPlayer
            ? { ...s, educationLevel: opts.educationLevel, grade: opts.grade }
            : s
        ),
      }));
    },
    []
  );

  const addCustomSubject: GameContextValue['addCustomSubject'] = useCallback(
    (opts) => {
      const created: AcademySubject = {
        id: makeId('subj_cst'),
        code: (opts.code || 'CST').toUpperCase().slice(0, 6),
        name: opts.name.trim(),
        educationLevels: opts.educationLevels,
        description: opts.description || 'Môn học tùy chỉnh do người dùng thiết lập.',
        moduleId: 'mod_cs',
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customSubjects: [...prev.customSubjects, created],
      }));
      pushToast({
        title: `ADDED SUBJECT: ${created.name}`,
        subtitle: `Mã môn ${created.code}`,
        tone: 'cyan',
      });
      return created;
    },
    [pushToast]
  );

  // ---- CHARACTER & AVATAR SELECTION ----
  const confirmCharacterSelection = useCallback(
    (characterId: string, customization: AvatarCustomization) => {
      const char = CHARACTER_ROSTER.find((c) => c.id === characterId);
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          characterId,
          avatar: customization.portraitSrc,
          avatarCustomization: { ...customization, characterId },
        },
        students: prev.students.map((s) =>
          s.isCurrentPlayer ? { ...s, avatar: customization.portraitSrc } : s
        ),
        records: [
          {
            id: makeId('rec'),
            timestamp: new Date().toISOString(),
            category: 'RANK',
            summary: `Cập nhật nhân vật & Avatar tác chiến: ${char?.name || 'Custom Portrait'}.`,
          },
          ...prev.records.slice(0, 39),
        ],
      }));
      pushToast({
        title: `CHARACTER CONFIRMED: ${char?.name || 'CUSTOM'}`,
        subtitle: 'Ảnh đại diện và hồ sơ nhân vật đã đồng bộ toàn hệ thống.',
        tone: 'cyan',
      });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const confirmTeacherCharacterSelection = useCallback(
    (characterId: string, customization: AvatarCustomization) => {
      const char = CHARACTER_ROSTER.find((c) => c.id === characterId);
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        teacher: {
          ...prev.teacher,
          characterId,
          avatar: customization.portraitSrc,
          avatarCustomization: { ...customization, characterId },
        },
        periodicAssessments: prev.periodicAssessments.map((pa) =>
          pa.teacherId === prev.teacher.id ? { ...pa, teacherAvatar: customization.portraitSrc } : pa
        ),
      }));
      pushToast({
        title: `INSTRUCTOR AVATAR UPDATED`,
        subtitle: `Nhân vật giảng viên: ${char?.name || 'Custom'}`,
        tone: 'cyan',
      });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const updateTeacherProfile = useCallback(
    (partial: Partial<TeacherProfile>) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => {
        const nextTeacher = { ...prev.teacher, ...partial };
        return {
          ...prev,
          teacher: nextTeacher,
          classes: prev.classes.map((c) =>
            c.teacherId === prev.teacher.id ? { ...c, teacherName: nextTeacher.name } : c
          ),
          periodicAssessments: prev.periodicAssessments.map((pa) =>
            pa.teacherId === prev.teacher.id
              ? { ...pa, teacherName: nextTeacher.name, teacherAvatar: nextTeacher.avatar }
              : pa
          ),
        };
      });
      pushToast({ title: 'Đã cập nhật hồ sơ Giảng viên', tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  // ---- TEACHER COMMAND CENTER CRUD ----
  const createClass: GameContextValue['createClass'] = useCallback(
    (opts) => {
      const created: Classroom = {
        ...opts,
        id: makeId('cls'),
        teacherId: state.teacher.id,
        teacherName: state.teacher.name,
        studentIds: [],
      };
      setState((prev) => ({ ...prev, classes: [created, ...prev.classes] }));
      if (user) {
        void syncClassroomToCloud(user.uid, state.teacher.name, created).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({ title: `CREATED CLASS: ${created.className}`, subtitle: created.classCode, tone: 'cyan' });
      return created;
    },
    [pushToast, state.teacher.id, state.teacher.name, user]
  );

  const updateClass = useCallback(
    (classId: string, partial: Partial<Classroom>) => {
      setState((prev) => {
        const nextClasses = prev.classes.map((c) => (c.id === classId ? { ...c, ...partial } : c));
        const updated = nextClasses.find((c) => c.id === classId);
        if (user && updated) {
          void syncClassroomToCloud(user.uid, prev.teacher.name, updated).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return { ...prev, classes: nextClasses };
      });
    },
    [user]
  );

  const deleteClass = useCallback(
    (classId: string) => {
      setState((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== classId),
      }));
      if (user) {
        void deleteClassroomFromCloud(classId).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({ title: 'Đã xóa lớp học', tone: 'amber' });
    },
    [pushToast, user]
  );

  const addStudentToClass: GameContextValue['addStudentToClass'] = useCallback(
    (classId, opts) => {
      const newStu: ManagedStudent = {
        id: makeId('stu'),
        studentId: opts.studentId.trim() || `NX-2189-${Math.floor(100 + Math.random() * 899)}`,
        name: opts.name.trim(),
        avatar: CHARACTER_ROSTER[Math.floor(Math.random() * CHARACTER_ROSTER.length)].portrait,
        classId,
        educationLevel: opts.educationLevel,
        grade: opts.grade,
        level: 1,
        trainingProgress: 0,
        averageScore: 0,
        examStatus: 'PENDING EXAM',
      };
      setState((prev) => {
        const nextClasses = prev.classes.map((c) =>
          c.id === classId ? { ...c, studentIds: [...c.studentIds, newStu.id] } : c
        );
        const updatedCls = nextClasses.find((c) => c.id === classId);
        if (user && updatedCls) {
          void syncClassroomToCloud(user.uid, prev.teacher.name, updatedCls).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return {
          ...prev,
          students: [...prev.students, newStu],
          classes: nextClasses,
        };
      });
      pushToast({ title: `ADDED STUDENT: ${newStu.name}`, tone: 'emerald' });
    },
    [pushToast, user]
  );

  const removeStudentFromClass = useCallback(
    (classId: string, studentRowId: string) => {
      setState((prev) => {
        const nextClasses = prev.classes.map((c) =>
          c.id === classId
            ? { ...c, studentIds: c.studentIds.filter((id) => id !== studentRowId) }
            : c
        );
        const updatedCls = nextClasses.find((c) => c.id === classId);
        if (user && updatedCls) {
          void syncClassroomToCloud(user.uid, prev.teacher.name, updatedCls).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return {
          ...prev,
          classes: nextClasses,
          students: prev.students.filter((s) => !(s.id === studentRowId && !s.isCurrentPlayer)),
        };
      });
    },
    [user]
  );

  const importStudentsBatch = useCallback(
    (classId: string, rawLines: string) => {
      const lines = rawLines
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length === 0) return 0;
      const cls = state.classes.find((c) => c.id === classId);
      const created: ManagedStudent[] = lines.map((line, idx) => {
        const [code, name] = line.includes('|')
          ? line.split('|').map((p) => p.trim())
          : [`NX-IMP-${100 + idx}`, line];
        return {
          id: makeId(`stu_${idx}`),
          studentId: code || `NX-IMP-${100 + idx}`,
          name: name || `Cadet ${idx + 1}`,
          avatar: CHARACTER_ROSTER[idx % CHARACTER_ROSTER.length].portrait,
          classId,
          educationLevel: cls?.educationLevel || 'UPPER_SECONDARY',
          grade: cls?.grade || 'Grade 10',
          level: 1,
          trainingProgress: 0,
          averageScore: 0,
          examStatus: 'PENDING EXAM',
        };
      });
      setState((prev) => {
        const nextClasses = prev.classes.map((c) =>
          c.id === classId
            ? { ...c, studentIds: [...c.studentIds, ...created.map((s) => s.id)] }
            : c
        );
        const updatedCls = nextClasses.find((c) => c.id === classId);
        if (user && updatedCls) {
          void syncClassroomToCloud(user.uid, prev.teacher.name, updatedCls).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return {
          ...prev,
          students: [...prev.students, ...created],
          classes: nextClasses,
        };
      });
      pushToast({ title: `Đã Import ${created.length} học viên vào lớp`, tone: 'cyan' });
      return created.length;
    },
    [pushToast, state.classes, user]
  );

  const addQuestionBankItem: GameContextValue['addQuestionBankItem'] = useCallback(
    (item) => {
      const created: QuestionBankItem = {
        ...item,
        id: makeId('qb'),
        createdBy: state.teacher.name,
        updatedAt: getToday(),
      };
      setState((prev) => ({
        ...prev,
        questionBank: [created, ...prev.questionBank],
      }));
      if (user) {
        void syncQuestionBankToCloud(user.uid, created).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({ title: 'Đã lưu câu hỏi vào Question Bank', tone: 'cyan' });
      return created;
    },
    [pushToast, state.teacher.name, user]
  );

  const updateQuestionBankItem = useCallback(
    (id: string, partial: Partial<QuestionBankItem>) => {
      setState((prev) => {
        const nextBank = prev.questionBank.map((q) =>
          q.id === id ? { ...q, ...partial, updatedAt: getToday() } : q
        );
        const updated = nextBank.find((q) => q.id === id);
        if (user && updated) {
          void syncQuestionBankToCloud(user.uid, updated).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return { ...prev, questionBank: nextBank };
      });
    },
    [user]
  );

  const deleteQuestionBankItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        questionBank: prev.questionBank.filter((q) => q.id !== id),
      }));
      if (user) {
        void deleteQuestionBankFromCloud(id).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
    },
    [user]
  );

  const duplicateQuestionBankItem = useCallback(
    (id: string) => {
      const orig = state.questionBank.find((q) => q.id === id);
      if (!orig) return;
      const copy: QuestionBankItem = {
        ...structuredClone(orig),
        id: makeId('qb'),
        updatedAt: getToday(),
        question: {
          ...structuredClone(orig.question),
          id: makeId('qb_q'),
          prompt: `${orig.question.prompt} (Copy)`,
        },
      };
      setState((prev) => ({ ...prev, questionBank: [copy, ...prev.questionBank] }));
      if (user) {
        void syncQuestionBankToCloud(user.uid, copy).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({ title: 'Đã nhân bản câu hỏi', tone: 'cyan' });
    },
    [pushToast, state.questionBank, user]
  );

  const importQuestionBankJson = useCallback(
    (json: string) => {
      try {
        const parsed = JSON.parse(json);
        if (!Array.isArray(parsed)) {
          return { ok: false, count: 0, message: 'JSON phải là một mảng câu hỏi.' };
        }
        const items: QuestionBankItem[] = parsed.map((raw, i) => ({
          id: makeId(`qb_imp_${i}`),
          educationLevel: raw.educationLevel || 'UPPER_SECONDARY',
          grade: raw.grade || 'Grade 10',
          subject: raw.subject || 'Informatics',
          topic: raw.topic || 'Imported Topic',
          difficulty: raw.difficulty || 'NORMAL',
          createdBy: state.teacher.name,
          updatedAt: getToday(),
          question: {
            ...(raw.question || raw),
            id: makeId(`q_imp_${i}`),
          },
        }));
        setState((prev) => ({ ...prev, questionBank: [...items, ...prev.questionBank] }));
        if (user) {
          void Promise.all(items.slice(0, 30).map((it) => syncQuestionBankToCloud(user.uid, it))).catch(
            (err) => setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        pushToast({ title: `Imported ${items.length} câu hỏi vào Bank`, tone: 'emerald' });
        return { ok: true, count: items.length, message: `Đã import ${items.length} câu hỏi.` };
      } catch (err) {
        return {
          ok: false,
          count: 0,
          message: err instanceof Error ? err.message : 'JSON không hợp lệ.',
        };
      }
    },
    [pushToast, state.teacher.name]
  );

  const createPeriodicAssessment: GameContextValue['createPeriodicAssessment'] = useCallback(
    (opts) => {
      const created: PeriodicAssessment = {
        ...opts,
        id: makeId('pa'),
        assessmentId: `PRD-${Math.floor(100 + Math.random() * 899)}`,
        teacherId: state.teacher.id,
        teacherName: state.teacher.name,
        teacherAvatar: state.teacher.avatar,
      };
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        periodicAssessments: [created, ...prev.periodicAssessments],
        notifications: [
          {
            id: makeId('notif'),
            title: `NEW PERIODIC EXAM: ${created.assessmentId}`,
            message: `${created.name} (${created.className}) · Thời gian: ${created.date} ${created.startTime}`,
            timestamp: new Date().toISOString(),
            read: false,
            severity: 'info',
          },
          ...prev.notifications.slice(0, 29),
        ],
      }));
      if (user) {
        void syncPeriodicAssessmentToCloud(
          user.uid,
          state.teacher.name,
          state.teacher.avatar,
          created
        ).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({
        title: `CREATED EXAM: ${created.assessmentId}`,
        subtitle: `${created.name} · ${created.className}`,
        tone: 'cyan',
      });
      return created;
    },
    [
      pushToast,
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled,
      state.teacher.avatar,
      state.teacher.id,
      state.teacher.name,
      user,
    ]
  );

  const updatePeriodicAssessment = useCallback(
    (id: string, partial: Partial<PeriodicAssessment>) => {
      setState((prev) => {
        const nextList = prev.periodicAssessments.map((pa) =>
          pa.id === id ? { ...pa, ...partial } : pa
        );
        const updated = nextList.find((pa) => pa.id === id);
        if (user && updated) {
          void syncPeriodicAssessmentToCloud(
            user.uid,
            prev.teacher.name,
            prev.teacher.avatar,
            updated
          ).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return { ...prev, periodicAssessments: nextList };
      });
    },
    [user]
  );

  const deletePeriodicAssessment = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        periodicAssessments: prev.periodicAssessments.filter((pa) => pa.id !== id),
      }));
      if (user) {
        void deletePeriodicAssessmentFromCloud(id).catch((err) =>
          setCloudError(err instanceof Error ? err : new Error(String(err)))
        );
      }
      pushToast({ title: 'Đã xóa bài kiểm tra định kỳ', tone: 'amber' });
    },
    [pushToast, user]
  );

  const togglePublishAssessment = useCallback(
    (id: string) => {
      setState((prev) => {
        const nextList = prev.periodicAssessments.map((pa) =>
          pa.id === id ? { ...pa, published: !pa.published } : pa
        );
        const updated = nextList.find((pa) => pa.id === id);
        if (user && updated) {
          void syncPeriodicAssessmentToCloud(
            user.uid,
            prev.teacher.name,
            prev.teacher.avatar,
            updated
          ).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return { ...prev, periodicAssessments: nextList };
      });
    },
    [user]
  );

  const gradeSubmission: GameContextValue['gradeSubmission'] = useCallback(
    (submissionId, opts) => {
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => {
        const draft: NexusGameState = structuredClone(prev);
        const sub = draft.examSubmissions.find((s) => s.id === submissionId);
        if (!sub) return prev;

        const pa = draft.periodicAssessments.find((a) => a.id === sub.assessmentId);
        const passing = pa?.passingScore ?? 70;

        sub.manualScores = { ...opts.manualScores };
        sub.questionFeedback = { ...opts.questionFeedback };
        sub.overallFeedback = opts.overallFeedback;
        sub.evaluations = sub.evaluations.map((ev) => {
          const override = opts.manualScores[ev.questionId];
          const fb = opts.questionFeedback[ev.questionId];
          const earned =
            override !== undefined
              ? Math.max(0, Math.min(ev.maxPoints, override))
              : ev.earnedPoints;
          return {
            ...ev,
            earnedPoints: earned,
            isCorrect: earned >= ev.maxPoints * 0.6,
            needsManualGrading: opts.finalize ? false : ev.needsManualGrading,
            feedback: fb ? `[Giảng viên] ${fb}` : ev.feedback,
          };
        });

        const totalMax = sub.evaluations.reduce((a, e) => a + e.maxPoints, 0);
        const totalEarned = sub.evaluations.reduce((a, e) => a + e.earnedPoints, 0);
        sub.totalScorePercent = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;
        sub.passed = sub.totalScorePercent >= passing;
        sub.status = opts.finalize ? 'GRADED' : 'SUBMITTED';
        if (opts.finalize) sub.gradedAt = new Date().toISOString();

        // Sync back to student's trainingRecords if this submission belongs to the player
        if (sub.studentId === 'stu_player') {
          draft.trainingRecords = draft.trainingRecords.map((rec) =>
            rec.assessmentId === sub.assessmentId
              ? {
                  ...rec,
                  scorePercent: sub.totalScorePercent,
                  earnedPoints: totalEarned,
                  passed: sub.passed,
                  evaluations: sub.evaluations,
                }
              : rec
          );
          if (opts.finalize) {
            draft.notifications.unshift({
              id: makeId('notif'),
              title: `EXAM GRADED: ${sub.assessmentName}`,
              message: `Giảng viên đã chấm xong bài thi: ${sub.totalScorePercent}% (${sub.passed ? 'PASSED' : 'FAILED'}).`,
              timestamp: new Date().toISOString(),
              read: false,
              severity: sub.passed ? 'success' : 'alert',
            });
          }
        }
        if (user) {
          void gradeExamSubmissionInCloud(sub).catch((err) =>
            setCloudError(err instanceof Error ? err : new Error(String(err)))
          );
        }
        return draft;
      });
      pushToast({
        title: opts.finalize ? 'GRADED & FINALIZED' : 'SAVED GRADING DRAFT',
        subtitle: 'Điểm số và nhận xét đã được lưu.',
        tone: 'emerald',
      });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled, user]
  );

  const recordSimulationResult: GameContextValue['recordSimulationResult'] = useCallback(
    ({ title, score, maxScore, exp, credits, rp }) => {
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `SIMULATION COMPLETE`,
        subtitle: `${title} · Điểm ${score}/${maxScore} · +${exp} EXP · +${rp} RP`,
        tone: 'cyan',
      });
      applyUpdate((draft) => {
        draft.player.simulationsCompleted += 1;
        draft.player.intelligenceScore += Math.round(score / 10);
        return {
          exp,
          credits,
          rp,
          recordCat: 'SIMULATION',
          recordText: `Hoàn tất ${title} (${score}/${maxScore} điểm) (+${exp} EXP, +${rp} RP).`,
          increments: { simulations_completed: 1 },
        };
      });
    },
    [applyUpdate, pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const recordBattleQuestions = useCallback(
    (answered: number, correct: number) => {
      if (answered <= 0) return;
      applyUpdate((draft) => {
        draft.player.questionsAnswered += answered;
        draft.player.correctAnswers += correct;
        return { increments: { quiz_questions: answered } };
      });
    },
    [applyUpdate]
  );

  const recordBossVictory: GameContextValue['recordBossVictory'] = useCallback(
    ({ bossId, bossName, moduleId, exp, credits, rp, itemId, maxCombo }) => {
      playNexusSound('levelup', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `ENTITY NEUTRALIZED: ${bossName}`,
        subtitle: `+${exp} EXP · +${credits} Credits · +${rp} RP · Max Combo x${maxCombo}`,
        tone: 'amber',
      });
      applyUpdate((draft) => {
        draft.player.bossesDefeated += 1;
        draft.player.trainingScore += 25;
        draft.regions = draft.regions.map((r) =>
          r.bossId === bossId ? { ...r, progress: Math.min(100, r.progress + 35) } : r
        );
        return {
          exp,
          credits,
          rp,
          itemId,
          moduleId,
          recordCat: 'BATTLE',
          recordText: `Hạ gục Boss ${bossName} trong Simulation Arena (+${exp} EXP, +${credits} Credits).`,
          increments: { bosses_defeated: 1 },
        };
      });
    },
    [applyUpdate, pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const exploreRegion = useCallback(
    (regionId: string) => {
      const reg = state.regions.find((r) => r.id === regionId);
      if (!reg || !reg.unlocked || reg.progress >= 100) return;
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      const nextP = Math.min(100, reg.progress + 25);
      pushToast({
        title: `SECTOR SCAN: ${reg.name}`,
        subtitle: `Tiến độ phân khu: ${nextP}% (+25 EXP · +30 Credits · +8 RP)`,
        tone: 'cyan',
      });
      applyUpdate((draft) => {
        const target = draft.regions.find((r) => r.id === regionId);
        if (!target) return;
        target.progress = Math.min(100, target.progress + 25);
        return {
          exp: 25,
          credits: 30,
          rp: 8,
          recordCat: 'OPERATION',
          recordText: `Quét dữ liệu phân khu ${target.name} đạt ${target.progress}%.`,
        };
      });
    },
    [applyUpdate, pushToast, state.regions, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const unlockTechNode = useCallback(
    (nodeId: string) => {
      const node = state.techNodes.find((t) => t.id === nodeId);
      if (!node) return { ok: false, message: 'Không tìm thấy Technology Node.' };
      if (node.unlocked) return { ok: false, message: 'Công nghệ này đã được mở khóa.' };
      if (node.prerequisiteId) {
        const pre = state.techNodes.find((t) => t.id === node.prerequisiteId);
        if (pre && !pre.unlocked) {
          return { ok: false, message: `Cần nghiên cứu "${pre.name}" trước.` };
        }
      }
      const discount = state.player.unlockedClassSkills.includes('eng_3') ? 0.85 : 1;
      const finalCost = Math.round(node.costRp * discount);
      if (state.player.researchPoints < finalCost) {
        return {
          ok: false,
          message: `Không đủ Research Points (cần ${finalCost} RP, hiện có ${state.player.researchPoints} RP).`,
        };
      }

      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      pushToast({
        title: `TECHNOLOGY UNLOCKED: ${node.name}`,
        subtitle: node.rewardLabel,
        tone: 'cyan',
      });

      applyUpdate((draft) => {
        const t = draft.techNodes.find((x) => x.id === nodeId);
        if (!t || t.unlocked) return;
        t.unlocked = true;
        draft.player.researchPoints -= finalCost;
        if (t.unlockTitle && !draft.player.unlockedTitles.includes(t.unlockTitle)) {
          draft.player.unlockedTitles.push(t.unlockTitle);
        }
        return {
          exp: 40,
          recordCat: 'TECH',
          recordText: `Nghiên cứu thành công "${t.name}" (${t.branch}) — ${t.rewardLabel}.`,
          increments: { tech_unlocked: 1 },
        };
      });
      return { ok: true, message: `Đã mở khóa ${node.name}!` };
    },
    [
      applyUpdate,
      pushToast,
      state.player.researchPoints,
      state.player.unlockedClassSkills,
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled,
      state.techNodes,
    ]
  );

  const buyItem = useCallback(
    (item: NexusItem) => {
      if (state.player.credits < item.priceCredits) {
        return { ok: false, message: 'Không đủ Credits.' };
      }
      if (item.priceRp && state.player.researchPoints < item.priceRp) {
        return { ok: false, message: 'Không đủ Research Points.' };
      }
      playNexusSound('purchase', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => {
        const draft: NexusGameState = structuredClone(prev);
        draft.player.credits -= item.priceCredits;
        if (item.priceRp) draft.player.researchPoints -= item.priceRp;

        if (item.unlockTitle && !draft.player.unlockedTitles.includes(item.unlockTitle)) {
          draft.player.unlockedTitles.push(item.unlockTitle);
        }
        if (item.unlockAvatar && !draft.player.unlockedAvatars.includes(item.unlockAvatar)) {
          draft.player.unlockedAvatars.push(item.unlockAvatar);
        }

        const entry = draft.inventory.find((i) => i.itemId === item.id);
        if (entry) entry.quantity += 1;
        else draft.inventory.push({ itemId: item.id, quantity: 1 });

        draft.records.unshift({
          id: makeId('rec'),
          timestamp: new Date().toISOString(),
          category: 'ARMORY',
          summary: `Mua "${item.name}" từ Armory Requisition.`,
        });
        return draft;
      });
      pushToast({ title: `Đã mua: ${item.name}`, subtitle: item.effect, tone: 'amber' });
      return { ok: true, message: `Đã mua ${item.name}!` };
    },
    [
      pushToast,
      state.player.credits,
      state.player.researchPoints,
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled,
    ]
  );

  const sellItem = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG.find((i) => i.id === itemId);
      if (!item) return;
      playNexusSound('purchase', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => {
        const draft: NexusGameState = structuredClone(prev);
        const idx = draft.inventory.findIndex((i) => i.itemId === itemId);
        if (idx === -1) return prev;
        if (draft.inventory[idx].quantity <= 1) {
          (Object.keys(draft.player.equipped) as ArmorySlot[]).forEach((slot) => {
            if (draft.player.equipped[slot] === itemId) delete draft.player.equipped[slot];
          });
          draft.inventory.splice(idx, 1);
        } else {
          draft.inventory[idx].quantity -= 1;
        }
        draft.player.credits += item.sellCredits;
        return draft;
      });
      pushToast({ title: `Đã thanh lý: ${item.name}`, subtitle: `+${item.sellCredits} Credits`, tone: 'amber' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const equipItem = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG.find((i) => i.id === itemId);
      if (!item) return;
      if (state.player.level < item.requiredLevel) {
        pushToast({
          title: `Yêu cầu Level ${item.requiredLevel}`,
          subtitle: `Chưa đủ cấp độ để trang bị ${item.name}`,
          tone: 'crimson',
        });
        return;
      }
      const armorySlots: ArmorySlot[] = [
        'Uniform',
        'Helmet',
        'Tactical Suit',
        'Emblem',
        'Drone Cosmetic',
        'AI Companion',
        'Equipment',
        'Accessories',
      ];
      if (!armorySlots.includes(item.category as ArmorySlot)) return;

      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          equipped: {
            ...prev.player.equipped,
            [item.category as ArmorySlot]: itemId,
          },
        },
      }));
      pushToast({ title: `Equipped: ${item.name}`, subtitle: item.effect, tone: 'cyan' });
    },
    [pushToast, state.player.level, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const unequipSlot = useCallback((slot: ArmorySlot) => {
    setState((prev) => {
      const next = { ...prev.player.equipped };
      delete next[slot];
      return { ...prev, player: { ...prev.player, equipped: next } };
    });
  }, []);

  const useItem = useCallback(
    (itemId: string) => {
      const item = ITEM_CATALOG.find((i) => i.id === itemId);
      if (!item) return { ok: false, message: 'Vật phẩm không hợp lệ.' };
      if (item.category !== 'Consumable' && item.category !== 'Title' && item.category !== 'Boost') {
        return { ok: false, message: 'Vật phẩm này cần trang bị trong Armory.' };
      }

      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      if (item.category === 'Title') {
        setState((prev) => {
          const draft = structuredClone(prev);
          if (item.unlockTitle && !draft.player.unlockedTitles.includes(item.unlockTitle)) {
            draft.player.unlockedTitles.push(item.unlockTitle);
          }
          if (item.unlockAvatar && !draft.player.unlockedAvatars.includes(item.unlockAvatar)) {
            draft.player.unlockedAvatars.push(item.unlockAvatar);
          }
          return draft;
        });
        pushToast({ title: `Kích hoạt: ${item.name}`, subtitle: item.effect, tone: 'amber' });
        return { ok: true, message: item.effect };
      }

      applyUpdate((draft) => {
        const idx = draft.inventory.findIndex((i) => i.itemId === itemId);
        if (idx === -1) return;
        if (draft.inventory[idx].quantity <= 1) draft.inventory.splice(idx, 1);
        else draft.inventory[idx].quantity -= 1;

        return {
          exp: item.grantExp || 0,
          recordCat: 'ARMORY',
          recordText: `Sử dụng "${item.name}" (${item.effect}).`,
        };
      });
      pushToast({ title: `Đã sử dụng: ${item.name}`, subtitle: item.effect, tone: 'emerald' });
      return { ok: true, message: item.effect };
    },
    [applyUpdate, pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const updateOfficerProfile: GameContextValue['updateOfficerProfile'] = useCallback(
    ({ callsign, avatar, title }) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          callsign: callsign.trim().toUpperCase() || prev.player.callsign,
          avatar,
          title,
        },
      }));
      pushToast({ title: 'Hồ sơ sĩ quan đã được cập nhật', tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const switchClass = useCallback(
    (classId: OfficerClassId) => {
      const cls = OFFICER_CLASSES.find((c) => c.id === classId);
      if (!cls) return;
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        player: { ...prev.player, classId },
        records: [
          {
            id: makeId('rec'),
            timestamp: new Date().toISOString(),
            category: 'RANK',
            summary: `Chuyển đổi chuyên ngành tác chiến sang ${cls.name}.`,
          },
          ...prev.records.slice(0, 39),
        ],
      }));
      pushToast({ title: `CLASS ASSIGNED: ${cls.name}`, subtitle: cls.passiveBonus, tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const unlockClassSkill = useCallback(
    (skillId: string, cost: number) => {
      if (state.player.unlockedClassSkills.includes(skillId)) {
        return { ok: false, message: 'Kỹ năng đã được mở khóa.' };
      }
      if (state.player.skillPoints < cost) {
        return { ok: false, message: `Cần ${cost} Skill Points để mở khóa.` };
      }
      playNexusSound('unlock', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        player: {
          ...prev.player,
          skillPoints: prev.player.skillPoints - cost,
          unlockedClassSkills: [...prev.player.unlockedClassSkills, skillId],
        },
      }));
      pushToast({ title: 'Đã mở khóa kỹ năng chuyên ngành', tone: 'cyan' });
      return { ok: true, message: 'Đã mở khóa kỹ năng!' };
    },
    [
      pushToast,
      state.player.skillPoints,
      state.player.unlockedClassSkills,
      state.settings.soundEnabled,
      state.settings.uiSoundEnabled,
    ]
  );

  const addIntelDoc: GameContextValue['addIntelDoc'] = useCallback(
    ({ title, category, content }) => {
      playNexusSound('confirm', state.settings.soundEnabled, state.settings.uiSoundEnabled);
      setState((prev) => ({
        ...prev,
        intelDocs: [
          {
            id: makeId('doc'),
            title,
            category,
            content,
            updatedAt: new Date().toISOString(),
          },
          ...prev.intelDocs,
        ],
      }));
      pushToast({ title: 'Đã lưu tài liệu Intelligence', subtitle: title, tone: 'cyan' });
    },
    [pushToast, state.settings.soundEnabled, state.settings.uiSoundEnabled]
  );

  const deleteIntelDoc = useCallback((docId: string) => {
    setState((prev) => ({
      ...prev,
      intelDocs: prev.intelDocs.filter((d) => d.id !== docId),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<NexusSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const resetGame = useCallback(() => {
    const fresh = nexusStorage.resetState();
    setState(fresh);
    setLevelUpModal(null);
    pushToast({ title: 'SYSTEM RESET COMPLETE', subtitle: 'Khởi tạo hồ sơ Recruit VANGUARD mới.', tone: 'cyan' });
  }, [pushToast]);

  const exportSave = useCallback(() => nexusStorage.exportJson(state), [state]);

  const importSave = useCallback(
    (json: string) => {
      try {
        const parsed = nexusStorage.importJson(json);
        setState(parsed);
        pushToast({ title: 'DATA RESTORED', subtitle: 'Khôi phục dữ liệu thành công.', tone: 'emerald' });
        return { ok: true, message: 'Khôi phục dữ liệu thành công!' };
      } catch (err) {
        return { ok: false, message: err instanceof Error ? err.message : 'JSON không hợp lệ.' };
      }
    },
    [pushToast]
  );

  const syncNow = useCallback(async () => {
    if (!user) return;
    try {
      setSyncStatus('syncing');
      await ensureUserProfile(user, stateRef.current.player.callsign);
      const exists = await saveUserCloudSave(
        user.uid,
        stateRef.current,
        knownCloudSaveExistsRef.current
      );
      knownCloudSaveExistsRef.current = exists;
      await Promise.all([
        syncStructuredSubProfiles(user.uid, stateRef.current, true),
        syncLeaderboardEntry(user.uid, stateRef.current),
        migrateStarterCollectionsToFirestore(user.uid, stateRef.current),
      ]);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      pushToast({
        title: 'CLOUD SYNC COMPLETE',
        subtitle: 'Đã đồng bộ toàn bộ hồ sơ & bộ sưu tập lên Firebase Firestore.',
        tone: 'emerald',
      });
    } catch (err) {
      setSyncStatus('error');
      setCloudError(err instanceof Error ? err : new Error(String(err)));
    }
  }, [pushToast, setLastSyncedAt, setSyncStatus, user]);

  if (cloudError) {
    throw cloudError;
  }

  return (
    <GameContext.Provider
      value={{
        state,
        currentRank,
        nextRank,
        expBonusPercent,
        scoreBonusPercent,
        levelUpModal,
        dismissLevelUpModal,
        toasts,
        dismissToast,
        pushToast,
        switchRole,
        updateStudentEducation,
        addCustomSubject,
        claimOperationReward,
        createCustomOperation,
        claimCampaignMission,
        addModule,
        addLesson,
        completeLesson,
        updateLessonNotes,
        addAssignment,
        completeAssignment,
        addFlashcard,
        reviewFlashcard,
        importModuleContent,
        logTrainingSession,
        addQuestion,
        recordQuizCompletion,
        startTrainingProgram,
        launchExamSession,
        updateActiveExamAnswer,
        toggleActiveExamFlag,
        setActiveExamIndex,
        submitTrainingExam,
        abandonTrainingExam,
        createCustomTrainingProgram,
        confirmCharacterSelection,
        confirmTeacherCharacterSelection,
        updateTeacherProfile,
        createClass,
        updateClass,
        deleteClass,
        addStudentToClass,
        removeStudentFromClass,
        importStudentsBatch,
        addQuestionBankItem,
        updateQuestionBankItem,
        deleteQuestionBankItem,
        duplicateQuestionBankItem,
        importQuestionBankJson,
        createPeriodicAssessment,
        updatePeriodicAssessment,
        deletePeriodicAssessment,
        togglePublishAssessment,
        gradeSubmission,
        recordSimulationResult,
        recordBossVictory,
        recordBattleQuestions,
        exploreRegion,
        unlockTechNode,
        buyItem,
        sellItem,
        equipItem,
        unequipSlot,
        useItem,
        updateOfficerProfile,
        switchClass,
        unlockClassSkill,
        addIntelDoc,
        deleteIntelDoc,
        updateSettings,
        markNotificationsRead,
        clearNotifications,
        resetGame,
        exportSave,
        importSave,
        syncNow,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
