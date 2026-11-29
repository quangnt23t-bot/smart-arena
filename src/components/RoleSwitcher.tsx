import React from 'react';
import { GraduationCap, Shield } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { UserRole } from '../types/game';

interface Props {
  compact?: boolean;
}

export const RoleSwitcher: React.FC<Props> = ({ compact = false }) => {
  const { state, switchRole } = useGame();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSwitch = (role: UserRole) => {
    if (role === state.activeRole) return;
    switchRole(role);
    if (role === 'teacher') {
      navigate('/teacher');
    } else if (location.pathname.startsWith('/teacher')) {
      navigate('/');
    }
  };

  return (
    <div
      className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#050912] border border-slate-300 dark:border-cyan-500/30"
      title="Chế độ xem vai trò Học viên / Giảng viên"
    >
      <button
        type="button"
        onClick={() => handleSwitch('student')}
        className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all ${
          state.activeRole === 'student'
            ? 'bg-cyan-500 text-slate-950 shadow-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-white'
        }`}
      >
        <Shield className="w-3.5 h-3.5" />
        <span>{compact ? 'CADET' : 'STUDENT'}</span>
      </button>
      <button
        type="button"
        onClick={() => handleSwitch('teacher')}
        className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono font-bold flex items-center gap-1.5 transition-all ${
          state.activeRole === 'teacher'
            ? 'bg-amber-400 text-slate-950 shadow-xs'
            : 'text-slate-500 dark:text-slate-400 hover:text-white'
        }`}
      >
        <GraduationCap className="w-3.5 h-3.5" />
        <span>{compact ? 'INSTR' : 'TEACHER'}</span>
      </button>
    </div>
  );
};
