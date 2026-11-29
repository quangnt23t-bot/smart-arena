import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LogOut,
  Send,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ExamQuestion,
  ExamQuestionType,
  TrainingAttemptRecord,
} from '../types/game';
import { countWords } from '../utils/examGrader';
import { ExamDiagram } from './ExamDiagram';

const QUESTION_TYPE_LABELS: Record<ExamQuestionType, string> = {
  mcq: 'MULTIPLE CHOICE',
  short_answer: 'SHORT ANSWER',
  essay: 'ESSAY',
  numerical: 'NUMERICAL',
  true_false: 'TRUE OR FALSE',
  matching: 'MATCHING',
  fill_blank: 'FILL IN THE BLANK',
  analysis: 'ANALYSIS',
  case_study: 'CASE STUDY',
};

interface Props {
  isOpen: boolean;
  onCloseTerminal: () => void;
  debriefRecord: TrainingAttemptRecord | null;
  onClearDebrief: () => void;
  onFinishedSubmit: (rec: TrainingAttemptRecord) => void;
}

export const ExamTerminalModal: React.FC<Props> = ({
  isOpen,
  onCloseTerminal,
  debriefRecord,
  onClearDebrief,
  onFinishedSubmit,
}) => {
  const {
    state,
    updateActiveExamAnswer,
    toggleActiveExamFlag,
    setActiveExamIndex,
    submitTrainingExam,
  } = useGame();

  const activeExam = state.activeTrainingExam;
  const program = useMemo(
    () => state.trainingPrograms.find((p) => p.id === activeExam?.programId) || null,
    [activeExam?.programId, state.trainingPrograms]
  );

  const questions: ExamQuestion[] = useMemo(() => {
    if (!activeExam) return [];
    if (activeExam.questionsSnapshot && activeExam.questionsSnapshot.length > 0) {
      return activeExam.questionsSnapshot;
    }
    return program?.questions || [];
  }, [activeExam, program]);

  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const isUntimed = Boolean(activeExam && activeExam.endsAt === 0);

  // Sync live countdown from persisted endsAt timestamp
  useEffect(() => {
    if (!isOpen || !activeExam || debriefRecord || isUntimed) return;
    const sync = () => {
      const rem = Math.max(0, Math.floor((activeExam.endsAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0 && activeExam.examConfig?.autoSubmit !== false) {
        const result = submitTrainingExam();
        if (result) onFinishedSubmit(result);
      }
    };
    sync();
    const id = setInterval(sync, 1000);
    return () => clearInterval(id);
  }, [activeExam, debriefRecord, isOpen, isUntimed, onFinishedSubmit, submitTrainingExam]);

  if (!isOpen && !debriefRecord) return null;

  // POST-EXAM DEBRIEF VIEW (Shown ONLY after submission)
  if (debriefRecord) {
    const showDetails = debriefRecord.showResultsAfterSubmission !== false;
    return (
      <div className="fixed inset-0 z-50 bg-[#050912] text-slate-100 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-6">
          {/* Debrief Header */}
          <div
            className={`rounded-2xl p-6 border ${
              debriefRecord.passed
                ? 'bg-emerald-500/10 border-emerald-400/50'
                : 'bg-rose-500/10 border-rose-400/50'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono tracking-widest uppercase text-cyan-400">
                  NEXUS POST-ASSESSMENT DEBRIEF // {debriefRecord.trainingId}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  {debriefRecord.passed ? 'ASSESSMENT PASSED' : 'ASSESSMENT COMPLETED'} —{' '}
                  {debriefRecord.programName}
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  Subject: {debriefRecord.subject} · Difficulty: {debriefRecord.difficulty}
                  {debriefRecord.grade ? ` · ${debriefRecord.grade}` : ''}
                  {debriefRecord.className ? ` · ${debriefRecord.className}` : ''} · Thời gian:{' '}
                  {Math.floor(debriefRecord.durationSeconds / 60)}m{' '}
                  {debriefRecord.durationSeconds % 60}s
                </p>
              </div>

              <div className="text-left md:text-right font-mono">
                <div
                  className={`text-4xl font-bold tabular-nums ${
                    debriefRecord.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {debriefRecord.scorePercent}%
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  {debriefRecord.earnedPoints} / {debriefRecord.maxPoints} pts (Chuẩn:{' '}
                  {debriefRecord.passingScore}%)
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-mono text-cyan-300">
                REWARDS GRANTED: +{debriefRecord.expEarned} EXP · +
                {debriefRecord.creditsEarned} Credits · +{debriefRecord.rpEarned} RP
              </div>
              <button
                onClick={onClearDebrief}
                className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase"
              >
                RETURN TO ACADEMY
              </button>
            </div>
          </div>

          {!showDetails ? (
            <div className="rounded-xl bg-[#0B1221] border border-cyan-500/30 p-6 text-center space-y-2">
              <div className="font-display text-lg font-bold text-white">
                BÀI THI ĐÃ ĐƯỢC GHI NHẬN & NỘP THÀNH CÔNG
              </div>
              <p className="text-xs text-slate-400">
                Giảng viên phụ trách đã bật chế độ ẩn đáp án chi tiết sau khi nộp. Kết quả chính thức sẽ hiển thị trong mục Records / Grading.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-400">
                CHẤM ĐIỂM & GIẢI TRÌNH CHI TIẾT ({debriefRecord.evaluations.length} CÂU)
              </h2>
              {debriefRecord.evaluations.map((ev, idx) => (
                <div
                  key={ev.questionId}
                  className={`rounded-xl p-5 border space-y-3 ${
                    ev.needsManualGrading
                      ? 'bg-[#0B1221] border-amber-500/40'
                      : ev.isCorrect
                        ? 'bg-[#0B1221] border-emerald-500/30'
                        : 'bg-[#0B1221] border-rose-500/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {ev.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span className="text-xs font-mono text-cyan-400">
                        Q{String(idx + 1).padStart(2, '0')} · {QUESTION_TYPE_LABELS[ev.type]}
                      </span>
                      {ev.needsManualGrading && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300">
                          ĐIỂM TẠM TÍNH / CHỜ GIẢNG VIÊN DUYỆT
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                      {ev.earnedPoints} / {ev.maxPoints} pts
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-white">{ev.prompt}</div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-[#060A12] border border-white/10 p-3">
                      <div className="font-mono text-[10px] text-slate-400 mb-1">
                        CÂU TRẢ LỜI CỦA BẠN
                      </div>
                      <div className="text-slate-200 whitespace-pre-line">
                        {ev.userAnswer}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#060A12] border border-emerald-500/25 p-3">
                      <div className="font-mono text-[10px] text-emerald-400 mb-1">
                        ĐÁP ÁN / CHUẨN ĐÁNH GIÁ
                      </div>
                      <div className="text-emerald-200 whitespace-pre-line">
                        {ev.expectedDisplay}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 bg-white/5 rounded-lg p-3 space-y-1">
                    <div className="font-mono text-cyan-300">{ev.feedback}</div>
                    <div className="text-slate-400">Giải thích: {ev.explanation}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!activeExam || questions.length === 0) return null;

  const idx = Math.min(activeExam.currentIndex, Math.max(0, questions.length - 1));
  const currentQ: ExamQuestion = questions[idx];
  const answeredCount = questions.filter(
    (q) => (activeExam.answers[q.id] || '').trim().length > 0
  ).length;
  const progressPct = Math.round((answeredCount / Math.max(1, questions.length)) * 100);
  const currentVal = activeExam.answers[currentQ.id] || '';
  const isFlagged = activeExam.flaggedIds.includes(currentQ.id);
  const allowPrevious = activeExam.examConfig?.allowPrevious !== false;
  const allowFlag = activeExam.examConfig?.allowFlag !== false;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const lowTime = !isUntimed && secondsLeft <= 60;

  const displayTitle = activeExam.titleOverride || program?.name || 'NEXUS ASSESSMENT';
  const displayCode = activeExam.trainingIdOverride || program?.trainingId || 'TRN-000';
  const displaySubject = activeExam.subjectOverride || program?.subject || 'General';
  const displayDiff = activeExam.difficultyOverride || program?.difficulty || 'NORMAL';

  const handleConfirmSubmit = () => {
    const res = submitTrainingExam();
    setConfirmSubmit(false);
    if (res) onFinishedSubmit(res);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050912] text-slate-100 flex flex-col">
      {/* TESTING TERMINAL HEADER */}
      <header className="px-4 sm:px-6 py-3 bg-[#080F1E] border-b border-cyan-500/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
            <Terminal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-cyan-400">
              <span className="font-bold">{activeExam.assessmentId ? 'PERIODIC ASSESSMENT' : 'NEXUS TRAINING SYSTEM'}</span>
              <span>·</span>
              <span>{displayCode}</span>
              <span>·</span>
              <span>{displaySubject}</span>
              {activeExam.grade && (
                <>
                  <span>·</span>
                  <span>{activeExam.grade}</span>
                </>
              )}
              {activeExam.className && (
                <>
                  <span>·</span>
                  <span className="text-emerald-300">{activeExam.className}</span>
                </>
              )}
              <span>·</span>
              <span className="text-amber-300">{displayDiff}</span>
            </div>
            <div className="font-display text-sm sm:text-base font-bold text-white truncate">
              {displayTitle}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          {/* Question Number */}
          <div className="text-xs font-mono">
            <span className="text-slate-400">QUESTION </span>
            <span className="text-white font-bold tabular-nums">
              {String(idx + 1).padStart(2, '0')}/{String(questions.length).padStart(2, '0')}
            </span>
          </div>

          {/* Progress */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-mono text-cyan-300 tabular-nums">
              {answeredCount}/{questions.length}
            </span>
          </div>

          {/* Countdown Timer */}
          <div
            className={`px-3 py-1.5 rounded-lg border font-mono text-sm font-bold flex items-center gap-2 tabular-nums ${
              isUntimed
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                : lowTime
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
                  : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{isUntimed ? 'PRACTICE' : timeFormatted}</span>
          </div>

          {/* Minimize */}
          <button
            onClick={onCloseTerminal}
            className="px-3 py-1.5 rounded-lg border border-slate-600 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5"
            title="Lưu tiến trình và thu gọn Terminal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">MINIMIZE</span>
          </button>
        </div>
      </header>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: QUESTION NAVIGATOR */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-xl bg-[#0A1120] border border-cyan-500/20 p-4 space-y-3">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                QUESTION MATRIX
              </div>
              <div className="grid grid-cols-5 lg:grid-cols-4 gap-2">
                {questions.map((q, qIndex) => {
                  const hasAns = (activeExam.answers[q.id] || '').trim().length > 0;
                  const flagged = activeExam.flaggedIds.includes(q.id);
                  const isCurrent = qIndex === idx;
                  const lockedBack = !allowPrevious && qIndex < idx;
                  return (
                    <button
                      key={q.id}
                      disabled={lockedBack}
                      onClick={() => setActiveExamIndex(qIndex)}
                      className={`relative h-10 rounded-lg font-mono text-xs font-bold border transition-all disabled:opacity-35 ${
                        isCurrent
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                          : hasAns
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : 'bg-[#060A12] text-slate-400 border-white/10 hover:border-cyan-500/40'
                      }`}
                    >
                      {String(qIndex + 1).padStart(2, '0')}
                      {flagged && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-2 border-t border-white/10">
                <div className="flex justify-between">
                  <span>Đã trả lời:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    {answeredCount}/{questions.length}
                  </span>
                </div>
                {allowFlag && (
                  <div className="flex justify-between">
                    <span>Đánh dấu xem lại:</span>
                    <span className="text-amber-400 font-bold tabular-nums">
                      {activeExam.flaggedIds.length}
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={() => setConfirmSubmit(true)}
                className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                SUBMIT ASSESSMENT
              </button>
            </div>

            <div className="rounded-xl bg-[#0A1120] border border-white/10 p-4 text-[11px] font-mono text-slate-400 space-y-1.5">
              <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> EXAM SECURITY ACTIVE
              </div>
              <p>
                Chế độ sát hạch đang khóa đáp án và lời giải. Toàn bộ dữ liệu nhập được tự động lưu liên tục.
              </p>
            </div>
          </aside>

          {/* RIGHT: QUESTION PANEL + ANSWER PANEL */}
          <main className="lg:col-span-9 space-y-5">
            {/* QUESTION PANEL */}
            <section className="rounded-2xl bg-[#0A1120] border border-cyan-500/30 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold">
                    {QUESTION_TYPE_LABELS[currentQ.type]}
                  </span>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    WEIGHT: {currentQ.points} PTS
                  </span>
                </div>

                {allowFlag && (
                  <button
                    onClick={() => toggleActiveExamFlag(currentQ.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                      isFlagged
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-[#060A12] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{isFlagged ? 'Đã gắn cờ xem lại' : 'Gắn cờ xem lại'}</span>
                  </button>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                {currentQ.prompt}
              </h2>

              {currentQ.supportingInfo && (
                <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/25 p-3.5 text-xs text-cyan-200 leading-relaxed">
                  <span className="font-mono font-bold text-cyan-400 mr-2">
                    SUPPORTING INFO:
                  </span>
                  {currentQ.supportingInfo}
                </div>
              )}

              {currentQ.imageUrl && (
                <div className="rounded-xl overflow-hidden border border-cyan-500/25 bg-[#050912]">
                  <img
                    src={currentQ.imageUrl}
                    alt="Tactical Assessment Visual"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 object-cover"
                  />
                </div>
              )}

              {currentQ.diagramType && <ExamDiagram type={currentQ.diagramType} />}

              {currentQ.dataTable && (
                <div className="rounded-xl bg-[#050912] border border-cyan-500/25 overflow-hidden">
                  <div className="px-4 py-2 bg-cyan-500/10 border-b border-cyan-500/20 text-[11px] font-mono font-bold text-cyan-300">
                    DATA TABLE // {currentQ.dataTable.title}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          {currentQ.dataTable.headers.map((h) => (
                            <th key={h} className="py-2.5 px-4">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {currentQ.dataTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="py-2.5 px-4 text-slate-200 tabular-nums">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>

            {/* ANSWER PANEL */}
            <section className="rounded-2xl bg-[#0A1120] border border-cyan-500/30 p-5 sm:p-6 space-y-4">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                ANSWER INPUT TERMINAL // {QUESTION_TYPE_LABELS[currentQ.type]}
              </div>

              {currentQ.type === 'mcq' && currentQ.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ.options.map((opt, oIdx) => {
                    const selected = currentVal === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => updateActiveExamAnswer(currentQ.id, opt)}
                        className={`p-4 rounded-xl border text-left text-sm transition-all flex items-start gap-3 ${
                          selected
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : 'bg-[#060A12] border-white/10 text-slate-300 hover:border-cyan-500/40'
                        }`}
                      >
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/10 text-cyan-300 shrink-0">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'true_false' && (
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  {['TRUE', 'FALSE'].map((choice) => {
                    const selected = currentVal === choice;
                    return (
                      <button
                        key={choice}
                        onClick={() => updateActiveExamAnswer(currentQ.id, choice)}
                        className={`py-4 px-5 rounded-xl border font-display text-sm font-bold tracking-wider transition-all ${
                          selected
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                            : 'bg-[#060A12] border-white/15 text-slate-200 hover:border-cyan-400/50'
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'numerical' && (
                <div className="max-w-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={currentVal}
                      onChange={(e) => updateActiveExamAnswer(currentQ.id, e.target.value)}
                      placeholder="Nhập giá trị số (VD: 14 hoặc 0.7225)"
                      className="flex-1 px-4 py-3 rounded-xl bg-[#060A12] border border-cyan-500/35 text-white font-mono text-base focus:outline-none focus:border-cyan-400"
                    />
                    {currentQ.unit && (
                      <span className="px-3 py-3 rounded-xl bg-[#060A12] border border-white/15 font-mono text-sm text-cyan-300">
                        {currentQ.unit}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    Sử dụng dấu chấm (.) cho số thập phân. Không nhập đơn vị vào ô số.
                  </div>
                </div>
              )}

              {(currentQ.type === 'short_answer' || currentQ.type === 'fill_blank') && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={currentVal}
                    onChange={(e) => updateActiveExamAnswer(currentQ.id, e.target.value)}
                    placeholder={
                      currentQ.type === 'fill_blank'
                        ? 'Nhập từ hoặc cụm từ còn thiếu vào chỗ trống...'
                        : 'Nhập câu trả lời ngắn gọn, chính xác...'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#060A12] border border-cyan-500/35 text-white text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
              )}

              {currentQ.type === 'matching' && currentQ.matchingPairs && (
                <MatchingMatrixInput
                  pairs={currentQ.matchingPairs}
                  valueJson={currentVal}
                  onChange={(json) => updateActiveExamAnswer(currentQ.id, json)}
                />
              )}

              {(currentQ.type === 'essay' || currentQ.type === 'analysis' || currentQ.type === 'case_study') && (
                <div className="space-y-2.5">
                  {(currentQ.type === 'analysis' || currentQ.type === 'case_study') && (
                    <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-3">
                      {currentQ.type === 'case_study'
                        ? 'HƯỚNG DẪN CASE STUDY: Xác định nguyên nhân gốc rễ từ dữ liệu thực tế và đề xuất phương án xử lý khả thi.'
                        : 'HƯỚNG DẪN PHÂN TÍCH: Nêu rõ (1) Kết luận cốt lõi, (2) Bằng chứng số liệu hoặc nguyên lý, (3) Đề xuất xử lý.'}
                    </div>
                  )}
                  <textarea
                    rows={6}
                    value={currentVal}
                    onChange={(e) => updateActiveExamAnswer(currentQ.id, e.target.value)}
                    placeholder={
                      currentQ.type === 'essay'
                        ? 'Trình bày bài luận phân tích chi tiết của bạn tại đây...'
                        : 'Nhập phân tích tình huống và giải pháp đề xuất...'
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#060A12] border border-cyan-500/35 text-white text-sm leading-relaxed focus:outline-none focus:border-cyan-400"
                  />
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">
                      Khuyến nghị tối thiểu: {currentQ.minWords || 20} từ
                    </span>
                    <span
                      className={`tabular-nums font-bold ${
                        countWords(currentVal) >= (currentQ.minWords || 20)
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {countWords(currentVal)} từ
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  disabled={idx === 0 || !allowPrevious}
                  onClick={() => setActiveExamIndex(idx - 1)}
                  className="px-4 py-2 rounded-lg border border-white/15 text-xs font-mono text-slate-300 hover:text-white disabled:opacity-35 flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Câu trước
                </button>

                {idx + 1 < questions.length ? (
                  <button
                    onClick={() => setActiveExamIndex(idx + 1)}
                    className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase flex items-center gap-1.5"
                  >
                    <span>Câu tiếp theo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmSubmit(true)}
                    className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Hoàn tất & Nộp bài</span>
                  </button>
                )}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Confirm Submit Overlay */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1221] border border-cyan-400/50 p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-display text-base font-bold">
              <AlertCircle className="w-5 h-5" />
              <span>XÁC NHẬN NỘP BÀI KIỂM TRA</span>
            </div>
            <p className="text-sm text-slate-300">
              Bạn đã hoàn thành{' '}
              <span className="font-mono font-bold text-cyan-300">
                {answeredCount}/{questions.length}
              </span>{' '}
              câu hỏi. Sau khi nộp, hệ thống sẽ chấm điểm và lưu vào hồ sơ năng lực.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setConfirmSubmit(false)}
                className="px-4 py-2 rounded-lg border border-slate-600 text-xs font-mono text-slate-300"
              >
                TIẾP TỤC LÀM BÀI
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-bold uppercase"
              >
                XÁC NHẬN NỘP BÀI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MatchingMatrixInput: React.FC<{
  pairs: NonNullable<ExamQuestion['matchingPairs']>;
  valueJson: string;
  onChange: (json: string) => void;
}> = ({ pairs, valueJson, onChange }) => {
  const currentMap = useMemo(() => {
    try {
      return JSON.parse(valueJson) as Record<string, string>;
    } catch {
      return {};
    }
  }, [valueJson]);

  const rightOptions = useMemo(() => {
    return [...pairs.map((p) => p.right)].sort((a, b) => a.localeCompare(b));
  }, [pairs]);

  const handleSelect = (pairId: string, rightVal: string) => {
    const next = { ...currentMap, [pairId]: rightVal };
    onChange(JSON.stringify(next));
  };

  return (
    <div className="space-y-3">
      {pairs.map((p, i) => (
        <div
          key={p.id}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-[#060A12] border border-white/10"
        >
          <div className="md:col-span-5 text-sm font-semibold text-white flex items-center gap-2">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
              {i + 1}
            </span>
            <span>{p.left}</span>
          </div>
          <div className="md:col-span-7">
            <select
              value={currentMap[p.id] || ''}
              onChange={(e) => handleSelect(p.id, e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#0B1221] border border-cyan-500/35 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="">-- Chọn khái niệm tương ứng --</option>
              {rightOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};
