import React, { useState } from 'react';
import {
  Cloud,
  Download,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useGame } from '../context/GameContext';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, exportSave, importSave, resetGame, pushToast, syncNow } =
    useGame();
  const {
    user,
    authReady,
    authBusy,
    authError,
    syncStatus,
    lastSyncedAt,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useFirebase();
  const { settings } = state;

  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownloadBackup = () => {
    const json = exportSave();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-academy-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'EXPORT COMPLETE',
      subtitle: 'Đã tải xuống tệp sao lưu dữ liệu NEXUS.',
      tone: 'cyan',
    });
  };

  const handleImportText = () => {
    if (!importText.trim()) {
      setImportFeedback({ ok: false, message: 'Vui lòng dán chuỗi JSON sao lưu.' });
      return;
    }
    const res = importSave(importText);
    setImportFeedback(res);
    if (res.ok) setImportText('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const res = importSave(content);
      setImportFeedback(res);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-mono text-cyan-500 uppercase tracking-widest">
          SYSTEM CONFIGURATION & DATA STORAGE
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
          SETTINGS
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Tùy chỉnh giao diện điều hành, âm thanh chiến thuật, đồng bộ Firebase Cloud Firestore và sao lưu dữ liệu.
        </p>
      </div>

      {/* Firebase Account & Cloud Sync */}
      <section className="rounded-xl bg-white dark:bg-[#0B1221] border border-cyan-500/30 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Tài khoản Google & Firebase Cloud Sync
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {user
                  ? `Đã kết nối với ${user.email} · Tự động lưu tiến trình lên Firestore và đồng bộ Bảng xếp hạng / Bài thi định kỳ.`
                  : 'Đăng nhập bằng Google để lưu tiến trình Sĩ quan lên đám mây, đồng bộ giữa các thiết bị và tham gia Bảng xếp hạng trực tuyến.'}
              </p>
            </div>
          </div>

          {authReady &&
            (user ? (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => void syncNow()}
                  disabled={syncStatus === 'syncing'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  {syncStatus === 'syncing' ? 'ĐANG ĐỒNG BỘ...' : 'ĐỒNG BỘ NGAY'}
                </button>
                <button
                  onClick={async () => {
                    await syncNow();
                    await signOutUser();
                  }}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 hover:bg-white/5 text-slate-700 dark:text-slate-200 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  ĐĂNG XUẤT
                </button>
              </div>
            ) : (
              <button
                onClick={() => void signInWithGoogle()}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                {authBusy ? 'ĐANG KẾT NỐI...' : 'ĐĂNG NHẬP GOOGLE'}
              </button>
            ))}
        </div>

        {user && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-cyan-500/15 text-xs font-mono">
            <div className="flex items-center gap-2.5">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Officer'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full border border-cyan-400/50"
                />
              )}
              <span className="text-slate-900 dark:text-white font-semibold">
                {user.displayName}
              </span>
              <span className="text-slate-500">({user.uid.slice(0, 10)}…)</span>
            </div>
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
              <span>
                STATUS:{' '}
                <strong
                  className={
                    syncStatus === 'synced'
                      ? 'text-emerald-400'
                      : syncStatus === 'error'
                        ? 'text-rose-400'
                        : 'text-cyan-400'
                  }
                >
                  {syncStatus.toUpperCase()}
                </strong>
              </span>
              {lastSyncedAt && (
                <span>
                  LAST SYNC: {new Date(lastSyncedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        )}

        {user && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 text-[11px] font-mono">
            {[
              { label: 'PROFILES', val: 'Student + Teacher' },
              { label: 'CLASSES', val: `${state.classes.length} docs` },
              { label: 'QUESTIONS', val: `${state.questionBank.length} docs` },
              { label: 'EXAMS', val: `${state.periodicAssessments.length} docs` },
              { label: 'SUBMISSIONS', val: `${state.examSubmissions.length} docs` },
              {
                label: 'ACHIEVEMENTS',
                val: `${state.achievements.filter((a) => a.unlocked).length}/${state.achievements.length}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15"
              >
                <div className="text-slate-500">{item.label}</div>
                <div className="text-cyan-400 font-bold mt-0.5 truncate">{item.val}</div>
              </div>
            ))}
          </div>
        )}

        {authError && (
          <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 font-mono">
            <span>{authError}</span>
            <button onClick={clearAuthError} className="underline shrink-0">
              Đóng
            </button>
          </div>
        )}
      </section>

      {/* Theme & Visual */}
      <section className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-4">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
          Giao diện & Hiển thị
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              settings.theme === 'dark'
                ? 'bg-cyan-500/15 border-cyan-400 text-cyan-300'
                : 'bg-slate-50 dark:bg-[#060A12] border-slate-200 dark:border-cyan-500/15 text-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5" />
              <div>
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Tactical Dark Mode
                </div>
                <div className="text-xs text-slate-500">
                  Mặc định cho Command Center 2189
                </div>
              </div>
            </div>
            <span className="font-mono text-xs">
              {settings.theme === 'dark' ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => updateSettings({ theme: 'light' })}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              settings.theme === 'light'
                ? 'bg-cyan-500/15 border-cyan-500 text-cyan-700'
                : 'bg-slate-50 dark:bg-[#060A12] border-slate-200 dark:border-cyan-500/15 text-slate-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun className="w-5 h-5" />
              <div>
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  High-Visibility Light
                </div>
                <div className="text-xs text-slate-500">
                  Chế độ sáng cho môi trường ngoài trời
                </div>
              </div>
            </div>
            <span className="font-mono text-xs">
              {settings.theme === 'light' ? 'ACTIVE' : 'OFF'}
            </span>
          </button>
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15 cursor-pointer">
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Hiệu ứng chuyển cảnh & Modal nâng cấp
              </div>
              <div className="text-xs text-slate-500">
                Bật hoặc tắt animation chuyển động trong giao diện
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.animationsEnabled}
            onChange={(e) => updateSettings({ animationsEnabled: e.target.checked })}
            className="w-4 h-4 accent-cyan-500"
          />
        </label>
      </section>

      {/* Audio & Tactical Feedback */}
      <section className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
          Âm thanh Hệ thống (Web Audio Synthesizer)
        </h2>

        {[
          {
            key: 'soundEnabled' as const,
            label: 'Âm thanh tác chiến & Thăng cấp',
            desc: 'Phát âm báo khi thăng quân hàm, mở khóa công nghệ hoặc thắng Boss.',
          },
          {
            key: 'uiSoundEnabled' as const,
            label: 'Tín hiệu phản hồi UI',
            desc: 'Âm bíp ngắn khi xác nhận thao tác trong mô phỏng và nhiệm vụ.',
          },
          {
            key: 'musicEnabled' as const,
            label: 'Nhạc nền Command Center',
            desc: 'Âm nền tần số thấp phong cách trung tâm chỉ huy.',
          },
        ].map((item) => {
          const enabled = settings[item.key];
          return (
            <label
              key={item.key}
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {enabled ? (
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-500">{item.desc}</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                className="w-4 h-4 accent-cyan-500"
              />
            </label>
          );
        })}
      </section>

      {/* Export / Import Data */}
      <section className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Sao lưu & Khôi phục Dữ liệu (JSON)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dữ liệu được lưu tự động vào LocalStorage và sẵn sàng đồng bộ Supabase thông qua Storage Adapter.
            </p>
          </div>
          <button
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT SAVE (.JSON)
          </button>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-cyan-500/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-mono text-slate-500">
              NHẬP DỮ LIỆU TỪ TỆP HOẶC CHUỖI JSON
            </label>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 text-xs font-mono cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Chọn tệp .json</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>

          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='Dán nội dung tệp JSON sao lưu vào đây...'
            className="w-full px-3 py-2 rounded-lg text-xs font-mono bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/20 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleImportText}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/15 text-white text-xs font-display font-semibold tracking-wider uppercase"
            >
              IMPORT JSON
            </button>
            {importFeedback && (
              <span
                className={`text-xs font-mono ${
                  importFeedback.ok ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {importFeedback.message}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Danger Zone: 2-step Reset */}
      <section className="rounded-xl bg-rose-500/5 border border-rose-500/30 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-rose-400">
                Khởi tạo lại Tiến trình Sĩ quan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Đưa tài khoản về trạng thái ban đầu: Recruit VANGUARD · Level 1 · 500 Credits. Không thể hoàn tác nếu chưa Export sao lưu.
              </p>
            </div>
          </div>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-500/50 text-rose-400 hover:bg-rose-500/15 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RESET GAME
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  resetGame();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap"
              >
                XÁC NHẬN RESET
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-300 text-xs font-mono whitespace-nowrap"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
