import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Cloud,
  CloudOff,
  Coins,
  Cpu,
  Database,
  Flag,
  FlaskConical,
  GraduationCap,
  LogIn,
  Menu,
  Radio,
  Settings,
  Shield,
  Target,
  Terminal,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useGame } from '../context/GameContext';
import { expRequiredForLevel } from '../utils/exp';
import { AvatarBadge } from './AvatarBadge';
import { RankInsignia } from './RankInsignia';
import { RoleSwitcher } from './RoleSwitcher';

const STUDENT_SIDEBAR_ITEMS = [
  { to: '/', label: 'COMMAND CENTER', icon: Terminal },
  { to: '/training', label: 'TRAINING', icon: BookOpen },
  { to: '/periodic', label: 'PERIODIC CENTER', icon: Calendar },
  { to: '/operations', label: 'OPERATIONS', icon: Target },
  { to: '/campaigns', label: 'CAMPAIGNS', icon: Flag },
  { to: '/simulation', label: 'SIMULATION', icon: Activity },
  { to: '/technology', label: 'TECHNOLOGY', icon: Cpu },
  { to: '/armory', label: 'ARMORY', icon: Shield },
  { to: '/personnel', label: 'PERSONNEL', icon: Users },
  { to: '/characters', label: 'CHARACTERS', icon: UserCheck },
  { to: '/intelligence', label: 'INTELLIGENCE', icon: Database },
  { to: '/records', label: 'RECORDS', icon: Award },
  { to: '/settings', label: 'SETTINGS', icon: Settings },
];

const TEACHER_SIDEBAR_ITEMS = [
  { to: '/teacher', label: 'TEACHER COMMAND', icon: GraduationCap },
  { to: '/periodic', label: 'PERIODIC CENTER', icon: Calendar },
  { to: '/training', label: 'TRAINING VIEW', icon: BookOpen },
  { to: '/characters', label: 'CHARACTERS', icon: UserCheck },
  { to: '/', label: 'CADET HUB', icon: Terminal },
  { to: '/settings', label: 'SETTINGS', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    currentRank,
    levelUpModal,
    dismissLevelUpModal,
    toasts,
    dismissToast,
    markNotificationsRead,
    clearNotifications,
  } = useGame();
  const { user, authReady, authBusy, syncStatus, signInWithGoogle } = useFirebase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();

  const { player, notifications, settings } = state;
  const reqExp = expRequiredForLevel(player.level);
  const expPct = Math.min(100, Math.round((player.exp / reqExp) * 100));
  const unreadCount = notifications.filter((n) => !n.read).length;
  const readyOpsCount = state.operations.filter((o) => o.status === 'completed').length;

  const SidebarBody = (
    <div className="flex flex-col h-full bg-white dark:bg-[#080D18] border-r border-slate-200 dark:border-cyan-500/20">
      {/* NEXUS Brand Header */}
      <div className="px-4 py-4 border-b border-slate-200 dark:border-cyan-500/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shrink-0">
            <Radio className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-wider text-slate-900 dark:text-cyan-300 whitespace-nowrap">
              NEXUS
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
              TACTICAL ACADEMY
            </div>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded text-slate-400 hover:text-white"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Sidebar Navigation Items */}
      <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
        {(state.activeRole === 'teacher' ? TEACHER_SIDEBAR_ITEMS : STUDENT_SIDEBAR_ITEMS).map(
          (item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-display font-semibold tracking-wider transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 shadow-[0_0_16px_rgba(6,182,212,0.14)]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/operations' && readyOpsCount > 0 && (
                  <span className="font-mono text-[11px] font-bold text-amber-400 tabular-nums">
                    {readyOpsCount}
                  </span>
                )}
              </NavLink>
            );
          }
        )}
      </nav>

      {/* Bottom Role & Officer Summary */}
      <div className="p-3.5 border-t border-slate-200 dark:border-cyan-500/15 space-y-2.5">
        <div className="flex justify-center">
          <RoleSwitcher compact />
        </div>
        <div className="flex items-center gap-2.5">
          {state.activeRole === 'teacher' ? (
            <AvatarBadge
              src={state.teacher.avatar}
              alt={state.teacher.name}
              customization={state.teacher.avatarCustomization}
              size="xs"
            />
          ) : (
            <RankInsignia order={currentRank.order} size="sm" />
          )}
          <div className="min-w-0 flex-1">
            <div className="font-mono text-xs font-bold text-slate-900 dark:text-white truncate">
              {state.activeRole === 'teacher' ? state.teacher.name : player.callsign}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-cyan-400/90 truncate">
              {state.activeRole === 'teacher'
                ? state.teacher.role
                : `${currentRank.name} · Lv.${player.level}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#060A12] text-slate-900 dark:text-slate-100 tactical-grid">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {SidebarBody}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.18 }}
              className="relative w-60 max-w-[82vw] h-full z-10"
            >
              {SidebarBody}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Command Header */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 flex items-center justify-between gap-4 bg-white/90 dark:bg-[#070C17]/92 backdrop-blur-md border-b border-slate-200 dark:border-cyan-500/20">
          {/* Left: Menu + Officer Avatar, Callsign, Rank, Level, EXP */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white/10"
              aria-label="Mở điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>

            <NavLink
              to={state.activeRole === 'teacher' ? '/teacher' : '/characters'}
              className="flex items-center gap-3 min-w-0"
            >
              <AvatarBadge
                src={state.activeRole === 'teacher' ? state.teacher.avatar : player.avatar}
                alt={state.activeRole === 'teacher' ? state.teacher.name : player.callsign}
                customization={
                  state.activeRole === 'teacher'
                    ? state.teacher.avatarCustomization
                    : player.avatarCustomization
                }
                size="sm"
              />
              <div className="hidden sm:block min-w-0">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {state.activeRole === 'teacher' ? state.teacher.name : player.callsign}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-cyan-600 dark:text-cyan-300 font-semibold">
                    {state.activeRole === 'teacher' ? state.teacher.role : currentRank.name}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-amber-500 dark:text-amber-400 font-bold tabular-nums">
                    {state.activeRole === 'teacher' ? state.teacher.subject : `Lv.${player.level}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-28 md:w-36 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
                      style={{ width: `${expPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {player.exp}/{reqExp} EXP
                  </span>
                </div>
              </div>
            </NavLink>
          </div>

          {/* Right: Role Switcher, Credits, Research Points, Notifications */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="hidden md:block">
              <RoleSwitcher />
            </div>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono font-semibold text-amber-600 dark:text-amber-300 tabular-nums">
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{player.credits.toLocaleString()} CR</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono font-semibold text-cyan-600 dark:text-cyan-300 tabular-nums">
              <FlaskConical className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{player.researchPoints.toLocaleString()} RP</span>
            </div>

            {authReady &&
              (user ? (
                <NavLink
                  to="/settings"
                  title={user.email || 'Tài khoản Cloud'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-[11px] font-mono text-cyan-300 whitespace-nowrap transition-colors"
                >
                  {syncStatus === 'error' ? (
                    <CloudOff className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span className="max-w-[96px] truncate">
                    {syncStatus === 'syncing'
                      ? 'SYNCING...'
                      : user.displayName?.split(' ')[0] || 'CLOUD'}
                  </span>
                </NavLink>
              ) : (
                <button
                  onClick={() => void signInWithGoogle()}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 disabled:opacity-50 text-cyan-300 font-display text-[11px] font-bold tracking-wider uppercase whitespace-nowrap transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {authBusy ? 'CONNECTING...' : 'SIGN IN'}
                  </span>
                </button>
              ))}

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next && unreadCount > 0) markNotificationsRead();
                }}
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                aria-label="Thông báo hệ thống"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-cyan-500 text-slate-950 text-[10px] font-mono font-bold tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-xl bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-cyan-500/30 shadow-2xl overflow-hidden">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-white/10">
                      <span className="font-display text-xs font-bold tracking-wider text-cyan-400">
                        NEXUS TELEMETRY ALERTS
                      </span>
                      <button
                        onClick={clearNotifications}
                        className="text-xs text-slate-400 hover:text-cyan-300"
                      >
                        Xóa tất cả
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          Không có cảnh báo mới.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className="p-3.5 hover:bg-white/5">
                            <div className="text-xs font-mono font-bold text-slate-900 dark:text-cyan-300">
                              {n.title}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                              {n.message}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {settings.animationsEnabled ? (
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              {children}
            </motion.div>
          ) : (
            <div>{children}</div>
          )}
        </main>
      </div>

      {/* Tactical Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => {
            const border =
              t.tone === 'amber'
                ? 'border-amber-500/60'
                : t.tone === 'emerald'
                  ? 'border-emerald-500/60'
                  : t.tone === 'crimson'
                    ? 'border-rose-500/60'
                    : 'border-cyan-500/60';
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className={`pointer-events-auto p-3.5 rounded-xl bg-white dark:bg-[#0D1526] border ${border} shadow-xl flex items-start justify-between gap-3`}
              >
                <div>
                  <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                    {t.title}
                  </div>
                  {t.subtitle && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {t.subtitle}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => dismissToast(t.id)}
                  className="text-slate-400 hover:text-white p-0.5"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Level Up / Rank Promotion Modal */}
      <AnimatePresence>
        {levelUpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="max-w-md w-full rounded-2xl bg-[#0A1120] border border-cyan-400/55 p-6 text-center shadow-[0_0_50px_rgba(6,182,212,0.2)]"
            >
              <div className="flex justify-center mb-3">
                <RankInsignia order={levelUpModal.promotedRank?.order || currentRank.order} size="lg" />
              </div>

              <div className="text-xs font-mono tracking-widest text-cyan-400">
                {levelUpModal.promotedRank ? 'RANK PROMOTION CONFIRMED' : 'CLEARANCE LEVEL UP'}
              </div>
              <h2 className="font-display text-3xl font-bold text-white mt-1">
                {levelUpModal.promotedRank
                  ? levelUpModal.promotedRank.name.toUpperCase()
                  : `LEVEL ${levelUpModal.newLevel}`}
              </h2>
              <p className="text-xs text-slate-300 mt-2">
                Cấp độ sĩ quan: Level {levelUpModal.oldLevel} → Level {levelUpModal.newLevel}
              </p>

              <div className="mt-5 p-4 rounded-xl bg-white/5 border border-cyan-500/20 space-y-2 text-xs font-mono">
                {levelUpModal.creditsGained > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">CREDITS AWARDED</span>
                    <span className="text-amber-300 font-bold">+{levelUpModal.creditsGained} CR</span>
                  </div>
                )}
                {levelUpModal.rpGained > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">RESEARCH POINTS</span>
                    <span className="text-cyan-300 font-bold">+{levelUpModal.rpGained} RP</span>
                  </div>
                )}
                {levelUpModal.skillPointsGained > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">SKILL POINTS</span>
                    <span className="text-emerald-400 font-bold">+{levelUpModal.skillPointsGained} SP</span>
                  </div>
                )}
              </div>

              {levelUpModal.milestones.length > 0 && (
                <div className="mt-3 space-y-1.5 text-left">
                  {levelUpModal.milestones.map((m, i) => (
                    <div
                      key={i}
                      className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2"
                    >
                      {m}
                    </div>
                  ))}
                </div>
              )}

              {levelUpModal.unlockedRegions.length > 0 && (
                <div className="mt-3 text-xs text-cyan-200 bg-cyan-500/10 border border-cyan-500/30 rounded-lg px-3 py-2">
                  Phân khu mới mở khóa: {levelUpModal.unlockedRegions.join(', ')}
                </div>
              )}

              <button
                onClick={dismissLevelUpModal}
                className="mt-6 w-full py-2.5 px-5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm tracking-wider transition-colors"
              >
                ACKNOWLEDGE
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
