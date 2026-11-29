import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  FileBarChart2,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { IntelDocument } from '../types/game';

type IntelTab = 'intel' | 'knowledge' | 'research' | 'reports' | 'archives';

export const IntelligencePage: React.FC = () => {
  const { state, currentRank, addIntelDoc, deleteIntelDoc, pushToast } = useGame();
  const [tab, setTab] = useState<IntelTab>('intel');
  const [search, setSearch] = useState('');
  const [docCategoryFilter, setDocCategoryFilter] = useState<
    'ALL' | IntelDocument['category']
  >('ALL');
  const [archiveFilter, setArchiveFilter] = useState<string>('ALL');

  // Create Intel Document state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] =
    useState<IntelDocument['category']>('Mission Intel');
  const [newContent, setNewContent] = useState('');

  const {
    player,
    intelDocs,
    modules,
    lessons,
    flashcards,
    techNodes,
    operations,
    campaigns,
    quizReports,
    records,
  } = state;

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return intelDocs.filter((d) => {
      if (docCategoryFilter !== 'ALL' && d.category !== docCategoryFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q)
      );
    });
  }, [docCategoryFilter, intelDocs, search]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
  }, [modules, search]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (archiveFilter !== 'ALL' && r.category !== archiveFilter) return false;
      if (!q) return true;
      return r.summary.toLowerCase().includes(q);
    });
  }, [archiveFilter, records, search]);

  // Live computed tactical reports
  const reportMetrics = useMemo(() => {
    const totalOps = operations.length;
    const completedOps = operations.filter((o) => o.status === 'completed').length;
    const claimedOps = operations.filter((o) => o.status === 'claimed').length;
    const activeOps = operations.filter((o) => o.status === 'active').length;

    const totalLessons = lessons.length;
    const doneLessons = lessons.filter((l) => l.completed).length;
    const totalAssignments = state.assignments.length;
    const doneAssignments = state.assignments.filter((a) => a.completed).length;
    const masteredCards = flashcards.filter((f) => f.mastered).length;
    const avgMastery = Math.round(
      modules.reduce((acc, m) => acc + m.mastery, 0) / Math.max(1, modules.length)
    );

    const quizAccuracy =
      player.questionsAnswered > 0
        ? Math.round((player.correctAnswers / player.questionsAnswered) * 100)
        : 0;

    const totalCampaignMissions = campaigns.reduce((acc, c) => acc + c.missions.length, 0);
    const doneCampaignMissions = campaigns.reduce(
      (acc, c) => acc + c.missions.filter((m) => m.completed).length,
      0
    );

    const unlockedTech = techNodes.filter((t) => t.unlocked);
    const totalRpInvested = unlockedTech.reduce((acc, t) => acc + t.costRp, 0);

    return {
      totalOps,
      completedOps,
      claimedOps,
      activeOps,
      totalLessons,
      doneLessons,
      totalAssignments,
      doneAssignments,
      masteredCards,
      avgMastery,
      quizAccuracy,
      totalCampaignMissions,
      doneCampaignMissions,
      unlockedTechCount: unlockedTech.length,
      totalRpInvested,
    };
  }, [
    campaigns,
    flashcards,
    lessons,
    modules,
    operations,
    player.correctAnswers,
    player.questionsAnswered,
    state.assignments,
    techNodes,
  ]);

  const handleCreateDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      pushToast({
        title: 'Thiếu thông tin tài liệu',
        subtitle: 'Vui lòng nhập tiêu đề và nội dung Intel.',
        tone: 'crimson',
      });
      return;
    }
    addIntelDoc({
      title: newTitle.trim(),
      category: newCategory,
      content: newContent.trim(),
    });
    setNewTitle('');
    setNewContent('');
  };

  const handleSnapshotReport = () => {
    addIntelDoc({
      title: `Performance Snapshot · ${player.callsign} (Lv.${player.level})`,
      category: 'Research Archive',
      content: `Quân hàm: ${currentRank.name} | Operations hoàn tất: ${player.missionsCompleted} | Thời gian học: ${player.trainingMinutes} phút | Quiz Accuracy: ${reportMetrics.quizAccuracy}% | Simulations: ${player.simulationsCompleted} | Bosses hạ gục: ${player.bossesDefeated} | Tech Nodes: ${reportMetrics.unlockedTechCount}/${techNodes.length}.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-500 uppercase tracking-widest">
            NEXUS DATA REPOSITORY & ANALYTICS
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-wide">
            INTELLIGENCE CENTER
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản lý tài liệu tình báo, kho tri thức, ghi chú chuyên môn và báo cáo hiệu suất tác chiến.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">DOCS</div>
            <div className="font-mono text-lg font-bold text-cyan-500 tabular-nums">
              {intelDocs.length}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">AVG MASTERY</div>
            <div className="font-mono text-lg font-bold text-emerald-500 tabular-nums">
              {reportMetrics.avgMastery}%
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 px-3.5 py-2.5 text-center">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">ACCURACY</div>
            <div className="font-mono text-lg font-bold text-amber-400 tabular-nums">
              {reportMetrics.quizAccuracy}%
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'intel' as const, label: 'Mission Intelligence', icon: Database },
            { id: 'knowledge' as const, label: 'Knowledge Database', icon: BookOpen },
            { id: 'research' as const, label: 'Research', icon: Cpu },
            { id: 'reports' as const, label: 'Reports', icon: FileBarChart2 },
            { id: 'archives' as const, label: 'Archives', icon: Archive },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-display font-semibold tracking-wider border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-white dark:bg-[#0B1221] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-cyan-500/20 hover:border-cyan-400/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {(tab === 'intel' || tab === 'knowledge' || tab === 'archives') && (
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm tài liệu, module, log..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        )}
      </div>

      {/* TAB 1: MISSION INTELLIGENCE */}
      {tab === 'intel' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Note / Intel Document */}
          <form
            onSubmit={handleCreateDoc}
            className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                Tạo tài liệu & Ghi chú
              </h2>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                TIÊU ĐỀ TÀI LIỆU
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="VD: Phân tích thuật toán đồ thị..."
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/25 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                PHÂN LOẠI
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as IntelDocument['category'])
                }
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/25 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Mission Intel">Mission Intel</option>
                <option value="Knowledge Note">Knowledge Note</option>
                <option value="Research Archive">Research Archive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
                NỘI DUNG CHI TIẾT
              </label>
              <textarea
                rows={5}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Ghi chú kiến thức trọng tâm, phân tích tình huống hoặc tổng kết chiến dịch..."
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/25 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase transition-colors"
            >
              LƯU VÀO INTELLIGENCE CORE
            </button>
          </form>

          {/* Intel Documents List + Active Intel Briefings */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 'Mission Intel', 'Knowledge Note', 'Research Archive'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setDocCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                        docCategoryFilter === cat
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                          : 'bg-white dark:bg-[#0B1221] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-cyan-500/15'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
              <span className="text-xs font-mono text-slate-500">
                {filteredDocs.length} tài liệu
              </span>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-8 text-center text-sm text-slate-500">
                Không tìm thấy tài liệu phù hợp.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDocs.map((doc) => (
                  <article
                    key={doc.id}
                    className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span className="text-cyan-500 font-semibold uppercase">
                            {doc.category}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-500 tabular-nums">
                            {new Date(doc.updatedAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mt-1">
                          {doc.title}
                        </h3>
                      </div>
                      <button
                        onClick={() => deleteIntelDoc(doc.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Xóa tài liệu"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed whitespace-pre-line">
                      {doc.content}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {/* Operation Intel Briefings */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Tình báo Chiến dịch & Nhiệm vụ
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {operations
                  .filter((o) => o.category === 'Intelligence' || o.category === 'Emergency')
                  .slice(0, 4)
                  .map((op) => (
                    <div
                      key={op.id}
                      className="rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15 p-3.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-400">{op.codename}</span>
                        <span
                          className={
                            op.status === 'claimed'
                              ? 'text-emerald-400'
                              : op.status === 'completed'
                                ? 'text-amber-400'
                                : 'text-slate-400'
                          }
                        >
                          {op.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                        {op.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {op.intelNote}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KNOWLEDGE DATABASE */}
      {tab === 'knowledge' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredModules.map((mod) => {
            const modLessons = lessons.filter((l) => l.moduleId === mod.id);
            const doneCount = modLessons.filter((l) => l.completed).length;
            const modCards = flashcards.filter((f) => f.moduleId === mod.id);
            const masteredCount = modCards.filter((f) => f.mastered).length;
            const notesLessons = modLessons.filter((l) => l.notes.trim().length > 0);

            return (
              <div
                key={mod.id}
                className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono text-cyan-500">
                      {mod.code} · {mod.category}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {mod.name}
                    </h3>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xs text-slate-500">LV.{mod.level}</div>
                    <div className="text-sm font-bold text-emerald-400 tabular-nums">
                      {mod.mastery}% Mastery
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {mod.description}
                </p>

                <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div className="rounded-lg bg-slate-50 dark:bg-[#060A12] p-2 border border-slate-200 dark:border-cyan-500/15">
                    <div className="text-slate-500 text-[10px]">LESSONS</div>
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {doneCount}/{modLessons.length}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-[#060A12] p-2 border border-slate-200 dark:border-cyan-500/15">
                    <div className="text-slate-500 text-[10px]">CARDS</div>
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {masteredCount}/{modCards.length}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-[#060A12] p-2 border border-slate-200 dark:border-cyan-500/15">
                    <div className="text-slate-500 text-[10px]">TIME</div>
                    <div className="font-bold text-cyan-400 tabular-nums">
                      {mod.trainingMinutes}m
                    </div>
                  </div>
                </div>

                {notesLessons.length > 0 && (
                  <div className="rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15 p-3 space-y-1.5">
                    <div className="text-[11px] font-mono text-cyan-400 uppercase">
                      Ghi chú đã lưu ({notesLessons.length})
                    </div>
                    {notesLessons.slice(0, 2).map((nl) => (
                      <div key={nl.id} className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {nl.title}:
                        </span>{' '}
                        {nl.notes}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <Link
                    to="/training"
                    className="text-xs font-display font-semibold text-cyan-500 hover:text-cyan-400"
                  >
                    Mở trong Training Center →
                  </Link>
                  <button
                    onClick={() =>
                      addIntelDoc({
                        title: `Knowledge Brief: ${mod.name} (${mod.code})`,
                        category: 'Knowledge Note',
                        content: `${mod.description}\nMastery hiện tại: ${mod.mastery}% (Lv.${mod.level}) | Hoàn thành ${doneCount}/${modLessons.length} bài học.`,
                      })
                    }
                    className="text-xs font-mono px-2.5 py-1 rounded border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                  >
                    + Lưu Snapshot
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: RESEARCH */}
      {tab === 'research' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Trạng thái Nghiên cứu Công nghệ NEXUS
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Đã mở khóa {reportMetrics.unlockedTechCount}/{techNodes.length} công nghệ · Tổng đầu tư{' '}
                <span className="font-mono text-cyan-400 font-bold tabular-nums">
                  {reportMetrics.totalRpInvested} RP
                </span>{' '}
                · Quỹ hiện có:{' '}
                <span className="font-mono text-emerald-400 font-bold tabular-nums">
                  {player.researchPoints} RP
                </span>
              </p>
            </div>
            <Link
              to="/technology"
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap text-center"
            >
              MỞ TECHNOLOGY TREE
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {techNodes.map((node) => (
              <div
                key={node.id}
                className={`rounded-xl p-4 border ${
                  node.unlocked
                    ? 'bg-cyan-500/10 border-cyan-400/40'
                    : 'bg-white dark:bg-[#0B1221] border-slate-200 dark:border-cyan-500/15'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-cyan-400">{node.branch}</span>
                  <span
                    className={
                      node.unlocked ? 'text-emerald-400 font-bold' : 'text-amber-400'
                    }
                  >
                    {node.unlocked ? 'ACTIVE' : `${node.costRp} RP`}
                  </span>
                </div>
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                  {node.name}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {node.description}
                </p>
                <div className="mt-2.5 text-xs font-mono text-emerald-500">
                  {node.rewardLabel}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REPORTS (5 Auto-generated Reports) */}
      {tab === 'reports' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Hệ thống Báo cáo Tự động NEXUS
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tổng hợp thời gian thực 5 báo cáo: Mission, Training, Quiz, Campaign và Performance.
              </p>
            </div>
            <button
              onClick={handleSnapshotReport}
              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase whitespace-nowrap"
            >
              + LƯU BÁO CÁO VÀO ARCHIVE
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Mission Report */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <div className="text-xs font-mono text-cyan-400">01 // MISSION REPORT</div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Báo cáo Nhiệm vụ
              </h3>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Đã nhận thưởng:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{reportMetrics.claimedOps}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Chờ nhận thưởng:</span>
                  <span className="text-amber-400 font-bold tabular-nums">{reportMetrics.completedOps}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Đang thực hiện:</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{reportMetrics.activeOps}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tổng Missions hoàn tất:</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">{player.missionsCompleted}</span>
                </div>
              </div>
            </div>

            {/* 2. Training Report */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <div className="text-xs font-mono text-cyan-400">02 // TRAINING REPORT</div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Báo cáo Huấn luyện
              </h3>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Tổng thời gian học:</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{player.trainingMinutes} phút</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Lessons hoàn thành:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    {reportMetrics.doneLessons}/{reportMetrics.totalLessons}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assignments:</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                    {reportMetrics.doneAssignments}/{reportMetrics.totalAssignments}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Flashcards Mastered:</span>
                  <span className="text-amber-400 font-bold tabular-nums">
                    {reportMetrics.masteredCards}/{flashcards.length}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Quiz Report */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <div className="text-xs font-mono text-cyan-400">03 // QUIZ REPORT</div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Báo cáo Kiểm tra
              </h3>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Số phiên Quiz:</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">{quizReports.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tổng câu đã trả lời:</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{player.questionsAnswered}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Số câu trả lời đúng:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{player.correctAnswers}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Độ chính xác tổng:</span>
                  <span className="text-amber-400 font-bold tabular-nums">{reportMetrics.quizAccuracy}%</span>
                </div>
              </div>
            </div>

            {/* 4. Campaign Report */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3 md:col-span-2">
              <div className="text-xs font-mono text-cyan-400">04 // CAMPAIGN REPORT</div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Tiến độ 6 Chiến dịch Toàn cầu
                </h3>
                <span className="text-xs font-mono text-emerald-400 tabular-nums">
                  {reportMetrics.doneCampaignMissions}/{reportMetrics.totalCampaignMissions} nhiệm vụ
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {campaigns.map((cmp) => {
                  const done = cmp.missions.filter((m) => m.completed).length;
                  const pct = Math.round((done / Math.max(1, cmp.missions.length)) * 100);
                  return (
                    <div
                      key={cmp.id}
                      className="rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-display font-bold text-slate-900 dark:text-white">
                          {cmp.title}
                        </span>
                        <span className="font-mono text-cyan-400 tabular-nums">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2">
                        <div
                          className="h-full bg-cyan-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Performance Report */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <div className="text-xs font-mono text-cyan-400">05 // PERFORMANCE REPORT</div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Chỉ số Hiệu suất
              </h3>
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Training Score:</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{player.trainingScore}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Intelligence Score:</span>
                  <span className="text-blue-400 font-bold tabular-nums">{player.intelligenceScore}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Discipline:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{player.discipline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Simulations / Bosses:</span>
                  <span className="text-amber-400 font-bold tabular-nums">
                    {player.simulationsCompleted} / {player.bossesDefeated}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Streak / Best:</span>
                  <span className="text-slate-900 dark:text-white font-bold tabular-nums">
                    {player.streak} / {player.longestStreak} ngày
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Quiz Reports Table */}
          <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Lịch sử Phiên Kiểm tra (Quiz Reports)
            </h3>
            {quizReports.length === 0 ? (
              <div className="text-xs text-slate-500 py-4">
                Chưa có báo cáo Quiz nào. Hãy hoàn thành một bài kiểm tra tại Training Center.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="text-slate-500 border-b border-slate-200 dark:border-cyan-500/15">
                    <tr>
                      <th className="py-2 pr-3">THỜI GIAN</th>
                      <th className="py-2 pr-3">CHỦ ĐỀ</th>
                      <th className="py-2 pr-3">ĐIỂM</th>
                      <th className="py-2 pr-3">CHÍNH XÁC</th>
                      <th className="py-2 pr-3">THỜI LƯỢNG</th>
                      <th className="py-2">PHẦN THƯỞNG</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-cyan-500/10">
                    {quizReports.map((qr) => {
                      const mod = modules.find((m) => m.id === qr.moduleId);
                      return (
                        <tr key={qr.id}>
                          <td className="py-2.5 pr-3 text-slate-500 tabular-nums">
                            {new Date(qr.date).toLocaleString('vi-VN')}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-900 dark:text-white font-sans font-medium">
                            {mod ? mod.name : 'Tổng hợp Đa ngành'}
                          </td>
                          <td className="py-2.5 pr-3 tabular-nums">
                            {qr.correctCount}/{qr.totalQuestions}
                          </td>
                          <td className="py-2.5 pr-3 text-emerald-400 font-bold tabular-nums">
                            {qr.accuracy}%
                          </td>
                          <td className="py-2.5 pr-3 tabular-nums">{qr.durationSeconds}s</td>
                          <td className="py-2.5 text-cyan-400 tabular-nums">
                            +{qr.expEarned} EXP · +{qr.rpEarned} RP
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ARCHIVES */}
      {tab === 'archives' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'OPERATION', 'TRAINING', 'SIMULATION', 'BATTLE', 'TECH', 'RANK', 'ARMORY'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setArchiveFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    archiveFilter === cat
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                      : 'bg-white dark:bg-[#0B1221] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-cyan-500/15'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-cyan-400" />
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Nhật ký Tác chiến ({filteredRecords.length})
                </h3>
              </div>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {filteredRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-[#060A12] border border-slate-200 dark:border-cyan-500/15"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 shrink-0">
                        {rec.category}
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-200">
                        {rec.summary}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                      {new Date(rec.timestamp).toLocaleString('vi-VN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Completed Operations Archive */}
            <div className="rounded-xl bg-white dark:bg-[#0B1221] border border-slate-200 dark:border-cyan-500/20 p-5 space-y-3 h-fit">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Hồ sơ Operations đã xong
                </h3>
              </div>
              {operations.filter((o) => o.status === 'claimed').length === 0 ? (
                <div className="text-xs text-slate-500">
                  Chưa có Operation nào hoàn tất. Hoàn thành nhiệm vụ để lưu báo cáo tổng kết tại đây.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {operations
                    .filter((o) => o.status === 'claimed')
                    .map((op) => (
                      <div
                        key={op.id}
                        className="rounded-lg bg-slate-50 dark:bg-[#060A12] border border-emerald-500/20 p-3"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{op.codename}</span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white mt-1">
                          {op.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {op.completionReport}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
