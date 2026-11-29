import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  GraduationCap,
  Layers,
  ListTodo,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCw,
  Search,
  Shield,
  Sliders,
  Target,
  Terminal,
  Timer,
  Upload,
} from 'lucide-react';
import { ExamTerminalModal } from '../components/ExamTerminalModal';
import {
  DeploymentSpec,
  TrainingDeploymentModal,
} from '../components/TrainingDeploymentModal';
import { useGame } from '../context/GameContext';
import {
  BASE_SUBJECTS,
  DIFFICULTY_TIERS_META,
  EDUCATION_LEVEL_META,
  GRADES_BY_LEVEL,
  TRAINING_TYPES_META,
} from '../data/academyData';
import {
  EducationLevel,
  ExamConfigOptions,
  ExamDifficultyTier,
  ExamQuestion,
  ExamQuestionType,
  TrainingAttemptRecord,
  TrainingDifficulty,
  TrainingProgram,
  TrainingProgramStatus,
  TrainingType,
} from '../types/game';
import { moduleExpRequiredForLevel } from '../utils/exp';
import { PeriodicAssessmentPage } from './PeriodicAssessmentPage';

type TrainingTab =
  | 'overview'
  | 'course_selection'
  | 'exam_center'
  | 'periodic'
  | 'records'
  | 'performance';

type ModuleSubTab = 'lessons' | 'assignments' | 'flashcards' | 'import';

const DIFFICULTIES: TrainingDifficulty[] = [
  'BASIC',
  'INTERMEDIATE',
  'ADVANCED',
  'EXPERT',
  'ELITE',
];

const DIFFICULTY_STYLES: Record<TrainingDifficulty, string> = {
  BASIC: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
  INTERMEDIATE: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
  ADVANCED: 'text-blue-400 border-blue-500/40 bg-blue-500/10',
  EXPERT: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
  ELITE: 'text-rose-400 border-rose-500/40 bg-rose-500/10',
};

const STATUS_STYLES: Record<TrainingProgramStatus, string> = {
  AVAILABLE: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
  LOCKED: 'text-slate-400 border-slate-600/40 bg-slate-500/10',
  'IN PROGRESS': 'text-amber-300 border-amber-400/50 bg-amber-500/15',
  COMPLETED: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15',
  FAILED: 'text-rose-300 border-rose-400/50 bg-rose-500/15',
};

function formatTimer(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TrainingPage: React.FC = () => {
  const {
    state,
    currentRank,
    startTrainingProgram,
    launchExamSession,
    abandonTrainingExam,
    createCustomTrainingProgram,
    updateStudentEducation,
    addCustomSubject,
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
    pushToast,
  } = useGame();

  const [tab, setTab] = useState<TrainingTab>('overview');

  // ---- COURSE SELECTION (7-STEP WIZARD) STATE ----
  const [stepEduLevel, setStepEduLevel] = useState<EducationLevel>(
    state.player.educationLevel || 'UPPER_SECONDARY'
  );
  const [stepGrade, setStepGrade] = useState<string>(state.player.grade || 'Grade 10');
  const [customEduLabel, setCustomEduLabel] = useState<string>(
    state.player.customEducationLabel || 'Academy Custom Track'
  );
  const [customClassLabel, setCustomClassLabel] = useState<string>(
    state.player.customClassName || 'NX-CUSTOM-01'
  );
  const [stepSubjectId, setStepSubjectId] = useState<string>(
    state.player.currentSubjectId || 'subj_math'
  );
  const [stepTrainingType, setStepTrainingType] = useState<TrainingType>('PERIODIC_EXAM');
  const [stepDifficulty, setStepDifficulty] = useState<ExamDifficultyTier>('NORMAL');
  const [stepConfig, setStepConfig] = useState<ExamConfigOptions>({
    timeLimitMinutes: 10,
    questionCount: 4,
    passingScore: 70,
    randomOrder: true,
    allowPrevious: true,
    allowFlag: true,
    autoSubmit: true,
    showResultsAfterSubmission: true,
    lockedByTeacher: false,
  });

  // Add Custom Subject inline form
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjName, setNewSubjName] = useState('');
  const [newSubjCode, setNewSubjCode] = useState('');

  // ---- EXAM CENTER (16 PROGRAMS) FILTERS ----
  const [search, setSearch] = useState('');
  const [diffFilter, setDiffFilter] = useState<'ALL' | TrainingDifficulty>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TrainingProgramStatus>('ALL');

  // ---- DEPLOYMENT POPUP & TERMINAL ----
  const [deployTargetProgram, setDeployTargetProgram] = useState<TrainingProgram | null>(null);
  const [deployCourseSpec, setDeployCourseSpec] = useState<DeploymentSpec | null>(null);
  const [courseQuestionPool, setCourseQuestionPool] = useState<ExamQuestion[]>([]);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(() =>
    Boolean(state.activeTrainingExam)
  );
  const [debriefRecord, setDebriefRecord] = useState<TrainingAttemptRecord | null>(null);

  // ---- CUSTOM TRAINING PROGRAM BUILDER ----
  const [showCustomBuilder, setShowCustomBuilder] = useState(false);
  const [cpName, setCpName] = useState('');
  const [cpSubject, setCpSubject] = useState('Custom Operations');
  const [cpModuleId, setCpModuleId] = useState(state.modules[0]?.id || 'mod_cs');
  const [cpDifficulty, setCpDifficulty] = useState<TrainingDifficulty>('INTERMEDIATE');
  const [cpDuration, setCpDuration] = useState(10);
  const [cpPassing, setCpPassing] = useState(75);
  const [cpDesc, setCpDesc] = useState('');
  const [cpQuestions, setCpQuestions] = useState<ExamQuestion[]>([
    {
      id: 'draft_1',
      type: 'short_answer',
      points: 50,
      prompt: 'Xác định nguyên lý cốt lõi của hệ thống phân tích dữ liệu thời gian thực.',
      correctAnswer: 'Độ trễ thấp',
      acceptedAnswers: ['do tre thap', 'low latency', 'thoi gian thuc'],
      explanation: 'Hệ thống thời gian thực ưu tiên độ trễ thấp và tính toàn vẹn dữ liệu.',
    },
  ]);
  const [newQType, setNewQType] = useState<ExamQuestionType>('short_answer');
  const [newQPrompt, setNewQPrompt] = useState('');
  const [newQAnswer, setNewQAnswer] = useState('');

  // ---- SELF-DIRECTED TIMER & TRAINING MODULES ----
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!state.activeTrainingExam) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [state.activeTrainingExam]);

  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    state.modules[0]?.id || 'mod_math'
  );
  const [modSubTab, setModSubTab] = useState<ModuleSubTab>('lessons');
  const [showAddMod, setShowAddMod] = useState(false);
  const [modName, setModName] = useState('');
  const [modCode, setModCode] = useState('');
  const [modCategory, setModCategory] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [lesTitle, setLesTitle] = useState('');
  const [lesContent, setLesContent] = useState('');
  const [lesMins, setLesMins] = useState(15);
  const [asgTitle, setAsgTitle] = useState('');
  const [fcIdx, setFcIdx] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcFront, setFcFront] = useState('');
  const [fcBack, setFcBack] = useState('');
  const [importText, setImportText] = useState('');

  // Combined Subject List filtered by Education Level
  const allSubjects = useMemo(
    () => [...BASE_SUBJECTS, ...state.customSubjects],
    [state.customSubjects]
  );

  const availableSubjects = useMemo(
    () => allSubjects.filter((s) => s.educationLevels.includes(stepEduLevel)),
    [allSubjects, stepEduLevel]
  );

  const selectedSubject =
    availableSubjects.find((s) => s.id === stepSubjectId) ||
    availableSubjects[0] ||
    allSubjects[0];

  const selectedTrainingTypeMeta =
    TRAINING_TYPES_META.find((t) => t.id === stepTrainingType) || TRAINING_TYPES_META[0];
  const selectedDiffMeta =
    DIFFICULTY_TIERS_META.find((d) => d.id === stepDifficulty) || DIFFICULTY_TIERS_META[1];

  // Auto-sync defaults when Training Type or Difficulty changes
  const applyTypeAndDiffDefaults = (tType: TrainingType, diff: ExamDifficultyTier) => {
    const tMeta = TRAINING_TYPES_META.find((t) => t.id === tType) || TRAINING_TYPES_META[0];
    const dMeta = DIFFICULTY_TIERS_META.find((d) => d.id === diff) || DIFFICULTY_TIERS_META[1];
    setStepConfig((prev) => ({
      ...prev,
      timeLimitMinutes: tMeta.isUntimedDefault ? 0 : tMeta.defaultDuration,
      questionCount: tMeta.defaultQuestions,
      passingScore: Math.max(50, Math.min(95, tMeta.defaultPassingScore + dMeta.passingOffset)),
    }));
  };

  // Assemble authentic question pool for chosen Course Selection parameters
  const assembledCourseQuestions = useMemo(() => {
    const subjName = selectedSubject?.name || 'Mathematics';
    const modId = selectedSubject?.moduleId;

    // 1. Matching items from Teacher/Academy Question Bank
    const bankExact = state.questionBank
      .filter(
        (b) =>
          b.subject.toLowerCase() === subjName.toLowerCase() &&
          (b.educationLevel === stepEduLevel || stepEduLevel === 'CUSTOM')
      )
      .map((b) => b.question);

    const bankSubject = state.questionBank
      .filter((b) => b.subject.toLowerCase() === subjName.toLowerCase())
      .map((b) => b.question);

    // 2. Matching items from Training Programs
    const progQuestions = state.trainingPrograms
      .filter(
        (p) =>
          p.subject.toLowerCase().includes(subjName.toLowerCase()) ||
          p.name.toLowerCase().includes(subjName.toLowerCase()) ||
          p.moduleId === modId
      )
      .flatMap((p) => p.questions);

    // 3. Fallback general pool if needed
    const fallbackPool = state.trainingPrograms.flatMap((p) => p.questions);

    const seen = new Set<string>();
    const combined: ExamQuestion[] = [];
    [...bankExact, ...bankSubject, ...progQuestions, ...fallbackPool].forEach((q) => {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        combined.push(q);
      }
    });
    return combined;
  }, [selectedSubject, state.questionBank, state.trainingPrograms, stepEduLevel]);

  const handleStepEduChange = (lv: EducationLevel) => {
    setStepEduLevel(lv);
    const nextGrade = lv === 'CUSTOM' ? customClassLabel : GRADES_BY_LEVEL[lv][0];
    setStepGrade(nextGrade);
    const validSubjs = allSubjects.filter((s) => s.educationLevels.includes(lv));
    const nextSubj = validSubjs.find((s) => s.id === stepSubjectId) || validSubjs[0];
    if (nextSubj) setStepSubjectId(nextSubj.id);
    updateStudentEducation({
      educationLevel: lv,
      grade: nextGrade,
      currentSubjectId: nextSubj?.id,
      customClassName: customClassLabel,
      customEducationLabel: customEduLabel,
    });
  };

  const handleOpenCourseDeployment = () => {
    const eduLabel =
      stepEduLevel === 'CUSTOM'
        ? customEduLabel
        : EDUCATION_LEVEL_META.find((e) => e.id === stepEduLevel)?.label || stepEduLevel;
    const gradeLabel = stepEduLevel === 'CUSTOM' ? customClassLabel : stepGrade;
    const count = Math.min(assembledCourseQuestions.length, Math.max(1, stepConfig.questionCount));

    const rewardExp = Math.round(
      count * 18 * selectedDiffMeta.rewardMultiplier * selectedTrainingTypeMeta.rewardFactor
    );
    const rewardCredits = Math.round(count * 22 * selectedDiffMeta.rewardMultiplier);
    const rewardRp = Math.round(count * 5 * selectedDiffMeta.rewardMultiplier);

    updateStudentEducation({
      educationLevel: stepEduLevel,
      grade: gradeLabel,
      customClassName: customClassLabel,
      customEducationLabel: customEduLabel,
      currentSubjectId: selectedSubject.id,
    });

    setCourseQuestionPool(assembledCourseQuestions);
    setDeployTargetProgram(null);
    setDeployCourseSpec({
      id: `course_${selectedSubject.id}_${stepTrainingType}`,
      code: `CRS-${selectedSubject.code}-${stepDifficulty.slice(0, 3)}`,
      title: `${selectedSubject.name} — ${selectedTrainingTypeMeta.label}`,
      subject: selectedSubject.name,
      classification: `${eduLabel} · ${gradeLabel}`,
      difficulty: stepDifficulty,
      description: `Chương trình huấn luyện theo cấp học ${eduLabel} (${gradeLabel}), môn ${selectedSubject.name}, hình thức ${selectedTrainingTypeMeta.label}.`,
      educationLevel: stepEduLevel,
      grade: gradeLabel,
      examType: selectedTrainingTypeMeta.label,
      totalAvailableQuestions: assembledCourseQuestions.length,
      rewardExp,
      rewardCredits,
      rewardRp,
      instructions: [
        `Độ phức tạp câu hỏi: ${selectedDiffMeta.questionComplexity}.`,
        stepConfig.timeLimitMinutes === 0
          ? 'Chế độ Practice không giới hạn thời gian — tập trung hiểu bản chất từng câu.'
          : `Hoàn thành ${count} câu hỏi trong ${stepConfig.timeLimitMinutes} phút.`,
        'Hệ thống lưu nháp liên tục và chấm điểm tự động ngay sau khi nộp.',
      ],
      rules: [
        `Điểm đạt chuẩn: ≥ ${stepConfig.passingScore}%.`,
        stepConfig.allowPrevious
          ? 'Cho phép quay lại chỉnh sửa các câu trước đó.'
          : 'Không cho phép quay lại câu trước khi đã chuyển tiếp.',
        stepConfig.autoSubmit
          ? 'Tự động nộp bài khi đồng hồ về 00:00.'
          : 'Chế độ gia hạn thủ công khi hết giờ.',
      ],
      defaultConfig: {
        ...stepConfig,
        questionCount: count,
        lockedByTeacher: false,
      },
    });
  };

  // ---- EXAM CENTER PROGRAMS STATUS ----
  const programEntries = useMemo(() => {
    return state.trainingPrograms.map((prog) => {
      const isLocked =
        state.player.level < prog.requiredLevel ||
        currentRank.order < prog.requiredRankOrder;
      const isInProgress = state.activeTrainingExam?.programId === prog.id;
      const attempts = state.trainingRecords.filter((r) => r.programId === prog.id);
      const bestAttempt = attempts.reduce<TrainingAttemptRecord | null>(
        (best, cur) => (!best || cur.scorePercent > best.scorePercent ? cur : best),
        null
      );
      const hasPassed = attempts.some((a) => a.passed);

      let status: TrainingProgramStatus = 'AVAILABLE';
      if (isLocked) status = 'LOCKED';
      else if (isInProgress) status = 'IN PROGRESS';
      else if (hasPassed) status = 'COMPLETED';
      else if (attempts.length > 0) status = 'FAILED';

      return { program: prog, status, attempts, bestAttempt };
    });
  }, [
    currentRank.order,
    state.activeTrainingExam?.programId,
    state.player.level,
    state.trainingPrograms,
    state.trainingRecords,
  ]);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programEntries.filter(({ program, status }) => {
      if (diffFilter !== 'ALL' && program.difficulty !== diffFilter) return false;
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        program.name.toLowerCase().includes(q) ||
        program.trainingId.toLowerCase().includes(q) ||
        program.subject.toLowerCase().includes(q)
      );
    });
  }, [diffFilter, programEntries, search, statusFilter]);

  // ---- PERFORMANCE ANALYTICS ----
  const analytics = useMemo(() => {
    const recs = state.trainingRecords;
    const total = recs.length;
    const passed = recs.filter((r) => r.passed).length;
    const avgScore =
      total > 0 ? Math.round(recs.reduce((a, r) => a + r.scorePercent, 0) / total) : 0;
    const bestScore = total > 0 ? Math.max(...recs.map((r) => r.scorePercent)) : 0;

    const typeMap: Record<
      ExamQuestionType,
      { label: string; earned: number; max: number; count: number }
    > = {
      mcq: { label: 'MULTIPLE CHOICE', earned: 0, max: 0, count: 0 },
      short_answer: { label: 'SHORT ANSWER', earned: 0, max: 0, count: 0 },
      fill_blank: { label: 'FILL IN THE BLANK', earned: 0, max: 0, count: 0 },
      numerical: { label: 'NUMERICAL', earned: 0, max: 0, count: 0 },
      true_false: { label: 'TRUE / FALSE', earned: 0, max: 0, count: 0 },
      matching: { label: 'MATCHING', earned: 0, max: 0, count: 0 },
      analysis: { label: 'ANALYSIS', earned: 0, max: 0, count: 0 },
      essay: { label: 'ESSAY', earned: 0, max: 0, count: 0 },
      case_study: { label: 'CASE STUDY', earned: 0, max: 0, count: 0 },
    };

    recs.forEach((r) => {
      r.evaluations.forEach((ev) => {
        const entry = typeMap[ev.type];
        if (entry) {
          entry.earned += ev.earnedPoints;
          entry.max += ev.maxPoints;
          entry.count += 1;
        }
      });
    });

    return {
      total,
      passed,
      avgScore,
      bestScore,
      passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
      typeStats: Object.entries(typeMap).map(([key, v]) => ({
        key,
        ...v,
        pct: v.max > 0 ? Math.round((v.earned / v.max) * 100) : 0,
      })),
    };
  }, [state.trainingRecords]);

  // Modules selection
  const selectedModule =
    state.modules.find((m) => m.id === selectedModuleId) || state.modules[0];
  const moduleLessons = state.lessons.filter((l) => l.moduleId === selectedModule?.id);
  const activeLesson =
    moduleLessons.find((l) => l.id === activeLessonId) || moduleLessons[0] || null;
  const moduleAssignments = state.assignments.filter(
    (a) => a.moduleId === selectedModule?.id
  );
  const moduleFlashcards = state.flashcards.filter(
    (f) => f.moduleId === selectedModule?.id
  );
  const currentCard = moduleFlashcards[fcIdx % Math.max(1, moduleFlashcards.length)];

  const handleConfirmDeployment = (cfg: ExamConfigOptions) => {
    if (deployTargetProgram) {
      const ok = startTrainingProgram(deployTargetProgram.id, cfg);
      if (ok) {
        setDeployTargetProgram(null);
        setTerminalOpen(true);
      }
      return;
    }
    if (deployCourseSpec) {
      const ok = launchExamSession({
        programId: deployCourseSpec.id,
        titleOverride: deployCourseSpec.title,
        trainingIdOverride: deployCourseSpec.code,
        subjectOverride: deployCourseSpec.subject,
        educationLevel: deployCourseSpec.educationLevel,
        grade: deployCourseSpec.grade,
        trainingType: stepTrainingType,
        difficultyOverride: stepDifficulty,
        examConfig: cfg,
        questions: courseQuestionPool,
      });
      if (ok) {
        setDeployCourseSpec(null);
        setTerminalOpen(true);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* TERMINAL HEADER */}
      <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            <span>NEXUS ACADEMY // ADVANCED TRAINING TERMINAL</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            MILITARY TRAINING CENTER
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Lựa chọn cấp học, lớp, môn học, độ khó & kiểm tra chuyên sâu theo chuẩn học viện NEXUS 2189.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs shrink-0">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">LEVEL / GRADE</div>
            <div className="text-xs font-bold text-cyan-300 mt-1 truncate">
              {state.player.grade}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">ATTEMPTS</div>
            <div className="text-base font-bold text-white tabular-nums mt-0.5">
              {analytics.total}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">AVG SCORE</div>
            <div className="text-base font-bold text-amber-400 tabular-nums mt-0.5">
              {analytics.avgScore}%
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">TRAINING TIME</div>
            <div className="text-base font-bold text-emerald-400 tabular-nums mt-0.5">
              {state.player.trainingMinutes}m
            </div>
          </div>
        </div>
      </div>

      {/* Active Session Banner */}
      {state.activeTrainingExam && (
        <div className="rounded-xl bg-amber-500/15 border border-amber-400/50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-300 animate-pulse shrink-0" />
            <div>
              <div className="text-xs font-mono font-bold text-amber-300">
                ACTIVE ASSESSMENT IN PROGRESS //{' '}
                {state.activeTrainingExam.titleOverride || state.activeTrainingExam.programId}
              </div>
              <div className="text-xs text-slate-200">
                {state.activeTrainingExam.endsAt === 0
                  ? 'Chế độ Practice không giới hạn thời gian'
                  : `Còn lại: ${formatTimer(
                      Math.max(0, Math.floor((state.activeTrainingExam.endsAt - nowMs) / 1000))
                    )}`}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTerminalOpen(true)}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase"
            >
              TIẾP TỤC LÀM BÀI
            </button>
            <button
              onClick={abandonTrainingExam}
              className="px-3 py-2 rounded-lg border border-rose-400/40 text-rose-300 text-xs font-mono"
            >
              HỦY
            </button>
          </div>
        </div>
      )}

      {/* 6 MAIN TABS */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview' as const, label: 'TRAINING OVERVIEW', icon: BookOpen },
          { id: 'course_selection' as const, label: 'COURSE SELECTION', icon: GraduationCap },
          { id: 'exam_center' as const, label: 'EXAM CENTER', icon: Target },
          { id: 'periodic' as const, label: 'PERIODIC ASSESSMENT', icon: Calendar },
          { id: 'records' as const, label: 'TRAINING RECORDS', icon: FileCheck2 },
          { id: 'performance' as const, label: 'PERFORMANCE', icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-display font-bold tracking-wider flex items-center gap-1.5 border transition-all ${
                tab === t.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.2)]'
                  : 'bg-[#0B1221] text-slate-300 border-white/10 hover:border-cyan-500/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
          TAB 1: TRAINING OVERVIEW (Summary + Focus Timer + Study Modules)
         ===================================================================== */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Profile & Course Launch Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono text-cyan-400 font-bold">
                  CURRENT TRAINING PROFILE
                </div>
                <button
                  onClick={() => setTab('course_selection')}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase flex items-center gap-1"
                >
                  <span>CHỌN LỚP & MÔN HỌC (7 STEPS)</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="rounded-xl bg-[#060A12] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">EDUCATION LEVEL</div>
                  <div className="text-cyan-300 font-bold mt-1 truncate">
                    {EDUCATION_LEVEL_META.find((e) => e.id === state.player.educationLevel)
                      ?.shortLabel || state.player.educationLevel}
                  </div>
                </div>
                <div className="rounded-xl bg-[#060A12] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">CLASS / GRADE</div>
                  <div className="text-white font-bold mt-1 truncate">{state.player.grade}</div>
                </div>
                <div className="rounded-xl bg-[#060A12] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">CURRENT SUBJECT</div>
                  <div className="text-amber-300 font-bold mt-1 truncate">
                    {allSubjects.find((s) => s.id === state.player.currentSubjectId)?.name ||
                      'Mathematics'}
                  </div>
                </div>
                <div className="rounded-xl bg-[#060A12] border border-white/10 p-3">
                  <div className="text-[10px] text-slate-400">PASS RATE</div>
                  <div className="text-emerald-400 font-bold mt-1 tabular-nums">
                    {analytics.passRate}%
                  </div>
                </div>
              </div>
            </div>

            {/* Focus Timer */}
            <div className="lg:col-span-5 rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                <span className="flex items-center gap-1.5 font-bold">
                  <Timer className="w-4 h-4" /> SELF-STUDY FOCUS TIMER
                </span>
                <span className="text-slate-400 truncate">{selectedModule?.name}</span>
              </div>
              <div className="flex items-center justify-between gap-3 bg-[#060A12] border border-white/10 rounded-xl px-4 py-3">
                <div className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
                  {formatTimer(seconds)}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setTimerRunning((r) => !r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
                      timerRunning
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        : 'bg-cyan-500 text-slate-950'
                    }`}
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? 'Pause' : 'Start'}</span>
                  </button>
                  {seconds > 0 && (
                    <button
                      onClick={() => {
                        setTimerRunning(false);
                        logTrainingSession(Math.max(1, Math.round(seconds / 60)), selectedModule?.id);
                        setSeconds(0);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
                    >
                      Log
                    </button>
                  )}
                  <button
                    onClick={() => logTrainingSession(15, selectedModule?.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-cyan-500/35 text-cyan-300 text-xs font-mono"
                  >
                    +15m
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Training Modules Study Console */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-400 font-bold">
                TRAINING MODULES & STUDY TERMINAL ({state.modules.length} MODULES)
              </span>
              <button
                onClick={() => setShowAddMod((v) => !v)}
                className="text-xs font-mono font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Tạo Module mới
              </button>
            </div>

            {showAddMod && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!modName.trim()) return;
                  addModule({
                    name: modName.trim(),
                    code: modCode.trim() || 'CST-300',
                    category: modCategory.trim() || 'Custom',
                    description: 'Module đào tạo tùy chỉnh.',
                  });
                  setModName('');
                  setModCode('');
                  setModCategory('');
                  setShowAddMod(false);
                }}
                className="p-4 rounded-xl bg-[#0B1221] border border-cyan-500/35 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  value={modName}
                  onChange={(e) => setModName(e.target.value)}
                  placeholder="Tên Module..."
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                />
                <input
                  type="text"
                  value={modCode}
                  onChange={(e) => setModCode(e.target.value)}
                  placeholder="Mã (VD: ROB-301)"
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs font-mono text-white"
                />
                <input
                  type="text"
                  value={modCategory}
                  onChange={(e) => setModCategory(e.target.value)}
                  placeholder="Phân loại..."
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                />
                <button
                  type="submit"
                  className="py-2 px-4 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Thêm Module
                </button>
              </form>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {state.modules.map((mod) => {
                const isSelected = mod.id === selectedModule?.id;
                const reqMExp = moduleExpRequiredForLevel(mod.level);
                return (
                  <button
                    key={mod.id}
                    onClick={() => {
                      setSelectedModuleId(mod.id);
                      setFcIdx(0);
                      setFcFlipped(false);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400/60'
                        : 'bg-[#0B1221] border-white/10 hover:border-cyan-500/35'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400">
                      <span>{mod.code}</span>
                      <span>Lv.{mod.level}</span>
                    </div>
                    <div className="text-xs font-bold text-white mt-1 truncate">{mod.name}</div>
                    <div className="mt-2 h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-400"
                        style={{
                          width: `${Math.min(100, Math.round((mod.exp / reqMExp) * 100))}%`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedModule && (
              <div className="p-5 sm:p-6 rounded-2xl bg-[#0B1221] border border-cyan-500/25 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
                  <div>
                    <div className="text-xs font-mono text-cyan-400">
                      {selectedModule.code} · {selectedModule.category} · Lv.{selectedModule.level} · {selectedModule.mastery}% Mastery
                    </div>
                    <h2 className="font-display text-xl font-bold text-white mt-0.5">
                      {selectedModule.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {[
                      { id: 'lessons' as const, label: 'Lessons', icon: BookOpen },
                      { id: 'assignments' as const, label: 'Assignments', icon: ListTodo },
                      { id: 'flashcards' as const, label: 'Flashcards', icon: Layers },
                      { id: 'import' as const, label: 'Import', icon: Upload },
                    ].map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setModSubTab(t.id)}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                            modSubTab === t.id
                              ? 'bg-cyan-500 text-slate-950 font-bold'
                              : 'bg-white/5 text-slate-300'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {modSubTab === 'lessons' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-2.5">
                      <button
                        onClick={() => setShowAddLesson((v) => !v)}
                        className="w-full py-2 px-3 rounded-lg border border-dashed border-cyan-500/40 text-cyan-400 text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tạo Lesson mới
                      </button>
                      {moduleLessons.map((les) => (
                        <button
                          key={les.id}
                          onClick={() => setActiveLessonId(les.id)}
                          className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                            activeLesson?.id === les.id
                              ? 'bg-cyan-500/15 border-cyan-400/50 text-white'
                              : 'bg-[#060A12] border-white/10 text-slate-300'
                          }`}
                        >
                          <span className="truncate font-medium">{les.title}</span>
                          {les.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <span className="font-mono text-slate-400 shrink-0">
                              {les.durationMinutes}m
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="lg:col-span-2 space-y-4">
                      {showAddLesson && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!lesTitle.trim()) return;
                            addLesson({
                              moduleId: selectedModule.id,
                              title: lesTitle.trim(),
                              content:
                                lesContent.trim() || 'Tài liệu nghiên cứu Học viện NEXUS.',
                              durationMinutes: Math.max(5, lesMins),
                            });
                            setLesTitle('');
                            setLesContent('');
                            setShowAddLesson(false);
                          }}
                          className="p-4 rounded-xl bg-[#060A12] border border-cyan-500/35 space-y-3"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              required
                              value={lesTitle}
                              onChange={(e) => setLesTitle(e.target.value)}
                              placeholder="Tiêu đề bài học..."
                              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs text-white"
                            />
                            <input
                              type="number"
                              min={5}
                              max={120}
                              value={lesMins}
                              onChange={(e) => setLesMins(Number(e.target.value))}
                              className="px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs font-mono text-white"
                            />
                          </div>
                          <textarea
                            rows={3}
                            value={lesContent}
                            onChange={(e) => setLesContent(e.target.value)}
                            placeholder="Nội dung bài học..."
                            className="w-full px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs text-white"
                          />
                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                          >
                            Lưu Lesson
                          </button>
                        </form>
                      )}
                      {activeLesson && (
                        <div className="p-5 rounded-xl bg-[#060A12] border border-white/10 space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="text-xs font-mono text-cyan-400">
                                {activeLesson.durationMinutes} PHÚT · +45 EXP · +12 RP
                              </div>
                              <h3 className="text-lg font-bold text-white mt-0.5">
                                {activeLesson.title}
                              </h3>
                            </div>
                            {activeLesson.completed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 font-bold">
                                <CheckCircle2 className="w-4 h-4" /> COMPLETED
                              </span>
                            ) : (
                              <button
                                onClick={() => completeLesson(activeLesson.id)}
                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" /> Mark Completed
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                            {activeLesson.content}
                          </p>
                          <div className="pt-3 border-t border-white/10">
                            <label className="block text-xs font-mono text-slate-400 mb-1.5">
                              OFFICER TRAINING NOTES
                            </label>
                            <textarea
                              rows={3}
                              value={activeLesson.notes}
                              onChange={(e) =>
                                updateLessonNotes(activeLesson.id, e.target.value)
                              }
                              placeholder="Ghi chú phân tích bài học..."
                              className="w-full px-3 py-2 rounded-lg bg-[#0B1221] border border-white/10 text-sm text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {modSubTab === 'assignments' && (
                  <div className="space-y-4">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!asgTitle.trim()) return;
                        addAssignment(selectedModule.id, asgTitle.trim());
                        setAsgTitle('');
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={asgTitle}
                        onChange={(e) => setAsgTitle(e.target.value)}
                        placeholder="Thêm bài tập thực hành..."
                        className="flex-1 px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                      >
                        Thêm
                      </button>
                    </form>
                    <div className="space-y-2">
                      {moduleAssignments.map((a) => (
                        <div
                          key={a.id}
                          className="p-3.5 rounded-xl bg-[#060A12] border border-white/10 flex items-center justify-between gap-3 text-xs"
                        >
                          <span className={a.completed ? 'line-through text-slate-500' : 'text-white'}>
                            {a.title}
                          </span>
                          {a.completed ? (
                            <span className="font-mono text-emerald-400 font-bold">DONE</span>
                          ) : (
                            <button
                              onClick={() => completeAssignment(a.id)}
                              className="px-3 py-1 rounded bg-emerald-600 text-white font-bold"
                            >
                              Hoàn thành (+{a.rewardExp} EXP)
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {modSubTab === 'flashcards' && (
                  <div className="space-y-4">
                    {currentCard ? (
                      <div className="max-w-xl mx-auto space-y-3">
                        <button
                          onClick={() => setFcFlipped((f) => !f)}
                          className="w-full min-h-[150px] p-6 rounded-2xl bg-[#060A12] border border-cyan-500/35 text-center flex flex-col items-center justify-center gap-2"
                        >
                          <div className="text-[10px] font-mono text-cyan-400">
                            {fcFlipped ? 'MẶT SAU (ĐÁP ÁN)' : 'MẶT TRƯỚC (CÂU HỎI)'} · CLICK ĐỂ LẬT
                          </div>
                          <div className="text-base font-bold text-white">
                            {fcFlipped ? currentCard.back : currentCard.front}
                          </div>
                        </button>
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => {
                              reviewFlashcard(currentCard.id, false);
                              setFcFlipped(false);
                              setFcIdx((i) => i + 1);
                            }}
                            className="px-4 py-2 rounded-lg border border-amber-500/40 text-amber-300 text-xs font-mono"
                          >
                            Ôn lại
                          </button>
                          <button
                            onClick={() => {
                              reviewFlashcard(currentCard.id, true);
                              setFcFlipped(false);
                              setFcIdx((i) => i + 1);
                            }}
                            className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1"
                          >
                            <RotateCw className="w-3.5 h-3.5" /> Đã thuộc (+10 EXP)
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">Chưa có flashcard nào.</div>
                    )}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!fcFront.trim() || !fcBack.trim()) return;
                        addFlashcard(selectedModule.id, fcFront.trim(), fcBack.trim());
                        setFcFront('');
                        setFcBack('');
                      }}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-white/10"
                    >
                      <input
                        type="text"
                        placeholder="Mặt trước..."
                        value={fcFront}
                        onChange={(e) => setFcFront(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Mặt sau..."
                        value={fcBack}
                        onChange={(e) => setFcBack(e.target.value)}
                        className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                      >
                        Thêm Flashcard
                      </button>
                    </form>
                  </div>
                )}

                {modSubTab === 'import' && (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-400">
                      Mỗi dòng theo định dạng: <code>Tiêu đề bài học | Nội dung chi tiết</code>
                    </div>
                    <textarea
                      rows={4}
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Bài ôn tập 1 | Tóm tắt công thức trọng tâm..."
                      className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                    />
                    <button
                      onClick={() => {
                        const cnt = importModuleContent(selectedModule.id, importText);
                        if (cnt > 0) setImportText('');
                      }}
                      className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs"
                    >
                      Import vào Module
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: COURSE SELECTION (7-STEP WIZARD)
         ===================================================================== */}
      {tab === 'course_selection' && (
        <div className="space-y-6">
          {/* STEP 01 – EDUCATION LEVEL */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3">
            <div className="text-xs font-mono font-bold text-cyan-400">
              STEP 01 – EDUCATION LEVEL (CHỌN CẤP HỌC)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {EDUCATION_LEVEL_META.map((lv) => {
                const selected = stepEduLevel === lv.id;
                return (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => handleStepEduChange(lv.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.18)]'
                        : 'bg-[#060A12] border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="font-display text-xs font-bold text-white">{lv.label}</div>
                    <div className="text-[11px] font-mono text-cyan-300 mt-0.5">{lv.shortLabel}</div>
                    <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">{lv.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 02 – CLASS / GRADE */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3">
            <div className="text-xs font-mono font-bold text-cyan-400">
              STEP 02 – CLASS / GRADE SELECTION (CHỌN LỚP / NĂM HỌC)
            </div>
            {stepEduLevel === 'CUSTOM' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl text-xs">
                <div>
                  <label className="block font-mono text-slate-400 mb-1">EDUCATION LEVEL TÙY CHỈNH</label>
                  <input
                    type="text"
                    value={customEduLabel}
                    onChange={(e) => setCustomEduLabel(e.target.value)}
                    placeholder="VD: Specialized Certification"
                    className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-slate-400 mb-1">TÊN LỚP / GRADE TÙY CHỈNH</label>
                  <input
                    type="text"
                    value={customClassLabel}
                    onChange={(e) => {
                      setCustomClassLabel(e.target.value);
                      setStepGrade(e.target.value);
                    }}
                    placeholder="VD: Class Alpha-X"
                    className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {GRADES_BY_LEVEL[stepEduLevel].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setStepGrade(g);
                      updateStudentEducation({
                        educationLevel: stepEduLevel,
                        grade: g,
                        currentSubjectId: selectedSubject?.id,
                      });
                    }}
                    className={`px-4 py-2.5 rounded-xl border font-mono text-xs font-bold transition-all ${
                      stepGrade === g
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-[#060A12] text-slate-300 border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* STEP 03 – SUBJECT */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono font-bold text-cyan-400">
                STEP 03 – SUBJECT SELECTION ({availableSubjects.length} MÔN PHÙ HỢP CẤP HỌC)
              </div>
              <button
                type="button"
                onClick={() => setShowAddSubject((v) => !v)}
                className="text-xs font-mono text-amber-300 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm môn học tùy chỉnh
              </button>
            </div>

            {showAddSubject && (
              <div className="p-3.5 rounded-xl bg-[#060A12] border border-amber-400/35 flex flex-wrap gap-2.5 items-center text-xs">
                <input
                  type="text"
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  placeholder="Tên môn học mới (VD: Robotics)..."
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={newSubjCode}
                  onChange={(e) => setNewSubjCode(e.target.value)}
                  placeholder="Mã (VD: ROB)"
                  className="w-28 px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSubjName.trim()) return;
                    const created = addCustomSubject({
                      name: newSubjName.trim(),
                      code: newSubjCode.trim() || 'CST',
                      educationLevels: [
                        'PRIMARY',
                        'LOWER_SECONDARY',
                        'UPPER_SECONDARY',
                        'UNIVERSITY',
                        'CUSTOM',
                      ],
                      description: 'Môn học tự tạo bởi học viên.',
                    });
                    setStepSubjectId(created.id);
                    setNewSubjName('');
                    setNewSubjCode('');
                    setShowAddSubject(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold"
                >
                  Thêm Môn
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-2.5">
              {availableSubjects.map((subj) => {
                const selected = selectedSubject?.id === subj.id;
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setStepSubjectId(subj.id)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-[#060A12] border-white/10 text-slate-300 hover:border-cyan-500/35'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-cyan-400">{subj.code}</div>
                    <div className="text-xs font-bold mt-0.5 truncate">{subj.name}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 04 – TRAINING TYPE */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3">
            <div className="text-xs font-mono font-bold text-cyan-400">
              STEP 04 – TRAINING TYPE (CHỌN HÌNH THỨC LUYỆN TẬP / KIỂM TRA)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TRAINING_TYPES_META.map((t) => {
                const selected = stepTrainingType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setStepTrainingType(t.id);
                      applyTypeAndDiffDefaults(t.id, stepDifficulty);
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400'
                        : 'bg-[#060A12] border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="font-display text-xs font-bold text-white">{t.label}</div>
                    <div className="text-[10px] font-mono text-amber-300 mt-0.5">
                      {t.isUntimedDefault ? 'Không giới hạn giờ' : `${t.defaultDuration} phút`} · {t.defaultQuestions} câu
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{t.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 05 – DIFFICULTY */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3">
            <div className="text-xs font-mono font-bold text-cyan-400">
              STEP 05 – DIFFICULTY TIER (CHỌN ĐỘ KHÓ)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {DIFFICULTY_TIERS_META.map((d) => {
                const selected = stepDifficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setStepDifficulty(d.id);
                      applyTypeAndDiffDefaults(stepTrainingType, d.id);
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      selected
                        ? 'bg-amber-500/15 border-amber-400'
                        : 'bg-[#060A12] border-white/10 hover:border-amber-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold text-white">{d.label}</span>
                      <span className="font-mono text-[10px] text-amber-300">
                        x{d.rewardMultiplier} EXP
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-cyan-300 mt-1">
                      {d.questionComplexity}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{d.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* STEP 06 – EXAM CONFIGURATION */}
          <section className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-4">
            <div className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> STEP 06 – EXAM CONFIGURATION (CẤU HÌNH BÀI THI)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">
                  TIME LIMIT (PHÚT, 0 = UNTIMED PRACTICE)
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={stepConfig.timeLimitMinutes}
                  onChange={(e) =>
                    setStepConfig((c) => ({ ...c, timeLimitMinutes: Math.max(0, Number(e.target.value)) }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">
                  QUESTION COUNT (KHẢ DỤNG: {assembledCourseQuestions.length})
                </label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, assembledCourseQuestions.length)}
                  value={stepConfig.questionCount}
                  onChange={(e) =>
                    setStepConfig((c) => ({
                      ...c,
                      questionCount: Math.max(
                        1,
                        Math.min(assembledCourseQuestions.length, Number(e.target.value))
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">PASSING SCORE (%)</label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={stepConfig.passingScore}
                  onChange={(e) =>
                    setStepConfig((c) => ({
                      ...c,
                      passingScore: Math.max(40, Math.min(100, Number(e.target.value))),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-slate-300 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stepConfig.randomOrder}
                  onChange={(e) => setStepConfig((c) => ({ ...c, randomOrder: e.target.checked }))}
                />
                <span>Trộn thứ tự câu hỏi</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stepConfig.allowPrevious}
                  onChange={(e) =>
                    setStepConfig((c) => ({ ...c, allowPrevious: e.target.checked }))
                  }
                />
                <span>Cho phép quay lại câu trước</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stepConfig.allowFlag}
                  onChange={(e) => setStepConfig((c) => ({ ...c, allowFlag: e.target.checked }))}
                />
                <span>Cho phép gắn cờ xem lại</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stepConfig.autoSubmit}
                  onChange={(e) => setStepConfig((c) => ({ ...c, autoSubmit: e.target.checked }))}
                />
                <span>Tự nộp khi hết giờ</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stepConfig.showResultsAfterSubmission}
                  onChange={(e) =>
                    setStepConfig((c) => ({
                      ...c,
                      showResultsAfterSubmission: e.target.checked,
                    }))
                  }
                />
                <span>Hiện đáp án & giải thích sau nộp</span>
              </label>
            </div>
          </section>

          {/* STEP 07 – START TRAINING */}
          <section className="rounded-2xl bg-gradient-to-r from-cyan-500/15 to-blue-600/15 border border-cyan-400/50 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold text-cyan-400">
                STEP 07 – START TRAINING (TRIỂN KHAI PHIÊN KIỂM TRA)
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                {selectedSubject?.name} · {selectedTrainingTypeMeta.label} · {stepDifficulty}
              </h2>
              <p className="text-xs font-mono text-slate-300">
                Cấp học: {stepEduLevel === 'CUSTOM' ? customEduLabel : stepEduLevel} · Lớp:{' '}
                {stepEduLevel === 'CUSTOM' ? customClassLabel : stepGrade} ·{' '}
                {Math.min(assembledCourseQuestions.length, stepConfig.questionCount)} câu ·{' '}
                {stepConfig.timeLimitMinutes === 0
                  ? 'Practice Untimed'
                  : `${stepConfig.timeLimitMinutes} phút`}{' '}
                · Chuẩn ≥ {stepConfig.passingScore}%
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenCourseDeployment}
              className="px-7 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-sm font-bold tracking-wider uppercase shadow-[0_0_25px_rgba(6,182,212,0.35)] shrink-0"
            >
              START TRAINING
            </button>
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 3: EXAM CENTER (16+ TRAINING PROGRAMS & CUSTOM PROGRAM BUILDER)
         ===================================================================== */}
      {tab === 'exam_center' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm Training ID, môn, chương trình..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs text-white"
                />
              </div>
              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'ALL' | TrainingDifficulty)}
                className="px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs font-mono text-white"
              >
                <option value="ALL">Tất cả độ khó</option>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TrainingProgramStatus)}
                className="px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs font-mono text-white"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="IN PROGRESS">IN PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="FAILED">FAILED</option>
                <option value="LOCKED">LOCKED</option>
              </select>
            </div>

            <button
              onClick={() => setShowCustomBuilder((v) => !v)}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> TẠO TRAINING PROGRAM
            </button>
          </div>

          {showCustomBuilder && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cpName.trim() || cpQuestions.length === 0) return;
                createCustomTrainingProgram({
                  name: cpName.trim(),
                  subject: cpSubject,
                  moduleId: cpModuleId,
                  classification: 'CUSTOM ASSESSMENT',
                  difficulty: cpDifficulty,
                  durationMinutes: cpDuration,
                  passingScore: cpPassing,
                  description: cpDesc.trim() || 'Chương trình sát hạch tự thiết kế.',
                  instructions: ['Hoàn thành toàn bộ câu hỏi trong thời gian quy định.'],
                  rules: ['Không thoát terminal khi đồng hồ đang chạy.'],
                  questions: cpQuestions,
                });
                setShowCustomBuilder(false);
                setCpName('');
              }}
              className="rounded-2xl bg-[#0B1221] border border-amber-400/40 p-5 space-y-4 text-xs"
            >
              <div className="font-display text-base font-bold text-amber-300">
                CUSTOM TRAINING PROGRAM BUILDER
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={cpName}
                  onChange={(e) => setCpName(e.target.value)}
                  placeholder="Tên chương trình đào tạo..."
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={cpSubject}
                  onChange={(e) => setCpSubject(e.target.value)}
                  placeholder="Môn học / Chuyên đề"
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
                <select
                  value={cpModuleId}
                  onChange={(e) => setCpModuleId(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                >
                  {state.modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <select
                  value={cpDifficulty}
                  onChange={(e) => setCpDifficulty(e.target.value as TrainingDifficulty)}
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={cpDuration}
                  onChange={(e) => setCpDuration(Number(e.target.value))}
                  placeholder="Phút"
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={cpPassing}
                  onChange={(e) => setCpPassing(Number(e.target.value))}
                  placeholder="Điểm đạt %"
                  className="px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <input
                type="text"
                value={cpDesc}
                onChange={(e) => setCpDesc(e.target.value)}
                placeholder="Mô tả mục tiêu đánh giá..."
                className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
              />

              <div className="p-3 rounded-xl bg-[#060A12] border border-white/10 space-y-2">
                <div className="font-mono text-cyan-400">
                  THÊM CÂU HỎI VÀO PROGRAM ({cpQuestions.length} câu hiện tại)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={newQType}
                    onChange={(e) => setNewQType(e.target.value as ExamQuestionType)}
                    className="px-2.5 py-2 rounded bg-[#0B1221] border border-white/15 text-white"
                  >
                    <option value="short_answer">Short Answer</option>
                    <option value="numerical">Numerical</option>
                    <option value="true_false">True/False</option>
                    <option value="essay">Essay</option>
                  </select>
                  <input
                    type="text"
                    value={newQPrompt}
                    onChange={(e) => setNewQPrompt(e.target.value)}
                    placeholder="Nội dung câu hỏi..."
                    className="sm:col-span-2 px-2.5 py-2 rounded bg-[#0B1221] border border-white/15 text-white"
                  />
                  <input
                    type="text"
                    value={newQAnswer}
                    onChange={(e) => setNewQAnswer(e.target.value)}
                    placeholder="Đáp án / Từ khóa"
                    className="px-2.5 py-2 rounded bg-[#0B1221] border border-white/15 text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!newQPrompt.trim()) return;
                    setCpQuestions((prev) => [
                      ...prev,
                      {
                        id: `cpq_${Date.now()}`,
                        type: newQType,
                        points: 25,
                        prompt: newQPrompt.trim(),
                        correctAnswer: newQAnswer.trim(),
                        acceptedAnswers: [newQAnswer.trim()],
                        numericAnswer: Number(newQAnswer) || 0,
                        options: newQType === 'true_false' ? ['TRUE', 'FALSE'] : undefined,
                        explanation: 'Theo cấu hình chương trình tự tạo.',
                      },
                    ]);
                    setNewQPrompt('');
                    setNewQAnswer('');
                  }}
                  className="px-3 py-1.5 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono"
                >
                  + Thêm câu hỏi
                </button>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomBuilder(false)}
                  className="px-4 py-2 rounded-lg border border-white/15 text-slate-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold uppercase"
                >
                  Lưu Training Program
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPrograms.map(({ program, status, bestAttempt }) => {
              const locked = status === 'LOCKED';
              return (
                <div
                  key={program.id}
                  className="rounded-2xl bg-[#0B1221] border border-cyan-500/20 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-cyan-400 font-bold">
                        {program.trainingId}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${STATUS_STYLES[status]}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-slate-400">
                          {program.subject} · {program.classification}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${DIFFICULTY_STYLES[program.difficulty]}`}
                        >
                          {program.difficulty}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-white mt-1">
                        {program.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {program.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2">
                        <div className="text-slate-500 text-[9px]">TIME</div>
                        <div className="text-cyan-300 font-bold">{program.durationMinutes}m</div>
                      </div>
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2">
                        <div className="text-slate-500 text-[9px]">QUESTIONS</div>
                        <div className="text-white font-bold">{program.questions.length}</div>
                      </div>
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2">
                        <div className="text-slate-500 text-[9px]">PASS</div>
                        <div className="text-emerald-400 font-bold">≥{program.passingScore}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="text-xs font-mono text-slate-400">
                      {bestAttempt ? (
                        <span>
                          Best: <strong className="text-amber-300">{bestAttempt.scorePercent}%</strong>
                        </span>
                      ) : (
                        <span>+{program.rewardExp} EXP</span>
                      )}
                    </div>
                    <button
                      disabled={locked}
                      onClick={() => {
                        if (locked) {
                          pushToast({
                            title: 'CHƯA ĐỦ QUYỀN',
                            subtitle: `Cần Level ${program.requiredLevel} · Rank bậc ${program.requiredRankOrder}`,
                            tone: 'crimson',
                          });
                          return;
                        }
                        if (state.activeTrainingExam?.programId === program.id) {
                          setTerminalOpen(true);
                          return;
                        }
                        setDeployCourseSpec(null);
                        setDeployTargetProgram(program);
                      }}
                      className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-display text-xs font-bold uppercase flex items-center gap-1.5"
                    >
                      {locked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Lv.{program.requiredLevel}</span>
                        </>
                      ) : status === 'IN PROGRESS' ? (
                        <span>RESUME</span>
                      ) : (
                        <span>START</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: PERIODIC ASSESSMENT
         ===================================================================== */}
      {tab === 'periodic' && <PeriodicAssessmentPage embedded />}

      {/* =====================================================================
          TAB 5: TRAINING RECORDS
         ===================================================================== */}
      {tab === 'records' && (
        <div className="space-y-3">
          {state.trainingRecords.length === 0 ? (
            <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-10 text-center text-sm text-slate-400">
              Chưa có lịch sử kiểm tra nào. Hãy thực hiện bài thi tại Course Selection hoặc Exam Center.
            </div>
          ) : (
            state.trainingRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl bg-[#0B1221] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono text-cyan-400">
                    {rec.trainingId} · {rec.subject} · {rec.difficulty}
                    {rec.grade ? ` · ${rec.grade}` : ''}
                  </div>
                  <div className="font-display text-base font-bold text-white">
                    {rec.programName}
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    {new Date(rec.completedAt).toLocaleString()} · {rec.earnedPoints}/{rec.maxPoints} pts · +{rec.expEarned} EXP
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
                      rec.passed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    }`}
                  >
                    {rec.scorePercent}% · {rec.passed ? 'PASSED' : 'FAILED'}
                  </span>
                  <button
                    onClick={() => setDebriefRecord(rec)}
                    className="px-3.5 py-1.5 rounded-lg border border-cyan-500/40 text-cyan-300 text-xs font-mono hover:bg-cyan-500/10"
                  >
                    XEM CHI TIẾT
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 6: PERFORMANCE ANALYSIS
         ===================================================================== */}
      {tab === 'performance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">BÀI KIỂM TRA ĐÃ HOÀN TẤT</div>
              <div className="text-3xl font-mono font-bold text-white mt-2">{analytics.total}</div>
            </div>
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">TỶ LỆ ĐẠT</div>
              <div className="text-3xl font-mono font-bold text-emerald-400 mt-2">
                {analytics.passRate}%
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">ĐIỂM TRUNG BÌNH</div>
              <div className="text-3xl font-mono font-bold text-cyan-300 mt-2">
                {analytics.avgScore}%
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">ĐIỂM CAO NHẤT</div>
              <div className="text-3xl font-mono font-bold text-amber-400 mt-2">
                {analytics.bestScore}%
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-6 space-y-4">
            <div className="flex items-center gap-2 font-display text-base font-bold text-white">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>SKILL ASSESSMENT THEO ĐỊNH DẠNG CÂU HỎI (9 FORMATS)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analytics.typeStats.map((st) => (
                <div key={st.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-200">{st.label}</span>
                    <span className="text-cyan-300 font-bold tabular-nums">
                      {st.count > 0 ? `${st.pct}% (${st.count} câu)` : 'Chưa có dữ liệu'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${st.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TRAINING DEPLOYMENT POPUP */}
      <TrainingDeploymentModal
        program={deployTargetProgram}
        spec={deployCourseSpec}
        hasActiveDifferentExam={Boolean(state.activeTrainingExam)}
        onCancel={() => {
          setDeployTargetProgram(null);
          setDeployCourseSpec(null);
        }}
        onInitiate={handleConfirmDeployment}
      />

      {/* FULLSCREEN TESTING TERMINAL & DEBRIEF */}
      <ExamTerminalModal
        isOpen={terminalOpen}
        onCloseTerminal={() => setTerminalOpen(false)}
        debriefRecord={debriefRecord}
        onClearDebrief={() => setDebriefRecord(null)}
        onFinishedSubmit={(rec) => {
          setTerminalOpen(false);
          setDebriefRecord(rec);
        }}
      />
    </div>
  );
};
