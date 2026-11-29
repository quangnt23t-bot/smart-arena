import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck,
  Lock,
  Shield,
  Sliders,
  Terminal,
  X,
} from 'lucide-react';
import {
  EducationLevel,
  ExamConfigOptions,
  TrainingProgram,
} from '../types/game';

export interface DeploymentSpec {
  id: string;
  code: string;
  title: string;
  subject: string;
  classification: string;
  difficulty: string;
  description: string;
  educationLevel?: EducationLevel;
  grade?: string;
  className?: string;
  examType?: string;
  scheduleWindow?: string;
  attemptsUsed?: number;
  attemptLimit?: number;
  teacherName?: string;
  totalAvailableQuestions: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  instructions: string[];
  rules: string[];
  defaultConfig: ExamConfigOptions;
}

interface Props {
  program?: TrainingProgram | null;
  spec?: DeploymentSpec | null;
  hasActiveDifferentExam: boolean;
  onCancel: () => void;
  onInitiate: (config: ExamConfigOptions) => void;
}

export const TrainingDeploymentModal: React.FC<Props> = ({
  program,
  spec,
  hasActiveDifferentExam,
  onCancel,
  onInitiate,
}) => {
  const resolved: DeploymentSpec | null = spec
    ? spec
    : program
      ? {
          id: program.id,
          code: program.trainingId,
          title: program.name,
          subject: program.subject,
          classification: program.classification,
          difficulty: program.difficulty,
          description: program.description,
          totalAvailableQuestions: program.questions.length,
          rewardExp: program.rewardExp,
          rewardCredits: program.rewardCredits,
          rewardRp: program.rewardRp,
          instructions: program.instructions,
          rules: program.rules,
          defaultConfig: {
            timeLimitMinutes: program.durationMinutes,
            questionCount: program.questions.length,
            passingScore: program.passingScore,
            randomOrder: false,
            allowPrevious: true,
            allowFlag: true,
            autoSubmit: true,
            showResultsAfterSubmission: true,
            lockedByTeacher: false,
          },
        }
      : null;

  const [config, setConfig] = useState<ExamConfigOptions>(() =>
    resolved
      ? resolved.defaultConfig
      : {
          timeLimitMinutes: 10,
          questionCount: 4,
          passingScore: 70,
          randomOrder: false,
          allowPrevious: true,
          allowFlag: true,
          autoSubmit: true,
          showResultsAfterSubmission: true,
        }
  );
  const [showAdvancedConfig, setShowAdvancedConfig] = useState(false);

  useEffect(() => {
    if (resolved) {
      setConfig(resolved.defaultConfig);
      setShowAdvancedConfig(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved?.id, resolved?.code]);

  if (!resolved) return null;

  const locked = Boolean(config.lockedByTeacher);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-[#070D19] border border-cyan-400/50 shadow-[0_0_60px_rgba(6,182,212,0.22)] overflow-hidden">
        {/* Top Military Banner */}
        <div className="px-6 py-4 bg-cyan-500/10 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono text-cyan-400 tracking-widest uppercase">
                {locked ? 'NEXUS PERIODIC ASSESSMENT PROTOCOL' : 'NEXUS TACTICAL ASSESSMENT PROTOCOL'}
              </div>
              <h2 className="font-display text-xl font-bold text-white tracking-wider">
                {locked ? 'EXAM AUTHORIZATION' : 'TRAINING DEPLOYMENT'}
              </h2>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Program Summary Header */}
          <div className="rounded-xl bg-[#0B1426] border border-cyan-500/25 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-cyan-400">
                {resolved.code} · {resolved.classification}
              </span>
              <div className="flex items-center gap-2">
                {locked && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> LOCKED BY TEACHER
                  </span>
                )}
                <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold">
                  {resolved.difficulty}
                </span>
              </div>
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              {resolved.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {resolved.description}
            </p>
            {(resolved.educationLevel || resolved.grade || resolved.className || resolved.teacherName) && (
              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-3 text-[11px] font-mono text-slate-300">
                {resolved.educationLevel && <span>LEVEL: <strong className="text-cyan-300">{resolved.educationLevel}</strong></span>}
                {resolved.grade && <span>GRADE: <strong className="text-cyan-300">{resolved.grade}</strong></span>}
                {resolved.className && <span>CLASS: <strong className="text-amber-300">{resolved.className}</strong></span>}
                {resolved.teacherName && <span>INSTRUCTOR: <strong className="text-white">{resolved.teacherName}</strong></span>}
              </div>
            )}
          </div>

          {/* Key Deployment Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#0B1426] border border-white/10 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase">SUBJECT</div>
              <div className="text-xs font-bold text-white mt-1 truncate">
                {resolved.subject}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B1426] border border-white/10 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" /> DURATION
              </div>
              <div className="font-mono text-sm font-bold text-cyan-300 mt-1 tabular-nums">
                {config.timeLimitMinutes === 0 ? 'Không giới hạn' : `${config.timeLimitMinutes} Phút`}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B1426] border border-white/10 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-cyan-400" /> QUESTIONS
              </div>
              <div className="font-mono text-sm font-bold text-white mt-1 tabular-nums">
                {config.questionCount} Câu
              </div>
            </div>
            <div className="rounded-xl bg-[#0B1426] border border-white/10 p-3">
              <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1">
                <Shield className="w-3 h-3 text-emerald-400" /> PASSING SCORE
              </div>
              <div className="font-mono text-sm font-bold text-emerald-400 mt-1 tabular-nums">
                ≥ {config.passingScore}%
              </div>
            </div>
          </div>

          {resolved.scheduleWindow && (
            <div className="rounded-xl bg-[#0B1426] border border-cyan-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-400">SCHEDULE WINDOW: <span className="text-cyan-300">{resolved.scheduleWindow}</span></span>
              {resolved.attemptLimit !== undefined && (
                <span className="text-amber-300">
                  ATTEMPTS: {resolved.attemptsUsed || 0} / {resolved.attemptLimit}
                </span>
              )}
            </div>
          )}

          {/* Optional Student Exam Configuration Controls (hidden/locked for teacher exams) */}
          {!locked && (
            <div className="rounded-xl bg-[#0B1426] border border-cyan-500/20 p-4 space-y-3">
              <button
                type="button"
                onClick={() => setShowAdvancedConfig((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-mono font-bold text-cyan-400"
              >
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  TÙY CHỈNH CẤU HÌNH BÀI KIỂM TRA (OPTIONAL)
                </span>
                <span>{showAdvancedConfig ? 'Thu gọn ▲' : 'Mở rộng ▼'}</span>
              </button>

              {showAdvancedConfig && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs font-mono">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">THỜI GIAN (PHÚT, 0 = UNTIMED)</label>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      value={config.timeLimitMinutes}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, timeLimitMinutes: Math.max(0, Number(e.target.value)) }))
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#050912] border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">
                      SỐ CÂU HỎI (MAX {resolved.totalAvailableQuestions})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, resolved.totalAvailableQuestions)}
                      value={config.questionCount}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          questionCount: Math.max(
                            1,
                            Math.min(resolved.totalAvailableQuestions, Number(e.target.value))
                          ),
                        }))
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#050912] border border-white/15 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">ĐIỂM ĐẠT (%)</label>
                    <input
                      type="number"
                      min={30}
                      max={100}
                      value={config.passingScore}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          passingScore: Math.max(30, Math.min(100, Number(e.target.value))),
                        }))
                      }
                      className="w-full px-3 py-1.5 rounded bg-[#050912] border border-white/15 text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.randomOrder}
                      onChange={(e) => setConfig((c) => ({ ...c, randomOrder: e.target.checked }))}
                    />
                    <span>Trộn ngẫu nhiên</span>
                  </label>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.allowPrevious}
                      onChange={(e) => setConfig((c) => ({ ...c, allowPrevious: e.target.checked }))}
                    />
                    <span>Cho phép quay lại</span>
                  </label>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showResultsAfterSubmission}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, showResultsAfterSubmission: e.target.checked }))
                      }
                    />
                    <span>Hiện đáp án sau nộp</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#0B1426] border border-cyan-500/20 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                INSTRUCTIONS
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {resolved.instructions.map((inst, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-amber-500/5 border border-amber-500/25 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                RULES & PROTOCOLS
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {resolved.rules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {hasActiveDifferentExam && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 p-3 text-xs text-rose-200">
              Lưu ý: Bạn đang có một phiên kiểm tra khác chưa hoàn tất. Bắt đầu bài mới sẽ ghi đè phiên cũ.
            </div>
          )}

          {/* Rewards Preview */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
            <span className="text-slate-300">CLEARANCE REWARD:</span>
            <span className="text-cyan-300 font-bold tabular-nums">
              +{resolved.rewardExp} EXP · +{resolved.rewardCredits} Credits · +{resolved.rewardRp} RP
            </span>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 py-4 bg-[#050912] border-t border-cyan-500/20 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:text-white hover:border-slate-400 font-display text-xs font-bold tracking-wider uppercase"
          >
            CANCEL
          </button>
          <button
            onClick={() => onInitiate(config)}
            className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase shadow-[0_0_20px_rgba(6,182,212,0.35)]"
          >
            {locked ? 'START EXAM' : 'INITIATE TRAINING'}
          </button>
        </div>
      </div>
    </div>
  );
};
