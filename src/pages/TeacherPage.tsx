import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  Download,
  FilePlus2,
  GraduationCap,
  Layers,
  Plus,
  Send,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { CharacterSelectorPanel } from '../components/CharacterSelectorPanel';
import { useGame } from '../context/GameContext';
import {
  BASE_SUBJECTS,
  DIFFICULTY_TIERS_META,
  EDUCATION_LEVEL_META,
  GRADES_BY_LEVEL,
} from '../data/academyData';
import {
  EducationLevel,
  ExamDifficultyTier,
  ExamQuestion,
  ExamQuestionType,
  ExamSubmission,
  PeriodicExamType,
} from '../types/game';

type TeacherTab =
  | 'overview'
  | 'classes'
  | 'students'
  | 'exams'
  | 'bank'
  | 'grading'
  | 'reports'
  | 'profile';

const Q_TYPE_LABELS: Record<ExamQuestionType, string> = {
  mcq: 'Multiple Choice',
  short_answer: 'Short Answer',
  essay: 'Essay',
  numerical: 'Numerical',
  true_false: 'True / False',
  matching: 'Matching',
  fill_blank: 'Fill in the Blank',
  analysis: 'Analysis',
  case_study: 'Case Study',
};

export const TeacherPage: React.FC = () => {
  const {
    state,
    createClass,
    deleteClass,
    addStudentToClass,
    removeStudentFromClass,
    importStudentsBatch,
    addQuestionBankItem,
    deleteQuestionBankItem,
    duplicateQuestionBankItem,
    importQuestionBankJson,
    createPeriodicAssessment,
    deletePeriodicAssessment,
    togglePublishAssessment,
    gradeSubmission,
    updateTeacherProfile,
    pushToast,
  } = useGame();

  const [tab, setTab] = useState<TeacherTab>('overview');
  const allSubjects = useMemo(
    () => [...BASE_SUBJECTS, ...state.customSubjects],
    [state.customSubjects]
  );

  // ---- CLASS MANAGEMENT STATE ----
  const [clsCode, setClsCode] = useState('');
  const [clsName, setClsName] = useState('');
  const [clsLevel, setClsLevel] = useState<EducationLevel>('UPPER_SECONDARY');
  const [clsGrade, setClsGrade] = useState('Grade 10');
  const [clsSubject, setClsSubject] = useState('Mathematics');
  const [clsDesc, setClsDesc] = useState('');

  // ---- STUDENT MANAGEMENT STATE ----
  const [selectedClassId, setSelectedClassId] = useState<string>(
    state.classes[0]?.id || 'cls_10a2'
  );
  const [stuId, setStuId] = useState('');
  const [stuName, setStuName] = useState('');
  const [batchText, setBatchText] = useState('');

  // ---- QUESTION BUILDER & BANK STATE ----
  const [qbSearch, setQbSearch] = useState('');
  const [qbLevelFilter, setQbLevelFilter] = useState<'ALL' | EducationLevel>('ALL');
  const [qbSubjectFilter, setQbSubjectFilter] = useState<string>('ALL');
  const [qbImportJson, setQbImportJson] = useState('');
  const [showImportBank, setShowImportBank] = useState(false);

  // Question Builder Draft (used for both Bank and Exam Builder)
  const [qLevel, setQLevel] = useState<EducationLevel>('UPPER_SECONDARY');
  const [qGrade, setQGrade] = useState('Grade 10');
  const [qSubject, setQSubject] = useState('Informatics');
  const [qTopic, setQTopic] = useState('Core Systems');
  const [qDiff, setQDiff] = useState<ExamDifficultyTier>('NORMAL');
  const [qType, setQType] = useState<ExamQuestionType>('mcq');
  const [qPoints, setQPoints] = useState(25);
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState(['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D']);
  const [qAnswer, setQAnswer] = useState('');
  const [qNumeric, setQNumeric] = useState('0');
  const [qTolerance, setQTolerance] = useState('0.05');
  const [qUnit, setQUnit] = useState('');
  const [qKeywords, setQKeywords] = useState('');
  const [qExplain, setQExplain] = useState('');

  // ---- EXAM CREATOR & ASSIGN EXAM STATE ----
  const todayStr = new Date().toISOString().slice(0, 10);
  const [exName, setExName] = useState('');
  const [exClassId, setExClassId] = useState(state.classes[0]?.id || 'cls_10a2');
  const [exType, setExType] = useState<PeriodicExamType>('WEEKLY_TEST');
  const [exDiff, setExDiff] = useState<ExamDifficultyTier>('NORMAL');
  const [exDuration, setExDuration] = useState(15);
  const [exPassing, setExPassing] = useState(70);
  const [exLimit, setExLimit] = useState(1);
  const [exDate, setExDate] = useState(todayStr);
  const [exStartTime, setExStartTime] = useState('08:00');
  const [exEndDate, setExEndDate] = useState(todayStr);
  const [exEndTime, setExEndTime] = useState('23:59');
  const [exAllowEarlyLate, setExAllowEarlyLate] = useState(true);
  const [exInstructions, setExInstructions] = useState('');
  const [exDraftQuestions, setExDraftQuestions] = useState<ExamQuestion[]>([]);

  // ---- GRADING STATE ----
  const [gradingFilter, setGradingFilter] = useState<'ALL' | 'SUBMITTED' | 'GRADED'>('ALL');
  const [activeSubId, setActiveSubId] = useState<string | null>(
    state.examSubmissions[0]?.id || null
  );
  const [manualScores, setManualScores] = useState<Record<string, number>>({});
  const [qFeedback, setQFeedback] = useState<Record<string, string>>({});
  const [overallFb, setOverallFb] = useState('');

  // ---- TEACHER PROFILE EDIT STATE ----
  const [tName, setTName] = useState(state.teacher.name);
  const [tRole, setTRole] = useState(state.teacher.role);
  const [tSubject, setTSubject] = useState(state.teacher.subject);
  const [tDesc, setTDesc] = useState(state.teacher.description);

  const pendingGradingCount = state.examSubmissions.filter(
    (s) => s.status === 'SUBMITTED'
  ).length;

  const filteredBank = useMemo(() => {
    const s = qbSearch.trim().toLowerCase();
    return state.questionBank.filter((item) => {
      if (qbLevelFilter !== 'ALL' && item.educationLevel !== qbLevelFilter) return false;
      if (qbSubjectFilter !== 'ALL' && item.subject !== qbSubjectFilter) return false;
      if (!s) return true;
      return (
        item.question.prompt.toLowerCase().includes(s) ||
        item.topic.toLowerCase().includes(s) ||
        item.subject.toLowerCase().includes(s)
      );
    });
  }, [qbLevelFilter, qbSearch, qbSubjectFilter, state.questionBank]);

  const activeSub: ExamSubmission | null =
    state.examSubmissions.find((s) => s.id === activeSubId) || null;

  const openSubmissionForGrading = (sub: ExamSubmission) => {
    setActiveSubId(sub.id);
    setManualScores({ ...sub.manualScores });
    setQFeedback({ ...sub.questionFeedback });
    setOverallFb(sub.overallFeedback || '');
  };

  const buildQuestionFromForm = (): ExamQuestion | null => {
    if (!qPrompt.trim()) {
      pushToast({ title: 'Thiếu nội dung câu hỏi', tone: 'crimson' });
      return null;
    }
    const id = `q_tch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const base: ExamQuestion = {
      id,
      type: qType,
      points: Math.max(5, qPoints),
      prompt: qPrompt.trim(),
      explanation: qExplain.trim() || 'Theo chuẩn đánh giá của Giảng viên.',
    };

    if (qType === 'mcq') {
      const cleanOpts = qOptions.map((o) => o.trim()).filter(Boolean);
      return {
        ...base,
        options: cleanOpts,
        correctAnswer: qAnswer.trim() || cleanOpts[0],
      };
    }
    if (qType === 'true_false') {
      return {
        ...base,
        options: ['TRUE', 'FALSE'],
        correctAnswer: qAnswer.toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE',
      };
    }
    if (qType === 'numerical') {
      return {
        ...base,
        numericAnswer: Number(qNumeric) || 0,
        tolerance: Math.max(0, Number(qTolerance) || 0),
        unit: qUnit.trim() || undefined,
      };
    }
    if (qType === 'matching') {
      const pairs = qOptions
        .filter((l) => l.includes('|'))
        .map((line, i) => {
          const [left, right] = line.split('|').map((p) => p.trim());
          return { id: `mp_${i}`, left: left || `Mục ${i + 1}`, right: right || `Đáp án ${i + 1}` };
        });
      return {
        ...base,
        matchingPairs:
          pairs.length > 0
            ? pairs
            : [
                { id: 'mp_1', left: 'Khái niệm A', right: 'Định nghĩa A' },
                { id: 'mp_2', left: 'Khái niệm B', right: 'Định nghĩa B' },
              ],
      };
    }
    if (qType === 'essay' || qType === 'analysis' || qType === 'case_study') {
      const kws = qKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);
      return {
        ...base,
        rubricKeywords: kws.length > 0 ? kws : undefined,
        minWords: 15,
        sampleKeyPoints: qAnswer.trim() || 'Đáp án mẫu do Giảng viên xác định.',
      };
    }
    return {
      ...base,
      correctAnswer: qAnswer.trim(),
      acceptedAnswers: [qAnswer.trim()],
    };
  };

  const handleSaveToBank = (e: React.FormEvent) => {
    e.preventDefault();
    const built = buildQuestionFromForm();
    if (!built) return;
    addQuestionBankItem({
      educationLevel: qLevel,
      grade: qGrade,
      subject: qSubject,
      topic: qTopic.trim() || 'Chuyên đề chung',
      difficulty: qDiff,
      question: built,
    });
    setQPrompt('');
    setQAnswer('');
    setQExplain('');
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    const cls = state.classes.find((c) => c.id === exClassId) || state.classes[0];
    if (!cls) return;
    if (!exName.trim()) {
      pushToast({ title: 'Vui lòng nhập tên kỳ thi', tone: 'crimson' });
      return;
    }
    if (exDraftQuestions.length === 0) {
      pushToast({
        title: 'Chưa có câu hỏi trong đề thi',
        subtitle: 'Thêm câu hỏi từ Question Bank hoặc tạo câu hỏi mới ở bên dưới.',
        tone: 'crimson',
      });
      return;
    }
    createPeriodicAssessment({
      name: exName.trim(),
      subject: cls.subject,
      moduleId: 'mod_cs',
      educationLevel: cls.educationLevel,
      grade: cls.grade,
      classId: cls.id,
      className: cls.className,
      examType: exType,
      date: exDate,
      startTime: exStartTime,
      endDate: exEndDate,
      endTime: exEndTime,
      durationMinutes: Math.max(5, exDuration),
      difficulty: exDiff,
      passingScore: Math.max(40, Math.min(100, exPassing)),
      attemptLimit: Math.max(1, exLimit),
      allowEarlyOrLate: exAllowEarlyLate,
      published: true,
      instructions:
        exInstructions.trim() ||
        `Bài kiểm tra định kỳ môn ${cls.subject} giao cho ${cls.className}.`,
      questions: exDraftQuestions,
    });
    setExName('');
    setExInstructions('');
    setExDraftQuestions([]);
  };

  const classStudents = state.students.filter((s) => s.classId === selectedClassId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-[#0B1221] border border-amber-400/40 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarBadge
            src={state.teacher.avatar}
            alt={state.teacher.name}
            customization={state.teacher.avatarCustomization}
            size="lg"
          />
          <div>
            <div className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              <span>TEACHER COMMAND CENTER // {state.teacher.instructorId}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              {state.teacher.name}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {state.teacher.role} · Chuyên môn: {state.teacher.subject}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">CLASSES</div>
            <div className="text-lg font-bold text-cyan-300 tabular-nums">{state.classes.length}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">STUDENTS</div>
            <div className="text-lg font-bold text-white tabular-nums">{state.students.length}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">BANK ITEMS</div>
            <div className="text-lg font-bold text-blue-300 tabular-nums">{state.questionBank.length}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#060A12] border border-white/10">
            <div className="text-[10px] text-slate-400">PENDING GRADE</div>
            <div className="text-lg font-bold text-amber-400 tabular-nums">{pendingGradingCount}</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview' as const, label: 'OVERVIEW', icon: Layers },
          { id: 'classes' as const, label: 'CLASSES', icon: BookOpen },
          { id: 'students' as const, label: 'STUDENTS', icon: Users },
          { id: 'exams' as const, label: 'EXAMS & ASSIGN', icon: Calendar },
          { id: 'bank' as const, label: 'QUESTION BANK', icon: Database },
          { id: 'grading' as const, label: `GRADING (${pendingGradingCount})`, icon: ClipboardCheck },
          { id: 'reports' as const, label: 'REPORTS', icon: BarChart3 },
          { id: 'profile' as const, label: 'TEACHER AVATAR', icon: UserCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold tracking-wider flex items-center gap-1.5 border ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-[#0B1221] text-slate-300 border-white/10 hover:border-amber-400/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl bg-[#0B1221] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                DANH SÁCH KỲ THI ĐỊNH KỲ ĐANG QUẢN LÝ
              </h2>
              <button
                onClick={() => setTab('exams')}
                className="text-xs font-mono text-amber-400 hover:underline"
              >
                + Tạo đề & Giao lớp →
              </button>
            </div>
            <div className="space-y-2.5">
              {state.periodicAssessments.map((pa) => (
                <div
                  key={pa.id}
                  className="p-3.5 rounded-xl bg-[#060A12] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono text-cyan-400">
                      {pa.assessmentId} · {pa.className} · {pa.date} {pa.startTime}
                    </div>
                    <div className="text-sm font-bold text-white">{pa.name}</div>
                    <div className="text-xs text-slate-400">
                      {pa.questions.length} câu · {pa.durationMinutes} phút · {pa.difficulty}
                    </div>
                  </div>
                  <button
                    onClick={() => togglePublishAssessment(pa.id)}
                    className={`px-3 py-1 rounded text-xs font-mono font-bold border ${
                      pa.published
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-700/30 border-slate-500 text-slate-300'
                    }`}
                  >
                    {pa.published ? 'PUBLISHED' : 'DRAFT'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B1221] border border-amber-400/25 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">
              QUICK ACTIONS
            </h2>
            <div className="space-y-2">
              <button
                onClick={() => setTab('classes')}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-xs font-mono text-slate-200 flex items-center justify-between"
              >
                <span>1. Tạo & Quản lý Lớp học</span>
                <span className="text-cyan-400">→</span>
              </button>
              <button
                onClick={() => setTab('bank')}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-xs font-mono text-slate-200 flex items-center justify-between"
              >
                <span>2. Soạn câu hỏi & Question Bank</span>
                <span className="text-cyan-400">→</span>
              </button>
              <button
                onClick={() => setTab('exams')}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left text-xs font-mono text-slate-200 flex items-center justify-between"
              >
                <span>3. Giao bài kiểm tra định kỳ</span>
                <span className="text-cyan-400">→</span>
              </button>
              <button
                onClick={() => setTab('grading')}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-left text-xs font-mono text-amber-300 flex items-center justify-between"
              >
                <span>4. Chấm bài nộp ({pendingGradingCount} chờ chấm)</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLASS MANAGEMENT */}
      {tab === 'classes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!clsName.trim()) return;
              createClass({
                classCode: clsCode.trim() || `NX-${Math.floor(100 + Math.random() * 899)}`,
                className: clsName.trim(),
                educationLevel: clsLevel,
                grade: clsGrade,
                subject: clsSubject,
                description: clsDesc.trim() || 'Lớp học thuộc Học viện NEXUS.',
              });
              setClsCode('');
              setClsName('');
              setClsDesc('');
            }}
            className="lg:col-span-4 rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3 h-fit"
          >
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" /> CREATE CLASSROOM
            </h2>
            <input
              type="text"
              placeholder="Mã lớp (VD: NX-11B1)"
              value={clsCode}
              onChange={(e) => setClsCode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs font-mono text-white"
            />
            <input
              type="text"
              required
              placeholder="Tên lớp (VD: CLASS 11B1)"
              value={clsName}
              onChange={(e) => setClsName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />
            <select
              value={clsLevel}
              onChange={(e) => {
                const lv = e.target.value as EducationLevel;
                setClsLevel(lv);
                if (lv !== 'CUSTOM') setClsGrade(GRADES_BY_LEVEL[lv][0]);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            >
              {EDUCATION_LEVEL_META.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
            {clsLevel === 'CUSTOM' ? (
              <input
                type="text"
                value={clsGrade}
                onChange={(e) => setClsGrade(e.target.value)}
                placeholder="Nhập khối / lớp..."
                className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              />
            ) : (
              <select
                value={clsGrade}
                onChange={(e) => setClsGrade(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              >
                {GRADES_BY_LEVEL[clsLevel].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            )}
            <select
              value={clsSubject}
              onChange={(e) => setClsSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            >
              {allSubjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              placeholder="Mô tả lớp học..."
              value={clsDesc}
              onChange={(e) => setClsDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase"
            >
              TẠO LỚP HỌC
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.classes.map((cls) => {
              const count = state.students.filter((s) => s.classId === cls.id).length;
              return (
                <div
                  key={cls.id}
                  className="rounded-2xl bg-[#0B1221] border border-white/10 p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                      <span>{cls.classCode}</span>
                      <span>{cls.educationLevel}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mt-1">
                      {cls.className}
                    </h3>
                    <div className="text-xs font-mono text-amber-300 mt-0.5">
                      {cls.grade} · {cls.subject}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">{cls.description}</p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-300">
                      Học viên: <strong>{count}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedClassId(cls.id);
                          setTab('students');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-xs font-mono"
                      >
                        Quản lý SV
                      </button>
                      <button
                        onClick={() => deleteClass(cls.id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                        title="Xóa lớp"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: STUDENT MANAGEMENT */}
      {tab === 'students' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-4 py-2 rounded-lg bg-[#0B1221] border border-cyan-500/35 text-sm font-mono text-white"
            >
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.classCode} — {c.className} ({c.subject})
                </option>
              ))}
            </select>
            <span className="text-xs font-mono text-slate-400">
              {classStudents.length} HỌC VIÊN TRONG LỚP
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!stuName.trim()) return;
                  const cls = state.classes.find((c) => c.id === selectedClassId);
                  addStudentToClass(selectedClassId, {
                    studentId: stuId.trim() || `NX-2189-${Math.floor(100 + Math.random() * 899)}`,
                    name: stuName.trim(),
                    educationLevel: cls?.educationLevel || 'UPPER_SECONDARY',
                    grade: cls?.grade || 'Grade 10',
                  });
                  setStuId('');
                  setStuName('');
                }}
                className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 space-y-3"
              >
                <div className="font-display text-sm font-bold text-white">THÊM HỌC VIÊN MỚI</div>
                <input
                  type="text"
                  placeholder="Mã HV (VD: NX-2189-088)"
                  value={stuId}
                  onChange={(e) => setStuId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs font-mono text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="Họ tên / Callsign học viên"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-cyan-500 text-slate-950 font-display text-xs font-bold uppercase"
                >
                  THÊM VÀO LỚP
                </button>
              </form>

              <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-5 space-y-3">
                <div className="font-display text-sm font-bold text-white">
                  IMPORT DANH SÁCH (MỖI DÒNG: MÃ | TÊN)
                </div>
                <textarea
                  rows={4}
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  placeholder={'NX-2189-101 | Minh Anh\nNX-2189-102 | Gia Bảo'}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const count = importStudentsBatch(selectedClassId, batchText);
                    if (count > 0) setBatchText('');
                  }}
                  className="w-full py-2 rounded-lg border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold"
                >
                  IMPORT HỌC VIÊN
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 rounded-2xl bg-[#0B1221] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#060A12] text-slate-400 font-mono border-b border-white/10">
                    <tr>
                      <th className="py-3 px-4">STUDENT</th>
                      <th className="py-3 px-4">LEVEL</th>
                      <th className="py-3 px-4">PROGRESS</th>
                      <th className="py-3 px-4">AVG SCORE</th>
                      <th className="py-3 px-4">STATUS</th>
                      <th className="py-3 px-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {classStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={stu.avatar}
                              alt={stu.name}
                              className="w-8 h-8 rounded-lg object-cover border border-cyan-500/35"
                            />
                            <div>
                              <div className="font-bold text-white">
                                {stu.name} {stu.isCurrentPlayer ? '(YOU)' : ''}
                              </div>
                              <div className="font-mono text-[10px] text-slate-400">
                                {stu.studentId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-cyan-300">Lv.{stu.level}</td>
                        <td className="py-3 px-4 font-mono">{stu.trainingProgress}%</td>
                        <td className="py-3 px-4 font-mono text-amber-300">{stu.averageScore}%</td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                            {stu.examStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!stu.isCurrentPlayer && (
                            <button
                              onClick={() => removeStudentFromClass(selectedClassId, stu.id)}
                              className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                              title="Xóa khỏi lớp"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXAM CREATOR & ASSIGN EXAM */}
      {tab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateExam}
            className="lg:col-span-6 rounded-2xl bg-[#0B1221] border border-amber-400/35 p-5 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <FilePlus2 className="w-4 h-4 text-amber-400" /> TẠO & GIAO BÀI KIỂM TRA ĐỊNH KỲ
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 mb-1">TÊN KỲ THI</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Monthly Algorithm Verification"
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">GIAO CHO LỚP</label>
                <select
                  value={exClassId}
                  onChange={(e) => setExClassId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                >
                  {state.classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.className} ({c.subject})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">LOẠI KỲ THI</label>
                <select
                  value={exType}
                  onChange={(e) => setExType(e.target.value as PeriodicExamType)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                >
                  <option value="WEEKLY_TEST">Weekly Test</option>
                  <option value="MONTHLY_TEST">Monthly Test</option>
                  <option value="MIDTERM">Midterm</option>
                  <option value="FINAL">Final</option>
                  <option value="SEMESTER_ASSESSMENT">Semester Assessment</option>
                  <option value="CUSTOM_PERIODIC_TEST">Custom Periodic</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">ĐỘ KHÓ</label>
                <select
                  value={exDiff}
                  onChange={(e) => setExDiff(e.target.value as ExamDifficultyTier)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                >
                  {DIFFICULTY_TIERS_META.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">THỜI GIAN (PHÚT)</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={exDuration}
                  onChange={(e) => setExDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">ĐIỂM ĐẠT (%)</label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={exPassing}
                  onChange={(e) => setExPassing(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">SỐ LƯỢT THI TỐI ĐA</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={exLimit}
                  onChange={(e) => setExLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">NGÀY MỞ</label>
                <input
                  type="date"
                  value={exDate}
                  onChange={(e) => setExDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">GIỜ MỞ</label>
                <input
                  type="time"
                  value={exStartTime}
                  onChange={(e) => setExStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">NGÀY ĐÓNG</label>
                <input
                  type="date"
                  value={exEndDate}
                  onChange={(e) => setExEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">GIỜ ĐÓNG</label>
                <input
                  type="time"
                  value={exEndTime}
                  onChange={(e) => setExEndTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={exAllowEarlyLate}
                onChange={(e) => setExAllowEarlyLate(e.target.checked)}
              />
              <span>Cho phép học viên làm ngay ngoài khung giờ (Demo/Practice Friendly)</span>
            </label>

            <textarea
              rows={2}
              placeholder="Hướng dẫn & quy định bài thi..."
              value={exInstructions}
              onChange={(e) => setExInstructions(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />

            <div className="rounded-xl bg-[#060A12] border border-cyan-500/25 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 font-bold">
                  CÂU HỎI ĐÃ CHỌN ({exDraftQuestions.length})
                </span>
                <button
                  type="button"
                  onClick={() => setTab('bank')}
                  className="text-amber-300 hover:underline"
                >
                  + Chọn từ Question Bank
                </button>
              </div>
              {exDraftQuestions.length === 0 ? (
                <div className="text-xs text-slate-500">
                  Chọn câu hỏi từ danh sách Question Bank bên phải hoặc tạo nhanh.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {exDraftQuestions.map((dq, i) => (
                    <div
                      key={dq.id}
                      className="flex items-center justify-between gap-2 text-xs bg-white/5 px-2.5 py-1.5 rounded"
                    >
                      <span className="truncate">
                        {i + 1}. [{dq.type}] {dq.prompt}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExDraftQuestions((prev) => prev.filter((x) => x.id !== dq.id))
                        }
                        className="text-rose-400 shrink-0"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> XUẤT BẢN & GIAO BÀI KIỂM TRA
            </button>
          </form>

          {/* Right: Quick pick from Question Bank & Published Exams */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-5 space-y-3">
              <div className="font-display text-sm font-bold text-cyan-400">
                CHỌN NHANH TỪ QUESTION BANK ({state.questionBank.length})
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {state.questionBank.map((item) => {
                  const added = exDraftQuestions.some((d) => d.id === item.question.id);
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#060A12] border border-white/10 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] text-cyan-400">
                          {item.subject} · {item.grade} · {item.difficulty} · {item.question.type}
                        </div>
                        <div className="text-slate-200 truncate">{item.question.prompt}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!added) {
                            setExDraftQuestions((prev) => [...prev, item.question]);
                          }
                        }}
                        className={`px-3 py-1 rounded font-mono font-bold shrink-0 ${
                          added
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-cyan-500 text-slate-950'
                        }`}
                      >
                        {added ? 'ĐÃ THÊM' : '+ THÊM'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-5 space-y-3">
              <div className="font-display text-sm font-bold text-white">
                CÁC BÀI THI ĐỊNH KỲ ĐÃ TẠO ({state.periodicAssessments.length})
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.periodicAssessments.map((pa) => (
                  <div
                    key={pa.id}
                    className="p-3 rounded-xl bg-[#060A12] border border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-cyan-400">
                        {pa.assessmentId} · {pa.className}
                      </div>
                      <div className="font-bold text-white truncate">{pa.name}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => togglePublishAssessment(pa.id)}
                        className="px-2.5 py-1 rounded border border-white/15 font-mono text-[10px] text-slate-300"
                      >
                        {pa.published ? 'Ẩn' : 'Phát hành'}
                      </button>
                      <button
                        onClick={() => deletePeriodicAssessment(pa.id)}
                        className="p-1 text-rose-400 hover:bg-rose-500/10 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: QUESTION BUILDER & QUESTION BANK */}
      {tab === 'bank' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Builder Form */}
          <form
            onSubmit={handleSaveToBank}
            className="lg:col-span-5 rounded-2xl bg-[#0B1221] border border-cyan-500/30 p-5 space-y-3 h-fit"
          >
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" /> QUESTION BUILDER (9 FORMATS)
            </h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <select
                value={qLevel}
                onChange={(e) => {
                  const lv = e.target.value as EducationLevel;
                  setQLevel(lv);
                  if (lv !== 'CUSTOM') setQGrade(GRADES_BY_LEVEL[lv][0]);
                }}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
              >
                {EDUCATION_LEVEL_META.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.shortLabel}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={qGrade}
                onChange={(e) => setQGrade(e.target.value)}
                placeholder="Grade / Year"
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
              />
              <select
                value={qSubject}
                onChange={(e) => setQSubject(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
              >
                {allSubjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={qDiff}
                onChange={(e) => setQDiff(e.target.value as ExamDifficultyTier)}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
              >
                {DIFFICULTY_TIERS_META.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as ExamQuestionType)}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-cyan-300 font-bold"
              >
                {Object.entries(Q_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={5}
                max={100}
                value={qPoints}
                onChange={(e) => setQPoints(Number(e.target.value))}
                placeholder="Điểm"
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 font-mono text-white"
              />
            </div>

            <input
              type="text"
              value={qTopic}
              onChange={(e) => setQTopic(e.target.value)}
              placeholder="Chủ đề / Topic..."
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />
            <textarea
              rows={3}
              required
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="Nhập đề bài câu hỏi..."
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />

            {(qType === 'mcq' || qType === 'matching') && (
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400">
                  {qType === 'matching'
                    ? 'CẶP GHÉP (DẠNG: VẾ TRÁI | VẾ PHẢI)'
                    : '4 PHƯƠNG ÁN TRẮC NGHIỆM'}
                </div>
                {qOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) =>
                      setQOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                    }
                    className="w-full px-3 py-1.5 rounded bg-[#060A12] border border-white/15 text-xs text-white"
                  />
                ))}
              </div>
            )}

            {qType === 'numerical' ? (
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <input
                  type="text"
                  value={qNumeric}
                  onChange={(e) => setQNumeric(e.target.value)}
                  placeholder="Số đúng"
                  className="px-2.5 py-2 rounded bg-[#060A12] border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={qTolerance}
                  onChange={(e) => setQTolerance(e.target.value)}
                  placeholder="Sai số"
                  className="px-2.5 py-2 rounded bg-[#060A12] border border-white/15 text-white"
                />
                <input
                  type="text"
                  value={qUnit}
                  onChange={(e) => setQUnit(e.target.value)}
                  placeholder="Đơn vị"
                  className="px-2.5 py-2 rounded bg-[#060A12] border border-white/15 text-white"
                />
              </div>
            ) : qType !== 'matching' ? (
              <input
                type="text"
                value={qAnswer}
                onChange={(e) => setQAnswer(e.target.value)}
                placeholder={
                  qType === 'true_false'
                    ? 'TRUE hoặc FALSE'
                    : qType === 'essay' || qType === 'analysis' || qType === 'case_study'
                      ? 'Ý chính đáp án mẫu / Rubric...'
                      : 'Đáp án đúng chính xác...'
                }
                className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              />
            ) : null}

            {(qType === 'essay' || qType === 'analysis' || qType === 'case_study') && (
              <input
                type="text"
                value={qKeywords}
                onChange={(e) => setQKeywords(e.target.value)}
                placeholder="Từ khóa gợi ý (phân tách bằng dấu phẩy)"
                className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              />
            )}

            <input
              type="text"
              value={qExplain}
              onChange={(e) => setQExplain(e.target.value)}
              placeholder="Giải thích chi tiết sau khi chấm..."
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase"
            >
              LƯU VÀO QUESTION BANK
            </button>
          </form>

          {/* Bank List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-4 flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={qbSearch}
                onChange={(e) => setQbSearch(e.target.value)}
                placeholder="Tìm câu hỏi, chủ đề..."
                className="flex-1 min-w-[160px] px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              />
              <select
                value={qbLevelFilter}
                onChange={(e) => setQbLevelFilter(e.target.value as 'ALL' | EducationLevel)}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              >
                <option value="ALL">Mọi cấp học</option>
                {EDUCATION_LEVEL_META.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.shortLabel}
                  </option>
                ))}
              </select>
              <select
                value={qbSubjectFilter}
                onChange={(e) => setQbSubjectFilter(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
              >
                <option value="ALL">Mọi môn</option>
                {allSubjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowImportBank((v) => !v)}
                className="px-3 py-2 rounded-lg border border-cyan-500/35 text-cyan-300 text-xs font-mono flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" /> Import JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(state.questionBank, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'nexus_question_bank.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-3 py-2 rounded-lg border border-white/15 text-slate-300 text-xs font-mono flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </div>

            {showImportBank && (
              <div className="rounded-xl bg-[#0B1221] border border-cyan-500/35 p-4 space-y-2">
                <textarea
                  rows={4}
                  value={qbImportJson}
                  onChange={(e) => setQbImportJson(e.target.value)}
                  placeholder="Dán mảng JSON câu hỏi vào đây..."
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs font-mono text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = importQuestionBankJson(qbImportJson);
                    if (res.ok) {
                      setQbImportJson('');
                      setShowImportBank(false);
                    } else {
                      pushToast({ title: 'Lỗi Import JSON', subtitle: res.message, tone: 'crimson' });
                    }
                  }}
                  className="px-4 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold"
                >
                  XÁC NHẬN IMPORT
                </button>
              </div>
            )}

            <div className="space-y-3">
              {filteredBank.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#0B1221] border border-white/10 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-cyan-400">
                      {item.subject} · {item.grade} · {item.difficulty} · {Q_TYPE_LABELS[item.question.type]}
                    </span>
                    <span className="text-slate-400">{item.question.points} pts</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{item.question.prompt}</div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                    <span className="font-mono text-slate-500">Topic: {item.topic}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!exDraftQuestions.some((d) => d.id === item.question.id)) {
                            setExDraftQuestions((prev) => [...prev, item.question]);
                            pushToast({ title: 'Đã đưa câu hỏi vào Exam Draft', tone: 'cyan' });
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[11px]"
                      >
                        + Add to Exam
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateQuestionBankItem(item.id)}
                        className="p-1.5 text-slate-300 hover:text-cyan-300"
                        title="Nhân bản"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteQuestionBankItem(item.id)}
                        className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded"
                        title="Xóa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: GRADING SYSTEM */}
      {tab === 'grading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex gap-1.5">
              {(['ALL', 'SUBMITTED', 'GRADED'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setGradingFilter(f)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-bold border ${
                    gradingFilter === f
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-[#0B1221] text-slate-300 border-white/10'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {state.examSubmissions
                .filter((s) => (gradingFilter === 'ALL' ? true : s.status === gradingFilter))
                .map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => openSubmissionForGrading(sub)}
                    className={`w-full text-left p-4 rounded-xl border transition-all space-y-1.5 ${
                      activeSub?.id === sub.id
                        ? 'bg-amber-500/10 border-amber-400/60'
                        : 'bg-[#0B1221] border-white/10 hover:border-cyan-500/35'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-cyan-400">{sub.subject}</span>
                      <span
                        className={
                          sub.status === 'GRADED' ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'
                        }
                      >
                        {sub.status}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-white truncate">{sub.assessmentName}</div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>HV: {sub.studentName}</span>
                      <span className="font-mono font-bold text-white">{sub.totalScorePercent}%</span>
                    </div>
                  </button>
                ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {!activeSub ? (
              <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-10 text-center text-sm text-slate-400">
                Chọn một bài nộp bên trái để mở Giao diện Chấm điểm (Grading Interface).
              </div>
            ) : (
              <div className="rounded-2xl bg-[#0B1221] border border-amber-400/35 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeSub.studentAvatar}
                      alt={activeSub.studentName}
                      className="w-11 h-11 rounded-xl object-cover border border-cyan-500/40"
                    />
                    <div>
                      <div className="text-xs font-mono text-cyan-400">
                        {activeSub.assessmentName} · {activeSub.subject}
                      </div>
                      <h2 className="font-display text-lg font-bold text-white">
                        Bài làm của {activeSub.studentName}
                      </h2>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-2xl font-bold text-amber-400">
                      {activeSub.totalScorePercent}%
                    </div>
                    <div className="text-[11px] text-slate-400">Status: {activeSub.status}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  {activeSub.evaluations.map((ev, i) => {
                    const currentScore =
                      manualScores[ev.questionId] !== undefined
                        ? manualScores[ev.questionId]
                        : ev.earnedPoints;
                    return (
                      <div
                        key={ev.questionId}
                        className="p-4 rounded-xl bg-[#060A12] border border-white/10 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                          <span className="text-cyan-400">
                            Q{i + 1} · {Q_TYPE_LABELS[ev.type]}
                            {ev.needsManualGrading ? ' (Cần giảng viên chấm)' : ' (Auto-Graded)'}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400">Điểm:</span>
                            <input
                              type="number"
                              min={0}
                              max={ev.maxPoints}
                              step={0.5}
                              value={currentScore}
                              onChange={(e) =>
                                setManualScores((prev) => ({
                                  ...prev,
                                  [ev.questionId]: Number(e.target.value),
                                }))
                              }
                              className="w-20 px-2 py-1 rounded bg-[#0B1221] border border-amber-400/40 text-white text-center"
                            />
                            <span className="text-slate-400">/ {ev.maxPoints}</span>
                          </div>
                        </div>
                        <div className="text-sm font-semibold text-white">{ev.prompt}</div>
                        <div className="p-3 rounded-lg bg-white/5 text-xs text-slate-200 whitespace-pre-line">
                          <strong className="text-cyan-300 font-mono block mb-1">TRẢ LỜI HỌC VIÊN:</strong>
                          {ev.userAnswer}
                        </div>
                        <input
                          type="text"
                          value={qFeedback[ev.questionId] || ''}
                          onChange={(e) =>
                            setQFeedback((prev) => ({
                              ...prev,
                              [ev.questionId]: e.target.value,
                            }))
                          }
                          placeholder="Nhận xét riêng cho câu này..."
                          className="w-full px-3 py-1.5 rounded-lg bg-[#0B1221] border border-white/15 text-xs text-white"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-mono text-slate-400">
                    NHẬN XÉT TỔNG QUÁT CỦA GIẢNG VIÊN
                  </label>
                  <textarea
                    rows={2}
                    value={overallFb}
                    onChange={(e) => setOverallFb(e.target.value)}
                    placeholder="Ghi chú đánh giá tổng quan..."
                    className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      gradeSubmission(activeSub.id, {
                        manualScores,
                        questionFeedback: qFeedback,
                        overallFeedback: overallFb,
                        finalize: false,
                      })
                    }
                    className="px-4 py-2 rounded-lg border border-white/20 text-xs font-mono text-slate-200"
                  >
                    LƯU BẢN NHÁP
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      gradeSubmission(activeSub.id, {
                        manualScores,
                        questionFeedback: qFeedback,
                        overallFeedback: overallFb,
                        finalize: true,
                      })
                    }
                    className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-bold uppercase flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> XÁC NHẬN & TRẢ ĐIỂM
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">ĐIỂM TRUNG BÌNH TOÀN HỌC VIÊN</div>
              <div className="text-3xl font-mono font-bold text-cyan-300 mt-2">
                {Math.round(
                  state.students.reduce((a, s) => a + s.averageScore, 0) /
                    Math.max(1, state.students.length)
                )}
                %
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">TỶ LỆ HOÀN THÀNH KHÓA HỌC</div>
              <div className="text-3xl font-mono font-bold text-emerald-400 mt-2">
                {Math.round(
                  state.students.reduce((a, s) => a + s.trainingProgress, 0) /
                    Math.max(1, state.students.length)
                )}
                %
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
              <div className="text-xs font-mono text-slate-400">TỔNG BÀI THI ĐÃ NỘP</div>
              <div className="text-3xl font-mono font-bold text-amber-400 mt-2">
                {state.examSubmissions.length}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">
              THỐNG KÊ THEO LỚP HỌC
            </h2>
            <div className="space-y-3">
              {state.classes.map((cls) => {
                const members = state.students.filter((s) => s.classId === cls.id);
                const avg =
                  members.length > 0
                    ? Math.round(
                        members.reduce((a, m) => a + m.averageScore, 0) / members.length
                      )
                    : 0;
                return (
                  <div key={cls.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-white">
                        {cls.className} ({cls.subject}) · {members.length} HV
                      </span>
                      <span className="text-cyan-300 font-bold">{avg}% Avg</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div className="h-full bg-cyan-400" style={{ width: `${avg}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: TEACHER PROFILE & AVATAR SELECTION */}
      {tab === 'profile' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateTeacherProfile({
                name: tName.trim() || state.teacher.name,
                role: tRole.trim() || state.teacher.role,
                subject: tSubject.trim() || state.teacher.subject,
                description: tDesc.trim() || state.teacher.description,
              });
            }}
            className="rounded-2xl bg-[#0B1221] border border-amber-400/35 p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">
              TEACHER PROFILE CONFIGURATION
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-mono text-slate-400 mb-1">TEACHER NAME</label>
                <input
                  type="text"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-slate-400 mb-1">ROLE / TITLE</label>
                <input
                  type="text"
                  value={tRole}
                  onChange={(e) => setTRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block font-mono text-slate-400 mb-1">PRIMARY SUBJECT</label>
                <input
                  type="text"
                  value={tSubject}
                  onChange={(e) => setTSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-white"
                />
              </div>
            </div>
            <textarea
              rows={2}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#060A12] border border-white/15 text-xs text-white"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-bold uppercase"
            >
              LƯU HỒ SƠ GIẢNG VIÊN
            </button>
          </form>

          <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              TEACHER PERSONNEL & AVATAR SELECTION
            </h2>
            <CharacterSelectorPanel mode="teacher" />
          </div>
        </div>
      )}
    </div>
  );
};
