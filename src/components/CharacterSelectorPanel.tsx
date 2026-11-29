import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Lock,
  Shield,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  AVATAR_BACKGROUNDS,
  AVATAR_EMBLEMS,
  AVATAR_FRAMES,
  CHARACTER_ROSTER,
  compressAvatarImage,
} from '../data/characters';
import { AvatarCustomization, CharacterProfile } from '../types/game';
import { AvatarBadge } from './AvatarBadge';

interface Props {
  mode: 'student' | 'teacher';
}

const RARITY_STYLES: Record<CharacterProfile['rarity'], string> = {
  Common: 'text-slate-300 border-slate-500/40 bg-slate-500/10',
  Rare: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
  Epic: 'text-blue-300 border-blue-400/50 bg-blue-500/15',
  Legendary: 'text-amber-300 border-amber-400/60 bg-amber-500/15',
};

export const CharacterSelectorPanel: React.FC<Props> = ({ mode }) => {
  const {
    state,
    confirmCharacterSelection,
    confirmTeacherCharacterSelection,
    pushToast,
  } = useGame();

  const currentCharacterId =
    mode === 'teacher' ? state.teacher.characterId : state.player.characterId;
  const currentCustomization =
    mode === 'teacher'
      ? state.teacher.avatarCustomization
      : state.player.avatarCustomization;

  const [filterGender, setFilterGender] = useState<'all' | 'male' | 'female' | 'unlocked'>('all');
  const [selectedId, setSelectedId] = useState<string>(currentCharacterId || 'char_vanguard');
  const [draftCustom, setDraftCustom] = useState<AvatarCustomization>(currentCustomization);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unlockedChars = state.player.unlockedCharacters || [];

  const isCharUnlocked = (char: CharacterProfile) => {
    if (mode === 'teacher') return true;
    return char.unlockType === 'free' || unlockedChars.includes(char.id);
  };

  const filteredRoster = useMemo(() => {
    return CHARACTER_ROSTER.filter((c) => {
      if (filterGender === 'male') return c.gender === 'male';
      if (filterGender === 'female') return c.gender === 'female';
      if (filterGender === 'unlocked') return isCharUnlocked(c);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterGender, mode, unlockedChars]);

  const previewChar =
    CHARACTER_ROSTER.find((c) => c.id === selectedId) || CHARACTER_ROSTER[0];
  const previewUnlocked = isCharUnlocked(previewChar);

  const handleSelectCharacter = (char: CharacterProfile) => {
    setSelectedId(char.id);
    setDraftCustom((prev) => ({
      ...prev,
      characterId: char.id,
      portraitSrc: char.portrait,
    }));
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressAvatarImage(file);
      setDraftCustom((prev) => ({
        ...prev,
        portraitSrc: dataUrl,
      }));
      pushToast({
        title: 'Đã tải & nén ảnh đại diện',
        subtitle: 'Nhấn Confirm Character để áp dụng toàn hệ thống.',
        tone: 'cyan',
      });
    } catch (err) {
      pushToast({
        title: 'Lỗi tải ảnh',
        subtitle: err instanceof Error ? err.message : 'Vui lòng chọn tệp ảnh hợp lệ.',
        tone: 'crimson',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleConfirm = () => {
    if (!previewUnlocked) {
      pushToast({
        title: 'NHÂN VẬT ĐANG KHÓA',
        subtitle: `Điều kiện mở khóa: ${previewChar.unlockLabel}`,
        tone: 'crimson',
      });
      return;
    }
    if (mode === 'teacher') {
      confirmTeacherCharacterSelection(previewChar.id, draftCustom);
    } else {
      confirmCharacterSelection(previewChar.id, draftCustom);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: `TẤT CẢ (${CHARACTER_ROSTER.length})` },
            { id: 'male' as const, label: 'NAM (8)' },
            { id: 'female' as const, label: 'NỮ (8)' },
            { id: 'unlocked' as const, label: 'ĐÃ MỞ KHÓA' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterGender(f.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                filterGender === f.id
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : 'bg-[#0B1221] text-slate-300 border-white/10 hover:border-cyan-500/40'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-slate-400">
          {mode === 'teacher'
            ? 'INSTRUCTOR ROSTER ACCESS: UNLOCKED'
            : `ĐÃ MỞ KHÓA: ${CHARACTER_ROSTER.filter((c) => isCharUnlocked(c)).length}/${CHARACTER_ROSTER.length}`}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT: 16 CHARACTER GRID */}
        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {filteredRoster.map((char) => {
            const unlocked = isCharUnlocked(char);
            const isSelected = selectedId === char.id;
            const isEquipped = currentCharacterId === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => handleSelectCharacter(char)}
                className={`group text-left rounded-xl overflow-hidden border transition-all flex flex-col bg-[#0B1221] ${
                  isSelected
                    ? 'border-cyan-400 shadow-[0_0_24px_rgba(6,182,212,0.28)] scale-[1.01]'
                    : 'border-white/10 hover:border-cyan-500/40'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#060A12]">
                  <img
                    src={char.portrait}
                    alt={char.name}
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                      unlocked ? '' : 'grayscale opacity-50'
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-black/80 border border-slate-600 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-slate-300" />
                      </div>
                    </div>
                  )}
                  {isEquipped && (
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono text-[9px] font-bold">
                      ACTIVE
                    </span>
                  )}
                  <span
                    className={`absolute top-2 right-2 px-1.5 py-0.5 rounded border font-mono text-[9px] font-bold ${RARITY_STYLES[char.rarity]}`}
                  >
                    {char.rarity.toUpperCase()}
                  </span>
                </div>

                <div className="p-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-xs font-bold text-white truncate">
                      {char.name}
                    </span>
                    <span className="text-[9px] font-mono text-cyan-400 uppercase">
                      {char.gender === 'male' ? 'M' : 'F'}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    {char.role}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT: PREVIEW + AVATAR CUSTOMIZATION STUDIO */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[#0B1221] border border-cyan-500/30 p-5 space-y-5">
            {/* Character Bio Header */}
            <div className="flex items-start gap-4">
              <AvatarBadge
                src={draftCustom.portraitSrc}
                alt={previewChar.name}
                customization={draftCustom}
                size="xl"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-300">
                    {previewChar.role.toUpperCase()}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${RARITY_STYLES[previewChar.rarity]}`}
                  >
                    {previewChar.rarity.toUpperCase()}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {previewChar.name}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {previewChar.description}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#060A12] border border-white/10 p-3.5 space-y-2 text-xs">
              <div className="text-slate-300">
                <span className="font-mono text-cyan-400 mr-2">PERSONALITY:</span>
                {previewChar.personality}
              </div>
              <div className="italic text-amber-200/90 border-l-2 border-amber-400/60 pl-2.5">
                "{previewChar.quote}"
              </div>
            </div>

            {/* Tactical Attribute Bars */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              {[
                { label: 'TACTICS', val: previewChar.stats.tactics },
                { label: 'ANALYTICS', val: previewChar.stats.analytics },
                { label: 'DISCIPLINE', val: previewChar.stats.discipline },
                { label: 'COMMAND', val: previewChar.stats.command },
              ].map((st) => (
                <div key={st.label} className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{st.label}</span>
                    <span className="text-cyan-300 font-bold tabular-nums">{st.val}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${st.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Unlock Status */}
            <div
              className={`rounded-xl px-3.5 py-2.5 border text-xs font-mono flex items-center justify-between gap-2 ${
                previewUnlocked
                  ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/35 text-rose-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {previewUnlocked ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>{previewUnlocked ? 'ĐÃ MỞ KHÓA' : 'CHƯA MỞ KHÓA'}</span>
              </span>
              <span className="text-[11px]">{previewChar.unlockLabel}</span>
            </div>

            {/* Avatar Customization Controls */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> AVATAR CUSTOMIZATION
                </span>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleUploadPhoto}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 flex items-center gap-1"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Đang xử lý...' : 'Upload Avatar'}</span>
                  </button>
                </div>
              </div>

              {/* Frames */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400">AVATAR FRAME</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AVATAR_FRAMES.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setDraftCustom((c) => ({ ...c, frameId: fr.id }))}
                      className={`px-2 py-1.5 rounded-lg border text-[10px] font-mono transition-all ${
                        draftCustom.frameId === fr.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                          : 'bg-[#060A12] border-white/10 text-slate-400'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Backgrounds */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400">PORTRAIT BACKGROUND</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AVATAR_BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setDraftCustom((c) => ({ ...c, backgroundId: bg.id }))}
                      className={`px-2 py-1.5 rounded-lg border text-[10px] font-mono transition-all ${
                        draftCustom.backgroundId === bg.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                          : 'bg-[#060A12] border-white/10 text-slate-400'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emblems */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400">TACTICAL EMBLEM</div>
                <div className="grid grid-cols-3 gap-2">
                  {AVATAR_EMBLEMS.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => setDraftCustom((c) => ({ ...c, emblemId: em.id }))}
                      className={`px-2 py-1.5 rounded-lg border text-[10px] font-mono transition-all ${
                        draftCustom.emblemId === em.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                          : 'bg-[#060A12] border-white/10 text-slate-400'
                      }`}
                    >
                      {em.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!previewUnlocked}
              onClick={handleConfirm}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(6,182,212,0.28)]"
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {mode === 'teacher'
                  ? 'CONFIRM INSTRUCTOR CHARACTER & AVATAR'
                  : 'CONFIRM CHARACTER & SYNC PROFILE'}
              </span>
            </button>
          </div>

          <div className="rounded-xl bg-[#0B1221] border border-white/10 p-4 text-xs text-slate-400 flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              Ảnh đại diện và nhân vật sau khi xác nhận sẽ tự động đồng bộ trên Command Center, Top Bar, Hồ sơ Personnel, Bảng xếp hạng và Hồ sơ kiểm tra.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
