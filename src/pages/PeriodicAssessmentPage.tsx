import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  Play,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import { ExamTerminalModal } from '../components/ExamTerminalModal';
import {
  DeploymentSpec,
  TrainingDeploymentModal,
} from '../components/TrainingDeploymentModal';
import { useFirebase } from '../context/FirebaseContext';
import { useGame } from '../context/GameContext';
import {
  ExamConfigOptions,
  PeriodicAssessment,
  PeriodicExamType,
  PeriodicStatus,
  TrainingAttemptRecord,
} from '../types/game';

const EXAM_TYPE_LABELS: Record<PeriodicExamType, string> = {
  WEEKLY_TEST: 'WEEKLY TEST',
  MONTHLY_TEST: 'MONTHLY TEST',
  MIDTERM: 'MIDTERM',
  FINAL: 'FINAL',
  SEMESTER_ASSESSMENT: 'SEMESTER ASSESSMENT',
  CUSTOM_PERIODIC_TEST: 'CUSTOM PERIODIC TEST',
};

const STATUS_BADGE: Record<PeriodicStatus, string> = {
  SCHEDULED: 'text-blue-300 border-blue-500/40 bg-blue-500/10',
  AVAILABLE: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15',
  'IN PROGRESS': 'text-amber-300 border-amber-400/50 bg-amber-500/15',
  SUBMITTED: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10',
  GRADED: 'text-emerald-300 border-emerald-400/60 bg-emerald-500/20',
  EXPIRED: 'text-rose-300 border-rose-500/40 bg-rose-500/10',
};

export function computePeriodicStatus(
  pa: PeriodicAssessment,
  activeAssessmentId: string | undefined,
  submissions: Array<{ assessmentId: string; status: 'SUBMITTED' | 'GRADED' }>
): { status: PeriodicStatus; withinWindow: boolean } {
  if (activeAssessmentId === pa.id) {
    return { status: 'IN PROGRESS', withinWindow: true };
  }
  const latestSub = submissions[0];
  if (latestSub) {
    return {
      status: latestSub.status === 'GRADED' ? 'GRADED' : 'SUBMITTED',
      withinWindow: true,
    };
  }

  const now = Date.now();
  const startMs = new Date(`${pa.date}T${pa.startTime || '00:00'}:00`).getTime();
  const endMs = new Date(`${pa.endDate || pa.date}T${pa.endTime || '23:59'}:59`).getTime();

  if (pa.allowEarlyOrLate) {
    return { status: 'AVAILABLE', withinWindow: true };
  }
  if (!Number.isNaN(startMs) && now < startMs) {
    return { status: 'SCHEDULED', withinWindow: false };
  }
  if (!Number.isNaN(endMs) && now > endMs) {
    return { status: 'EXPIRED', withinWindow: false };
  }
  return { status: 'AVAILABLE', withinWindow: true };
}

interface PeriodicProps {
  embedded?: boolean;
}

export const PeriodicAssessmentPage: React.FC<PeriodicProps> = ({ embedded = false }) => {
  const { state, launchExamSession, pushToast } = useGame();
  const { cloudAssessments } = useFirebase();
  const [subTab, setSubTab] = useState<'list' | 'calendar' | 'records' | 'performance'>('list');
  const [typeFilter, setTypeFilter] = useState<'ALL' | PeriodicExamType>('ALL');
  const [selectedPA, setSelectedPA] = useState<PeriodicAssessment | null>(null);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(() =>
    Boolean(state.activeTrainingExam?.assessmentId)
  );
  const [debriefRecord, setDebriefRecord] = useState<TrainingAttemptRecord | null>(null);

  const publishedAssessments = useMemo(() => {
    const map = new Map<string, PeriodicAssessment>();
    for (const pa of state.periodicAssessments) {
      if (pa.published) map.set(pa.id, pa);
    }
    for (const cpa of cloudAssessments) {
      if (cpa.published && !map.has(cpa.id)) {
        map.set(cpa.id, cpa);
      }
    }
    return Array.from(map.values());
  }, [cloudAssessments, state.periodicAssessments]);

  const entries = useMemo(() => {
    return publishedAssessments
      .filter((p) => (typeFilter === 'ALL' ? true : p.examType === typeFilter))
      .map((pa) => {
        const playerSubs = state.examSubmissions.filter(
          (s) => s.assessmentId === pa.id && s.studentId === 'stu_player'
        );
        const { status, withinWindow } = computePeriodicStatus(
          pa,
          state.activeTrainingExam?.assessmentId,
          playerSubs
        );
        return {
          pa,
          status,
          withinWindow,
          attemptsUsed: playerSubs.length,
          latestSub: playerSubs[0] || null,
        };
      });
  }, [publishedAssessments, state.activeTrainingExam?.assessmentId, state.examSubmissions, typeFilter]);

  const periodicRecords = useMemo(
    () => state.trainingRecords.filter((r) => Boolean(r.assessmentId)),
    [state.trainingRecords]
  );

  const deploymentSpec: DeploymentSpec | null = useMemo(() => {
    if (!selectedPA) return null;
    const attemptsUsed = state.examSubmissions.filter(
      (s) => s.assessmentId === selectedPA.id && s.studentId === 'stu_player'
    ).length;
    return {
      id: selectedPA.id,
      code: selectedPA.assessmentId,
      title: selectedPA.name,
      subject: selectedPA.subject,
      classification: EXAM_TYPE_LABELS[selectedPA.examType],
      difficulty: selectedPA.difficulty,
      description: selectedPA.instructions,
      educationLevel: selectedPA.educationLevel,
      grade: selectedPA.grade,
      className: selectedPA.className,
      examType: selectedPA.examType,
      scheduleWindow: `${selectedPA.date} ${selectedPA.startTime} → ${selectedPA.endDate} ${selectedPA.endTime}`,
      attemptsUsed,
      attemptLimit: selectedPA.attemptLimit,
      teacherName: selectedPA.teacherName,
      totalAvailableQuestions: selectedPA.questions.length,
      rewardExp: 110,
      rewardCredits: 140,
      rewardRp: 32,
      instructions: [
        selectedPA.instructions,
        'Không thoát khỏi khung giờ kiểm tra khi đồng hồ đếm ngược đang chạy.',
        'Các câu hỏi trắc nghiệm và số được chấm tự động; câu tự luận/Case Study được gửi cho Giảng viên.',
      ],
      rules: [
        'Cấu hình bài thi định kỳ được khóa cố định theo thiết lập của Giảng viên.',
        `Giới hạn số lần làm bài: ${selectedPA.attemptLimit} lần.`,
        'Hệ thống tự động nộp bài khi hết thời gian quy định.',
      ],
      defaultConfig: {
        timeLimitMinutes: selectedPA.durationMinutes,
        questionCount: selectedPA.questions.length,
        passingScore: selectedPA.passingScore,
        randomOrder: false,
        allowPrevious: true,
        allowFlag: true,
        autoSubmit: true,
        showResultsAfterSubmission: true,
        lockedByTeacher: true,
      },
    };
  }, [selectedPA, state.examSubmissions]);

  const handleOpenAuthorization = (entry: (typeof entries)[number]) => {
    if (state.activeTrainingExam?.assessmentId === entry.pa.id) {
      setTerminalOpen(true);
      return;
    }
    if (!entry.withinWindow) {
      pushToast({
        title: entry.status === 'SCHEDULED' ? 'CHƯA TỚI GIỜ THI' : 'ĐÃ QUÁ HẠN NỘP BÀI',
        subtitle: `Khung giờ: ${entry.pa.date} ${entry.pa.startTime} → ${entry.pa.endDate} ${entry.pa.endTime}`,
        tone: 'crimson',
      });
      return;
    }
    if (entry.attemptsUsed >= entry.pa.attemptLimit) {
      pushToast({
        title: 'ĐÃ HẾT LƯỢT LÀM BÀI',
        subtitle: `Bạn đã sử dụng ${entry.attemptsUsed}/${entry.pa.attemptLimit} lượt cho phép.`,
        tone: 'amber',
      });
      return;
    }
    setSelectedPA(entry.pa);
  };

  const handleStartAuthorizedExam = (cfg: ExamConfigOptions) => {
    if (!selectedPA) return;
    const ok = launchExamSession({
      programId: selectedPA.id,
      assessmentId: selectedPA.id,
      titleOverride: selectedPA.name,
      trainingIdOverride: selectedPA.assessmentId,
      subjectOverride: selectedPA.subject,
      educationLevel: selectedPA.educationLevel,
      grade: selectedPA.grade,
      className: selectedPA.className,
      trainingType: selectedPA.examType,
      difficultyOverride: selectedPA.difficulty,
      examConfig: cfg,
      questions: selectedPA.questions,
    });
    if (ok) {
      setSelectedPA(null);
      setTerminalOpen(true);
    }
  };

  const avgPeriodic =
    periodicRecords.length > 0
      ? Math.round(
          periodicRecords.reduce((a, r) => a + r.scorePercent, 0) / periodicRecords.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {!embedded && (
        <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-cyan-400 flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>NEXUS SCHEDULED EVALUATION // OFFICIAL ASSESSMENTS</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              PERIODIC ASSESSMENT CENTER
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Kiểm tra định kỳ tuần, tháng, giữa kỳ và cuối kỳ do Giảng viên giao theo từng lớp và cấp học.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
              <div className="text-[10px] text-slate-400">ACTIVE EXAMS</div>
              <div className="text-lg font-bold text-cyan-300 tabular-nums">
                {entries.filter((e) => e.status === 'AVAILABLE' || e.status === 'IN PROGRESS').length}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
              <div className="text-[10px] text-slate-400">COMPLETED</div>
              <div className="text-lg font-bold text-emerald-400 tabular-nums">
                {periodicRecords.length}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-[#060A12] border border-white/10">
              <div className="text-[10px] text-slate-400">AVG SCORE</div>
              <div className="text-lg font-bold text-amber-400 tabular-nums">
                {avgPeriodic}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'list' as const, label: 'UPCOMING & ACTIVE', icon: FileCheck2 },
            { id: 'calendar' as const, label: 'EXAM CALENDAR', icon: Calendar },
            { id: 'records' as const, label: 'EXAM RECORDS', icon: CheckCircle2 },
            { id: 'performance' as const, label: 'PERFORMANCE', icon: BarChart3 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold tracking-wider flex items-center gap-1.5 border ${
                  subTab === t.id
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-[#0B1221] text-slate-300 border-white/10 hover:border-cyan-500/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {subTab === 'list' && (
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'ALL' | PeriodicExamType)}
            className="px-3 py-2 rounded-lg bg-[#0B1221] border border-white/15 text-xs font-mono text-slate-200"
          >
            <option value="ALL">Tất cả loại kỳ thi</option>
            {Object.entries(EXAM_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* TAB 1: EXAM LIST */}
      {subTab === 'list' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {entries.length === 0 ? (
            <div className="lg:col-span-2 rounded-2xl bg-[#0B1221] border border-white/10 p-10 text-center text-sm text-slate-400">
              Chưa có bài kiểm tra định kỳ nào được phát hành trong bộ lọc hiện tại.
            </div>
          ) : (
            entries.map((entry) => {
              const { pa, status, attemptsUsed, latestSub, withinWindow } = entry;
              return (
                <div
                  key={pa.id}
                  className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono text-cyan-400 font-bold">
                        {pa.assessmentId} · {EXAM_TYPE_LABELS[pa.examType]}
                      </span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border ${STATUS_BADGE[status]}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-lg font-bold text-white">
                        {pa.name}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">{pa.instructions}</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2.5">
                        <div className="text-[10px] text-slate-500">SUBJECT</div>
                        <div className="text-slate-100 font-bold truncate">{pa.subject}</div>
                      </div>
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2.5">
                        <div className="text-[10px] text-slate-500">CLASS / GRADE</div>
                        <div className="text-amber-300 font-bold truncate">{pa.className}</div>
                      </div>
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2.5">
                        <div className="text-[10px] text-slate-500">DURATION</div>
                        <div className="text-cyan-300 font-bold tabular-nums">{pa.durationMinutes} Phút</div>
                      </div>
                      <div className="rounded-lg bg-[#060A12] border border-white/10 p-2.5">
                        <div className="text-[10px] text-slate-500">QUESTIONS</div>
                        <div className="text-white font-bold tabular-nums">{pa.questions.length} Câu</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        {pa.date} {pa.startTime} → {pa.endDate} {pa.endTime}
                      </span>
                      <span>
                        Lượt thi: <strong className="text-white">{attemptsUsed}/{pa.attemptLimit}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={pa.teacherAvatar}
                        alt={pa.teacherName}
                        className="w-7 h-7 rounded-lg object-cover border border-cyan-500/40"
                      />
                      <div className="text-[11px] font-mono">
                        <div className="text-slate-200 font-semibold">{pa.teacherName}</div>
                        <div className="text-slate-500">Chuẩn đạt ≥ {pa.passingScore}%</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {latestSub && (
                        <span className="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/30">
                          {latestSub.totalScorePercent}% ({latestSub.status})
                        </span>
                      )}
                      <button
                        onClick={() => handleOpenAuthorization(entry)}
                        disabled={
                          (!withinWindow && status !== 'IN PROGRESS') ||
                          (attemptsUsed >= pa.attemptLimit && status !== 'IN PROGRESS')
                        }
                        className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase flex items-center gap-1.5"
                      >
                        {status === 'IN PROGRESS' ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>RESUME EXAM</span>
                          </>
                        ) : !withinWindow ? (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>{status}</span>
                          </>
                        ) : attemptsUsed >= pa.attemptLimit ? (
                          <span>HẾT LƯỢT THI</span>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>START EXAM</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: EXAM CALENDAR */}
      {subTab === 'calendar' && (
        <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-white">
              EXAM CALENDAR & SCHEDULE
            </span>
            <span className="text-xs font-mono text-cyan-400">
              {entries.length} LỊCH THI ĐÃ LÊN LỊCH
            </span>
          </div>
          <div className="divide-y divide-white/5">
            {entries.map((entry) => (
              <div
                key={entry.pa.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02]"
              >
                <div className="flex items-start gap-3">
                  <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-center font-mono shrink-0">
                    <div className="text-[10px] text-cyan-400">{entry.pa.date.slice(0, 7)}</div>
                    <div className="text-lg font-bold text-white leading-none mt-0.5">
                      {entry.pa.date.slice(8, 10)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-cyan-400">
                      {entry.pa.date} · {entry.pa.startTime} – {entry.pa.endTime} · {entry.pa.className}
                    </div>
                    <div className="font-display text-base font-bold text-white">
                      {entry.pa.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      Môn: {entry.pa.subject} · {entry.pa.durationMinutes} phút · {entry.pa.questions.length} câu
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded border ${STATUS_BADGE[entry.status]}`}
                  >
                    {entry.status}
                  </span>
                  {entry.withinWindow && entry.attemptsUsed < entry.pa.attemptLimit && (
                    <button
                      onClick={() => handleOpenAuthorization(entry)}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-display text-xs font-bold uppercase"
                    >
                      OPEN
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EXAM RECORDS */}
      {subTab === 'records' && (
        <div className="space-y-3">
          {periodicRecords.length === 0 ? (
            <div className="rounded-2xl bg-[#0B1221] border border-white/10 p-8 text-center text-sm text-slate-400">
              Bạn chưa hoàn thành bài kiểm tra định kỳ nào. Hãy tham gia bài thi ở tab Upcoming & Active.
            </div>
          ) : (
            periodicRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl bg-[#0B1221] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono text-cyan-400">
                    {rec.trainingId} · {rec.subject} {rec.className ? `· ${rec.className}` : ''}
                  </div>
                  <div className="font-display text-base font-bold text-white">
                    {rec.programName}
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    Nộp lúc: {new Date(rec.completedAt).toLocaleString()} · {rec.earnedPoints}/{rec.maxPoints} điểm
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-lg font-bold ${
                      rec.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {rec.scorePercent}%
                  </span>
                  <button
                    onClick={() => setDebriefRecord(rec)}
                    className="px-3.5 py-1.5 rounded-lg border border-cyan-500/40 text-cyan-300 text-xs font-mono hover:bg-cyan-500/10"
                  >
                    XEM BÀI LÀM
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: PERFORMANCE */}
      {subTab === 'performance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
            <div className="text-xs font-mono text-slate-400">TỔNG SỐ KỲ THI ĐÃ NỘP</div>
            <div className="text-3xl font-mono font-bold text-white mt-2">
              {periodicRecords.length}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
            <div className="text-xs font-mono text-slate-400">TỶ LỆ ĐẠT KỲ THI ĐỊNH KỲ</div>
            <div className="text-3xl font-mono font-bold text-emerald-400 mt-2">
              {periodicRecords.length > 0
                ? Math.round(
                    (periodicRecords.filter((r) => r.passed).length / periodicRecords.length) * 100
                  )
                : 0}
              %
            </div>
          </div>
          <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/25 p-5">
            <div className="text-xs font-mono text-slate-400">ĐIỂM TRUNG BÌNH ĐỊNH KỲ</div>
            <div className="text-3xl font-mono font-bold text-amber-400 mt-2">{avgPeriodic}%</div>
          </div>
          <div className="md:col-span-3 rounded-2xl bg-[#0B1221] border border-white/10 p-5 flex items-center gap-3 text-xs text-slate-300">
            <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>
              Điểm số các câu tự luận / Case Study được Giảng viên cập nhật trực tiếp từ Teacher Grading Center sẽ tự động đồng bộ về bảng thành tích của bạn.
            </span>
          </div>
        </div>
      )}

      {/* Exam Authorization Modal */}
      <TrainingDeploymentModal
        spec={deploymentSpec}
        hasActiveDifferentExam={Boolean(
          state.activeTrainingExam && state.activeTrainingExam.assessmentId !== selectedPA?.id
        )}
        onCancel={() => setSelectedPA(null)}
        onInitiate={handleStartAuthorizedExam}
      />

      {/* Exam Terminal & Debrief */}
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
