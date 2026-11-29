import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  Classroom,
  ExamSubmission,
  LeaderboardMember,
  NexusGameState,
  PeriodicAssessment,
  QuestionBankItem,
} from '../types/game';
import { hydrateState } from './storage';

const DEFAULT_PORTRAIT = '/src/assets/images/char_vanguard_male_1795945988865.jpg';

export function sanitizeDocId(raw: string, fallback = 'nexus_doc'): string {
  const cleaned = (raw || fallback).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function safeAvatar(src?: string | null): string {
  if (!src || typeof src !== 'string') return DEFAULT_PORTRAIT;
  if (src.length > 32000) return DEFAULT_PORTRAIT;
  return src;
}

export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function canPerformVerifiedWrite(): boolean {
  return Boolean(auth.currentUser && auth.currentUser.emailVerified);
}

export async function ensureUserProfile(user: User, callsign: string): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeDocId(user.uid);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const email = (user.email || `${uid}@nexus.local`).slice(0, 256);
  const displayName = (user.displayName || callsign || 'NEXUS Officer').slice(0, 120);
  const photoURL = (user.photoURL || '').slice(0, 1024);
  const safeCallsign = (callsign || 'VANGUARD').slice(0, 64);

  if (!exists) {
    try {
      await setDoc(ref, {
        uid,
        email,
        displayName,
        photoURL,
        callsign: safeCallsign,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        email,
        displayName,
        photoURL,
        callsign: safeCallsign,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

async function upsertSubProfile(
  uid: string,
  profileType: 'student' | 'teacher' | 'progress',
  payload: Record<string, unknown>,
  knownExists: boolean
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const safeUid = sanitizeDocId(uid);
  const path = `users/${safeUid}/profiles/${profileType}`;
  const ref = doc(db, 'users', safeUid, 'profiles', profileType);

  let exists = knownExists;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const cleanPayload = stripUndefined(payload);
  if (!exists) {
    try {
      await setDoc(ref, {
        uid: safeUid,
        profileType,
        payload: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function syncStructuredSubProfiles(
  uid: string,
  state: NexusGameState,
  knownExists: boolean
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;

  const studentPayload = {
    callsign: (state.player.callsign || 'VANGUARD').slice(0, 64),
    characterId: state.player.characterId,
    avatar: safeAvatar(state.player.avatar),
    avatarCustomization: {
      ...state.player.avatarCustomization,
      portraitSrc: safeAvatar(state.player.avatarCustomization?.portraitSrc),
    },
    educationLevel: state.player.educationLevel,
    grade: state.player.grade,
    currentSubjectId: state.player.currentSubjectId,
    classId: state.player.classId,
    rankId: state.player.rankId,
    title: state.player.title,
    level: state.player.level,
    exp: state.player.exp,
    credits: state.player.credits,
    researchPoints: state.player.researchPoints,
    skillPoints: state.player.skillPoints,
    unlockedClassSkills: state.player.unlockedClassSkills,
    unlockedCharacters: state.player.unlockedCharacters,
    unlockedTitles: state.player.unlockedTitles,
    unlockedAvatars: state.player.unlockedAvatars.map((a) => safeAvatar(a)),
    equipped: state.player.equipped,
    trainingScore: state.player.trainingScore,
    intelligenceScore: state.player.intelligenceScore,
    discipline: state.player.discipline,
    streak: state.player.streak,
    longestStreak: state.player.longestStreak,
  };

  const teacherPayload = {
    instructorId: state.teacher.instructorId,
    name: (state.teacher.name || 'Cmdr. Lin').slice(0, 100),
    role: state.teacher.role,
    subject: state.teacher.subject,
    description: state.teacher.description,
    characterId: state.teacher.characterId,
    avatar: safeAvatar(state.teacher.avatar),
    avatarCustomization: {
      ...state.teacher.avatarCustomization,
      portraitSrc: safeAvatar(state.teacher.avatarCustomization?.portraitSrc),
    },
  };

  const avgExamScore =
    state.trainingRecords.length > 0
      ? Math.round(
          state.trainingRecords.reduce((acc, r) => acc + r.scorePercent, 0) /
            state.trainingRecords.length
        )
      : 0;

  const progressPayload = {
    missionsCompleted: state.player.missionsCompleted,
    trainingMinutes: state.player.trainingMinutes,
    simulationsCompleted: state.player.simulationsCompleted,
    bossesDefeated: state.player.bossesDefeated,
    questionsAnswered: state.player.questionsAnswered,
    correctAnswers: state.player.correctAnswers,
    averageExamScore: avgExamScore,
    completedAssignmentsCount: state.assignments.filter((a) => a.completed).length,
    totalAssignmentsCount: state.assignments.length,
    assignmentsSummary: state.assignments.slice(0, 40).map((a) => ({
      id: a.id,
      moduleId: a.moduleId,
      title: a.title,
      completed: a.completed,
      rewardExp: a.rewardExp,
    })),
    achievementsSummary: state.achievements.map((a) => ({
      id: a.id,
      name: a.name,
      progress: a.progress,
      target: a.target,
      unlocked: a.unlocked,
      unlockedAt: a.unlockedAt ?? null,
    })),
    recentTrainingScores: state.trainingRecords.slice(0, 20).map((r) => ({
      id: r.id,
      trainingId: r.trainingId,
      programName: r.programName,
      subject: r.subject,
      scorePercent: r.scorePercent,
      passed: r.passed,
      completedAt: r.completedAt,
    })),
    recentQuizScores: state.quizReports.slice(0, 20).map((q) => ({
      id: q.id,
      moduleId: q.moduleId,
      accuracy: q.accuracy,
      expEarned: q.expEarned,
      date: q.date,
    })),
  };

  await Promise.all([
    upsertSubProfile(uid, 'student', studentPayload, knownExists),
    upsertSubProfile(uid, 'teacher', teacherPayload, knownExists),
    upsertSubProfile(uid, 'progress', progressPayload, knownExists),
  ]);
}

export async function loadUserCloudSave(
  uid: string
): Promise<{ state: NexusGameState; exists: boolean }> {
  const safeUid = sanitizeDocId(uid);
  const path = `users/${safeUid}/saves/nexus_v3`;
  const ref = doc(db, 'users', safeUid, 'saves', 'nexus_v3');

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { state: hydrateState({} as NexusGameState), exists: false };
    }
    const data = snap.data() as NexusGameState;
    return { state: hydrateState(data), exists: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function buildSanitizedSavePayload(uid: string, state: NexusGameState) {
  const cleanState = stripUndefined({
    version: state.version,
    activeRole: state.activeRole === 'teacher' ? 'teacher' : 'student',
    player: {
      ...state.player,
      callsign: (state.player.callsign || 'VANGUARD').slice(0, 64),
      avatar: safeAvatar(state.player.avatar),
      avatarCustomization: {
        ...state.player.avatarCustomization,
        portraitSrc: safeAvatar(state.player.avatarCustomization?.portraitSrc),
      },
    },
    teacher: {
      ...state.teacher,
      name: (state.teacher.name || 'Cmdr. Lin').slice(0, 100),
      avatar: safeAvatar(state.teacher.avatar),
      avatarCustomization: {
        ...state.teacher.avatarCustomization,
        portraitSrc: safeAvatar(state.teacher.avatarCustomization?.portraitSrc),
      },
    },
    classes: (state.classes || []).slice(0, 50),
    students: (state.students || []).slice(0, 200),
    customSubjects: (state.customSubjects || []).slice(0, 40),
    questionBank: (state.questionBank || []).slice(0, 200),
    periodicAssessments: (state.periodicAssessments || []).slice(0, 60),
    examSubmissions: (state.examSubmissions || []).slice(0, 150),
    operations: (state.operations || []).slice(0, 60),
    campaigns: (state.campaigns || []).slice(0, 20),
    modules: (state.modules || []).slice(0, 40),
    lessons: (state.lessons || []).slice(0, 120),
    assignments: (state.assignments || []).slice(0, 120),
    flashcards: (state.flashcards || []).slice(0, 200),
    questions: (state.questions || []).slice(0, 200),
    quizReports: (state.quizReports || []).slice(0, 80),
    trainingPrograms: (state.trainingPrograms || []).slice(0, 60),
    trainingRecords: (state.trainingRecords || []).slice(0, 80),
    activeTrainingExam: state.activeTrainingExam ?? null,
    simulations: (state.simulations || []).slice(0, 30),
    bosses: (state.bosses || []).slice(0, 30),
    regions: (state.regions || []).slice(0, 30),
    techNodes: (state.techNodes || []).slice(0, 60),
    inventory: (state.inventory || []).slice(0, 120),
    intelDocs: (state.intelDocs || []).slice(0, 80),
    achievements: (state.achievements || []).slice(0, 40),
    records: (state.records || []).slice(0, 80),
    notifications: (state.notifications || []).slice(0, 40),
    settings: state.settings,
  });

  const approxSize = JSON.stringify(cleanState).length;
  if (approxSize > 780000) {
    cleanState.trainingRecords = cleanState.trainingRecords.slice(0, 25);
    cleanState.quizReports = cleanState.quizReports.slice(0, 25);
    cleanState.records = cleanState.records.slice(0, 30);
    cleanState.examSubmissions = cleanState.examSubmissions.slice(0, 50);
  }

  return { uid, ...cleanState };
}

export async function saveUserCloudSave(
  uid: string,
  state: NexusGameState,
  knownExists: boolean
): Promise<boolean> {
  if (!canPerformVerifiedWrite()) return knownExists;
  const safeUid = sanitizeDocId(uid);
  const path = `users/${safeUid}/saves/nexus_v3`;
  const ref = doc(db, 'users', safeUid, 'saves', 'nexus_v3');
  const payload = buildSanitizedSavePayload(safeUid, state);

  let docExists = knownExists;
  if (!docExists) {
    try {
      const snap = await getDoc(ref);
      docExists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  if (!docExists) {
    try {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const { uid: _omitUid, ...mutableFields } = payload;
    try {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

/**
 * Namespaces starter/demo IDs per user so initial migration to top-level
 * Firestore collections (classrooms, questionBank, periodicAssessments, examSubmissions)
 * never collides with another user's documents.
 */
export function namespaceStarterStateForUser(
  uid: string,
  state: NexusGameState
): NexusGameState {
  const suffix = sanitizeDocId(uid).slice(0, 10);
  const tag = `__${suffix}`;
  const mapClassId = (id: string) => (id.endsWith(tag) ? id : `${id}${tag}`);
  const mapAssessId = (id: string) => (id.endsWith(tag) ? id : `${id}${tag}`);
  const mapQbId = (id: string) => (id.endsWith(tag) ? id : `${id}${tag}`);
  const mapSubId = (id: string) => (id.endsWith(tag) ? id : `${id}${tag}`);

  return {
    ...state,
    classes: state.classes.map((c) => ({
      ...c,
      id: mapClassId(c.id),
      teacherId: uid,
      teacherName: state.teacher.name,
    })),
    students: state.students.map((s) => ({
      ...s,
      classId: mapClassId(s.classId),
    })),
    questionBank: state.questionBank.map((q) => ({
      ...q,
      id: mapQbId(q.id),
      createdBy: state.teacher.name,
    })),
    periodicAssessments: state.periodicAssessments.map((pa) => ({
      ...pa,
      id: mapAssessId(pa.id),
      classId: mapClassId(pa.classId),
      teacherId: uid,
      teacherName: state.teacher.name,
      teacherAvatar: state.teacher.avatar,
    })),
    examSubmissions: state.examSubmissions.map((sub) => ({
      ...sub,
      id: mapSubId(sub.id),
      assessmentId: mapAssessId(sub.assessmentId),
      classId: mapClassId(sub.classId),
    })),
    trainingRecords: state.trainingRecords.map((rec) =>
      rec.assessmentId ? { ...rec, assessmentId: mapAssessId(rec.assessmentId) } : rec
    ),
  };
}

export async function migrateStarterCollectionsToFirestore(
  uid: string,
  state: NexusGameState
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;

  await Promise.all([
    ...state.classes.slice(0, 12).map((c) =>
      syncClassroomToCloud(uid, state.teacher.name, c)
    ),
    ...state.questionBank.slice(0, 25).map((qb) =>
      syncQuestionBankToCloud(uid, qb)
    ),
    ...state.periodicAssessments.slice(0, 12).map((pa) =>
      syncPeriodicAssessmentToCloud(uid, state.teacher.name, state.teacher.avatar, pa)
    ),
  ]);

  // Migrate initial submissions after parent periodicAssessments exist
  for (const sub of state.examSubmissions.slice(0, 12)) {
    await syncExamSubmissionToCloud(uid, sub, sub.status === 'GRADED' ? sub : undefined);
  }
}

export async function syncLeaderboardEntry(
  uid: string,
  state: NexusGameState
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const safeUid = sanitizeDocId(uid);
  const path = `leaderboard/${safeUid}`;
  const ref = doc(db, 'leaderboard', safeUid);

  const totalCampaignMissions = state.campaigns.reduce(
    (acc, c) => acc + c.missions.length,
    0
  );
  const doneCampaignMissions = state.campaigns.reduce(
    (acc, c) => acc + c.missions.filter((m) => m.completed).length,
    0
  );
  const campaignProgress = Math.min(
    100,
    Math.max(0, Math.round((doneCampaignMissions / Math.max(1, totalCampaignMissions)) * 100))
  );
  const quizScore =
    state.player.questionsAnswered > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((state.player.correctAnswers / state.player.questionsAnswered) * 100)
          )
        )
      : 0;

  const entryFields = {
    visibility: 'public' as const,
    callsign: (state.player.callsign || 'VANGUARD').slice(0, 64),
    avatar: safeAvatar(state.player.avatar),
    rankId: (state.player.rankId || 'recruit').slice(0, 32),
    classId: (state.player.classId || 'operative').slice(0, 32),
    level: Math.min(999, Math.max(1, Number(state.player.level) || 1)),
    exp: Math.max(0, Number(state.player.exp) || 0),
    operationsCompleted: Math.max(0, Number(state.player.missionsCompleted) || 0),
    trainingMinutes: Math.max(0, Number(state.player.trainingMinutes) || 0),
    quizScore,
    campaignProgress,
  };

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!exists) {
    try {
      await setDoc(ref, {
        uid: safeUid,
        ...entryFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...entryFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export function subscribeLeaderboard(
  onData: (rows: LeaderboardMember[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'leaderboard';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: LeaderboardMember[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          callsign: String(data.callsign || 'OFFICER'),
          avatar: safeAvatar(data.avatar),
          rankId: data.rankId || 'recruit',
          classId: data.classId || 'operative',
          level: Number(data.level || 1),
          exp: Number(data.exp || 0),
          operationsCompleted: Number(data.operationsCompleted || 0),
          trainingMinutes: Number(data.trainingMinutes || 0),
          quizScore: Number(data.quizScore || 0),
          campaignProgress: Number(data.campaignProgress || 0),
        };
      });
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function syncClassroomToCloud(
  uid: string,
  teacherName: string,
  cls: Classroom
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(cls.id);
  const teacherUid = sanitizeDocId(uid);
  const path = `classrooms/${id}`;
  const ref = doc(db, 'classrooms', id);

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const mutable = stripUndefined({
    teacherName: (teacherName || cls.teacherName || 'Instructor').slice(0, 100),
    classCode: (cls.classCode || 'NEXUS').slice(0, 32),
    className: (cls.className || 'Class').slice(0, 120),
    grade: (cls.grade || 'Grade 10').slice(0, 64),
    educationLevel: cls.educationLevel,
    subject: (cls.subject || 'General').slice(0, 100),
    description: (cls.description || '').slice(0, 600),
    memberUids: [teacherUid],
    studentIds: (cls.studentIds || []).slice(0, 100).map(String),
  });

  if (!exists) {
    try {
      await setDoc(ref, {
        id,
        teacherUid,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deleteClassroomFromCloud(classId: string): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(classId);
  const path = `classrooms/${id}`;
  const ref = doc(db, 'classrooms', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncPeriodicAssessmentToCloud(
  uid: string,
  teacherName: string,
  teacherAvatar: string,
  pa: PeriodicAssessment
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(pa.id);
  const teacherUid = sanitizeDocId(uid);
  const path = `periodicAssessments/${id}`;
  const ref = doc(db, 'periodicAssessments', id);

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const mutable = stripUndefined({
    assessmentId: (pa.assessmentId || id).slice(0, 64),
    teacherName: (teacherName || pa.teacherName || 'Instructor').slice(0, 100),
    teacherAvatar: safeAvatar(teacherAvatar || pa.teacherAvatar),
    name: (pa.name || 'Periodic Assessment').slice(0, 160),
    subject: (pa.subject || 'General').slice(0, 100),
    moduleId: (pa.moduleId || 'mod_math').slice(0, 64),
    educationLevel: pa.educationLevel,
    grade: (pa.grade || 'Grade 10').slice(0, 64),
    classId: (pa.classId || 'cls_default').slice(0, 128),
    className: (pa.className || 'Class').slice(0, 120),
    examType: pa.examType,
    date: (pa.date || '').slice(0, 20),
    startTime: (pa.startTime || '').slice(0, 10),
    endDate: (pa.endDate || '').slice(0, 20),
    endTime: (pa.endTime || '').slice(0, 10),
    durationMinutes: Math.min(360, Math.max(1, Number(pa.durationMinutes) || 30)),
    difficulty: pa.difficulty,
    passingScore: Math.min(100, Math.max(0, Number(pa.passingScore) || 70)),
    attemptLimit: Math.min(20, Math.max(1, Number(pa.attemptLimit) || 1)),
    allowEarlyOrLate: Boolean(pa.allowEarlyOrLate),
    published: Boolean(pa.published),
    instructions: (pa.instructions || '').slice(0, 2000),
    questions: (pa.questions || []).slice(0, 60),
  });

  if (!exists) {
    try {
      await setDoc(ref, {
        id,
        teacherUid,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deletePeriodicAssessmentFromCloud(assessmentId: string): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(assessmentId);
  const path = `periodicAssessments/${id}`;
  const ref = doc(db, 'periodicAssessments', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribePublishedAssessments(
  onData: (items: Array<PeriodicAssessment & { teacherUid?: string }>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'periodicAssessments';
  const q = query(
    collection(db, path),
    where('published', '==', true),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...(data as PeriodicAssessment),
          id: d.id,
          teacherUid: String(data.teacherUid || ''),
          teacherId: String(data.teacherUid || data.teacherId || 'teacher_cloud'),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeStudentSubmissions(
  uid: string,
  onData: (items: ExamSubmission[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'examSubmissions';
  const q = query(
    collection(db, path),
    where('studentUid', '==', sanitizeDocId(uid)),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as ExamSubmission),
        id: d.id,
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeTeacherSubmissions(
  uid: string,
  onData: (items: ExamSubmission[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'examSubmissions';
  const q = query(
    collection(db, path),
    where('teacherUid', '==', sanitizeDocId(uid)),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        ...(d.data() as ExamSubmission),
        id: d.id,
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function syncQuestionBankToCloud(
  uid: string,
  item: QuestionBankItem
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(item.id);
  const teacherUid = sanitizeDocId(uid);
  const path = `questionBank/${id}`;
  const ref = doc(db, 'questionBank', id);

  let exists = false;
  try {
    const snap = await getDoc(ref);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const mutable = stripUndefined({
    educationLevel: item.educationLevel,
    grade: (item.grade || 'Grade 10').slice(0, 64),
    subject: (item.subject || 'General').slice(0, 100),
    topic: (item.topic || 'Core').slice(0, 120),
    difficulty: item.difficulty,
    question: item.question,
    createdBy: (item.createdBy || 'Instructor').slice(0, 100),
  });

  if (!exists) {
    try {
      await setDoc(ref, {
        id,
        teacherUid,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deleteQuestionBankFromCloud(questionId: string): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(questionId);
  const path = `questionBank/${id}`;
  const ref = doc(db, 'questionBank', id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncExamSubmissionToCloud(
  studentUid: string,
  sub: ExamSubmission,
  finalizeGradable?: ExamSubmission
): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const assessmentId = sanitizeDocId(sub.assessmentId);
  const assessmentPath = `periodicAssessments/${assessmentId}`;

  let teacherUid = sanitizeDocId(studentUid);
  try {
    const paSnap = await getDoc(doc(db, 'periodicAssessments', assessmentId));
    if (!paSnap.exists() || paSnap.data()?.published !== true) {
      return;
    }
    teacherUid = sanitizeDocId(String(paSnap.data()?.teacherUid || studentUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, assessmentPath);
  }

  const id = sanitizeDocId(sub.id);
  const path = `examSubmissions/${id}`;
  const ref = doc(db, 'examSubmissions', id);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) return;

    await setDoc(
      ref,
      stripUndefined({
        id,
        assessmentId,
        assessmentName: (sub.assessmentName || 'Periodic Exam').slice(0, 160),
        classId: (sub.classId || 'cls_default').slice(0, 128),
        subject: (sub.subject || 'General').slice(0, 100),
        studentUid: sanitizeDocId(studentUid),
        teacherUid,
        studentId: (sub.studentId || 'stu_player').slice(0, 64),
        studentName: (sub.studentName || 'Cadet').slice(0, 120),
        studentAvatar: safeAvatar(sub.studentAvatar),
        submittedAt: (sub.submittedAt || new Date().toISOString()).slice(0, 64),
        durationSeconds: Math.max(0, Number(sub.durationSeconds) || 0),
        answers: sub.answers || {},
        evaluations: (sub.evaluations || []).slice(0, 60),
        manualScores: sub.manualScores || {},
        questionFeedback: sub.questionFeedback || {},
        overallFeedback: (sub.overallFeedback || '').slice(0, 2000),
        totalScorePercent: Math.min(100, Math.max(0, Number(sub.totalScorePercent) || 0)),
        passed: Boolean(sub.passed),
        status: 'SUBMITTED' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    if (finalizeGradable && teacherUid === sanitizeDocId(studentUid)) {
      await gradeExamSubmissionInCloud(finalizeGradable);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function gradeExamSubmissionInCloud(sub: ExamSubmission): Promise<void> {
  if (!canPerformVerifiedWrite()) return;
  const id = sanitizeDocId(sub.id);
  const path = `examSubmissions/${id}`;
  const ref = doc(db, 'examSubmissions', id);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    if (snap.data()?.status === 'GRADED') return;

    await updateDoc(
      ref,
      stripUndefined({
        evaluations: (sub.evaluations || []).slice(0, 60),
        manualScores: sub.manualScores || {},
        questionFeedback: sub.questionFeedback || {},
        overallFeedback: (sub.overallFeedback || '').slice(0, 2000),
        totalScorePercent: Math.min(100, Math.max(0, Number(sub.totalScorePercent) || 0)),
        passed: Boolean(sub.passed),
        status: sub.status,
        ...(sub.gradedAt ? { gradedAt: sub.gradedAt.slice(0, 64) } : {}),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
