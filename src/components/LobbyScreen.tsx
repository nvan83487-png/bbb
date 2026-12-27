import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  FileText,
  Frame,
  HeartHandshake,
  Image as ImageIcon,
  PencilLine,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Shuffle,
  Trash2,
  Upload
} from 'lucide-react';
import type {
  AchievementCategory,
  AchievementProgressState,
  AvatarBorderConfig,
  ConquestDifficulty,
  MatchStats,
  PageBgConfig,
  PlayerClassId,
  PlayerProfile,
  SidePreference,
  WaifuCharacter,
  WaifuProgress
} from '../types/chess';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_RARITY_META,
  ACHIEVEMENTS,
  getAchievementProgressValue,
  getAchievementSummary,
  PLAYER_BORDER_PRESETS
} from '../utils/achievements';
import { CONQUEST_DIFFICULTIES, getRelationshipStatus } from '../utils/waifuSystems';
import { loadImageFilePreservingGif, putMediaData } from '../utils/mediaStore';
import { PAGE_BG_PRESETS } from '../data/defaultWaifus';
import { getPlayerClassDef, normalizePlayerClassId, PLAYER_CLASSES } from '../utils/playerClasses';
import { resolveWaifuVisuals } from '../utils/waifuSkins';
import { WaifuAvatar } from './WaifuAvatar';

function ClassIcon({ id, className }: { id: PlayerClassId; className?: string }) {
  switch (id) {
    case 'tactician':
      return <BookOpen className={className} />;
    case 'empath':
      return <HeartHandshake className={className} />;
    case 'mindgamer':
      return <Eye className={className} />;
    case 'charmer':
      return <Compass className={className} />;
    case 'stoic':
    default:
      return <Shield className={className} />;
  }
}

export type LobbyTab = 'play' | 'profile' | 'characters' | 'achievements';

interface LobbyScreenProps {
  waifus: WaifuCharacter[];
  activeWaifuId: string;
  sidePreference: SidePreference;
  difficulty: ConquestDifficulty;
  statsMap: Record<string, MatchStats>;
  progressMap: Record<string, WaifuProgress>;
  mediaMap: Record<string, string>;
  borderByWaifu: Record<string, AvatarBorderConfig>;
  playerProfile: PlayerProfile;
  achievementState: AchievementProgressState;
  pageBg: PageBgConfig;
  initialTab?: LobbyTab;
  onEnterBoard: (waifuId: string, side: SidePreference, difficulty: ConquestDifficulty) => void;
  onSaveProfile: (next: PlayerProfile) => void;
  onOpenPageBgEditor: () => void;
  onQuickPageBgPreset: (presetId: string) => void;
  onSelectWaifuForPlay: (waifuId: string) => void;
  onCreateWaifu: () => void;
  onEditWaifu: (waifu: WaifuCharacter) => void;
  onOpenCharacterDetail?: (waifu: WaifuCharacter) => void;
  onOpenWaifuBorder: (waifu: WaifuCharacter) => void;
  onImportTxt: (file: File) => void;
  onExportTxt: (waifu: WaifuCharacter) => void;
  onDownloadSampleTxt: () => void;
  onResetWaifuAffection: (waifuId: string) => void;
  onDeleteWaifu: (waifuId: string) => void;
}

const ACCEPTED_MEDIA =
  '.png,.jpg,.jpeg,.webp,.svg,.gif,image/png,image/jpeg,image/webp,image/svg+xml,image/gif';

const PAGE_SIZE = 20;

function resolveMedia(ref: string | undefined, mediaMap: Record<string, string>): string {
  if (!ref) return '';
  if (ref.startsWith('idb:')) return mediaMap[ref] ?? '';
  return ref;
}

export function LobbyScreen({
  waifus,
  activeWaifuId,
  sidePreference,
  difficulty,
  statsMap,
  progressMap,
  mediaMap,
  borderByWaifu,
  playerProfile,
  achievementState,
  pageBg,
  initialTab = 'play',
  onEnterBoard,
  onSaveProfile,
  onOpenPageBgEditor,
  onQuickPageBgPreset,
  onSelectWaifuForPlay,
  onCreateWaifu,
  onEditWaifu,
  onOpenCharacterDetail,
  onOpenWaifuBorder,
  onImportTxt,
  onExportTxt,
  onDownloadSampleTxt,
  onResetWaifuAffection,
  onDeleteWaifu
}: LobbyScreenProps) {
  const [tab, setTab] = useState<LobbyTab>(initialTab);
  const [selectedWaifuId, setSelectedWaifuId] = useState<string>(activeWaifuId);
  const [randomMode, setRandomMode] = useState(false);
  const [side, setSide] = useState<SidePreference>(sidePreference);
  const [diff, setDiff] = useState<ConquestDifficulty>(difficulty);

  // Profile editor draft
  const [draftName, setDraftName] = useState(playerProfile.name);
  const [draftAge, setDraftAge] = useState(playerProfile.age);
  const [draftTitle, setDraftTitle] = useState(playerProfile.title);
  const [draftBio, setDraftBio] = useState(playerProfile.bio);
  const [draftAvatar, setDraftAvatar] = useState(playerProfile.avatar);
  const [draftBorderId, setDraftBorderId] = useState(playerProfile.borderPresetId || 'brass');
  const [draftClass, setDraftClass] = useState<PlayerClassId>(
    normalizePlayerClassId(playerProfile.playerClass)
  );
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const profileImgRef = useRef<HTMLInputElement>(null);

  // Character list state
  const txtInputRef = useRef<HTMLInputElement>(null);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Achievements pagination & filter state
  const [achStatus, setAchStatus] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [achCat, setAchCat] = useState<AchievementCategory | 'all'>('all');
  const [achQuery, setAchQuery] = useState('');
  const [achPage, setAchPage] = useState(1);

  useEffect(() => {
    setSelectedWaifuId(activeWaifuId);
  }, [activeWaifuId]);

  useEffect(() => {
    setDraftName(playerProfile.name);
    setDraftAge(playerProfile.age);
    setDraftTitle(playerProfile.title);
    setDraftBio(playerProfile.bio);
    setDraftAvatar(playerProfile.avatar);
    setDraftBorderId(playerProfile.borderPresetId || 'brass');
    setDraftClass(normalizePlayerClassId(playerProfile.playerClass));
  }, [playerProfile]);

  const totalStats = useMemo(() => {
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const s of Object.values(statsMap)) {
      wins += s.wins ?? 0;
      draws += s.draws ?? 0;
      losses += s.losses ?? 0;
    }
    const total = wins + draws + losses;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
    return { wins, draws, losses, total, winRate };
  }, [statsMap]);

  const achSummary = useMemo(
    () => getAchievementSummary(achievementState),
    [achievementState]
  );

  const selectedWaifu = useMemo(
    () => waifus.find((w) => w.id === selectedWaifuId) ?? waifus[0],
    [waifus, selectedWaifuId]
  );

  const filteredAchievements = useMemo(() => {
    const q = achQuery.trim().toLowerCase();
    return ACHIEVEMENTS.filter((a) => {
      const isUnlocked = Boolean(achievementState.unlocked[a.id]);
      if (achStatus === 'unlocked' && !isUnlocked) return false;
      if (achStatus === 'locked' && isUnlocked) return false;
      if (achCat !== 'all' && a.category !== achCat) return false;
      if (q && !a.name.toLowerCase().includes(q) && !a.condition.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [achStatus, achCat, achQuery, achievementState.unlocked]);

  const totalPages = Math.max(1, Math.ceil(filteredAchievements.length / PAGE_SIZE));
  const safePage = Math.min(achPage, totalPages);
  const pageAchievements = useMemo(
    () => filteredAchievements.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredAchievements, safePage]
  );

  const handleLaunchGame = () => {
    const targetId = randomMode
      ? waifus[Math.floor(Math.random() * waifus.length)]?.id ?? selectedWaifuId
      : selectedWaifu?.id ?? activeWaifuId;
    onEnterBoard(targetId, side, diff);
  };

  const handleUploadProfileAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const loaded = await loadImageFilePreservingGif(file, {
        maxDim: 512,
        preserveOriginal: true
      });
      const ref = await putMediaData(`player:avatar:${Date.now()}`, loaded.dataUrl);
      setDraftAvatar(ref);
      const next: PlayerProfile = {
        ...playerProfile,
        name: draftName.trim() || playerProfile.name,
        age: draftAge.trim(),
        title: draftTitle.trim(),
        bio: draftBio.trim(),
        avatar: ref,
        borderPresetId: draftBorderId,
        playerClass: draftClass
      };
      onSaveProfile(next);
      setProfileNotice('Đã lưu avatar người chơi vào IndexedDB.');
    } catch {
      setProfileNotice('Không thể đọc ảnh avatar này.');
    }
  };

  const handleSaveProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: draftName.trim() || 'Kỳ thủ ẩn danh',
      age: draftAge.trim(),
      title: draftTitle.trim() || 'Tân binh câu lạc bộ',
      bio: draftBio.trim(),
      avatar: draftAvatar,
      borderPresetId: draftBorderId,
      playerClass: draftClass
    });
    setProfileNotice('Đã lưu hồ sơ người chơi & chức nghiệp.');
  };

  const activeClassDef = getPlayerClassDef(draftClass);

  const playerBorderPreset =
    PLAYER_BORDER_PRESETS.find((p) => p.id === draftBorderId) ?? PLAYER_BORDER_PRESETS[0];
  const resolvedPlayerAvatar = resolveMedia(draftAvatar, mediaMap);

  return (
    <div className="relative z-[2] min-h-screen flex flex-col bg-transparent text-[#ede8de]">
      {/* Editorial Lobby Header */}
      <header className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-4 border-b border-[#ebe4d6]/14 flex items-center justify-between gap-4 min-w-0">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#ede8de] whitespace-nowrap">
            Cờ Vua Waifu
          </h1>
          <span className="hidden sm:inline font-mono text-[11px] text-[#9a958b] tabular-nums whitespace-nowrap truncate">
            {playerProfile.name} · {getPlayerClassDef(playerProfile.playerClass).badgeLabel} · {achSummary.unlockedCount}/{achSummary.total} thành tựu
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPageBgEditor}
            title="Đổi nền trang / GIF (lưu IndexedDB)"
            className="ed-btn py-1.5 px-2.5 text-[11px] sm:text-xs"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#c8a96e]" />
            <span>Nền / GIF</span>
          </button>
          <button
            type="button"
            onClick={handleLaunchGame}
            className="ed-btn-primary py-1.5 px-3 text-[11px] sm:text-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Vào bàn cờ</span>
          </button>
        </div>
      </header>

      {/* Main Lobby Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5 bg-transparent">
        {/* 4-Section Editorial Underline Navigation */}
        <div className="flex flex-wrap items-end justify-between gap-3 ed-tablist">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto custom-scroll max-w-full" role="tablist" aria-label="Các khu vực sảnh chờ">
            {([
              { id: 'play', full: 'Play', short: 'Play' },
              { id: 'profile', full: 'Hồ sơ', short: 'Hồ sơ' },
              { id: 'characters', full: `List Character (${waifus.length})`, short: `Nhân vật (${waifus.length})` },
              { id: 'achievements', full: `Thành tựu (${achSummary.unlockedCount}/100)`, short: `Thành tựu (${achSummary.unlockedCount})` }
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className="ed-tab text-[12px] sm:text-[13px] px-2 sm:px-3 pb-2.5 whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.full}</span>
              </button>
            ))}
          </div>

          {/* Quick Inline Page Background Preset Switcher (shares IndexedDB) */}
          <div className="hidden md:flex items-center gap-2 pb-2 text-[10.5px] text-[#9a958b]">
            <span>Nền:</span>
            {PAGE_BG_PRESETS.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onQuickPageBgPreset(p.id)}
                className={`pb-0.5 border-b cursor-pointer transition-colors whitespace-nowrap ${
                  pageBg.presetId === p.id && !pageBg.image
                    ? 'text-[#ede8de] border-[#c8a96e]'
                    : 'text-[#9a958b] border-transparent hover:text-[#ede8de]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* === SECTION 1: PLAY === */}
        {tab === 'play' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Quick opponent picker */}
            <section className="lg:col-span-7 ed-surface p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe4d6]/12 pb-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                    Chọn đối thủ
                  </h2>
                  <p className="text-[11.5px] text-[#9a958b] mt-0.5">
                    Chọn nhanh một kỳ thủ từ thư viện hoặc để ngẫu nhiên trước khi vào bàn
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (waifus.length > 0) {
                      const pick = waifus[Math.floor(Math.random() * waifus.length)];
                      setSelectedWaifuId(pick.id);
                    }
                    setRandomMode((v) => !v);
                  }}
                  className={randomMode ? 'ed-btn-primary py-1.5 px-2.5 text-[11px]' : 'ed-btn py-1.5 px-2.5 text-[11px]'}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{randomMode ? 'Đang chọn ngẫu nhiên' : 'Random'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto custom-scroll pr-1">
                {waifus.map((w) => {
                  const active = !randomMode && selectedWaifu?.id === w.id;
                  const s = statsMap[w.id] ?? { wins: 0, draws: 0, losses: 0 };
                  const prog = progressMap[w.id];
                  const rel = getRelationshipStatus(w, prog?.affection ?? 0);
                  const borderCfg = borderByWaifu[w.id];
                  const resolvedBorder = borderCfg
                    ? { ...borderCfg, frameImage: resolveMedia(borderCfg.frameImage, mediaMap) }
                    : undefined;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setRandomMode(false);
                        setSelectedWaifuId(w.id);
                        onSelectWaifuForPlay(w.id);
                      }}
                      className={`flex items-center gap-3 p-3 text-left transition-colors cursor-pointer ${
                        active ? 'ed-card-active' : 'ed-card hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      <WaifuAvatar
                        src={resolveMedia(resolveWaifuVisuals(w).avatarRef, mediaMap)}
                        name={w.name}
                        emotion="neutral"
                        accentColor={resolveWaifuVisuals(w).accentColor || '#c8a96e'}
                        borderConfig={resolvedBorder}
                        sizeClass="w-12 h-12"
                        shape="square"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="font-display text-sm font-semibold text-[#ede8de] truncate">
                          {w.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10.5px] text-[#9a958b]">
                          <span className="font-mono text-[#c8a96e] tabular-nums">
                            ELO {w.elo}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{w.role}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-[#9a958b]">
                          <span className="font-sans">{rel.current.name}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {s.wins}/{s.draws}/{s.losses}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right: Match Settings & Launch */}
            <aside className="lg:col-span-5 ed-surface p-4 sm:p-5 space-y-4">
              <div className="border-b border-[#ebe4d6]/12 pb-3">
                <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                  Thiết lập trận đấu
                </h2>
                <p className="text-[11.5px] text-[#9a958b] mt-0.5">
                  Độ khó chỉ nhân điểm thân mật & tỉ lệ sự kiện (giữ nguyên ELO gốc)
                </p>
              </div>

              {/* Player vs Opponent Matchup */}
              <div className="ed-card p-3 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-10 h-10 shrink-0 overflow-hidden bg-[#171a20] flex items-center justify-center font-display font-semibold text-[#ede8de]"
                    style={{
                      border: `${playerBorderPreset.width}px ${playerBorderPreset.style} ${playerBorderPreset.color}`,
                      borderRadius: `${playerBorderPreset.radius}px`
                    }}
                  >
                    {resolvedPlayerAvatar ? (
                      <img
                        src={resolvedPlayerAvatar}
                        alt={playerProfile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      playerProfile.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-[#ede8de] truncate">
                      {playerProfile.name}
                    </div>
                    <div className="text-[10.5px] font-mono tabular-nums text-[#9a958b] truncate">
                      {getPlayerClassDef(playerProfile.playerClass).badgeLabel} · {totalStats.wins}/{totalStats.draws}/{totalStats.losses}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#9a958b] shrink-0">vs</span>
                <div className="text-right min-w-0">
                  <div className="font-medium text-[#ede8de] truncate">
                    {randomMode ? 'Ngẫu nhiên' : selectedWaifu?.name ?? '—'}
                  </div>
                  <div className="text-[10.5px] font-mono tabular-nums text-[#c8a96e]">
                    {randomMode ? 'ELO ?' : `ELO ${selectedWaifu?.elo ?? 0}`}
                  </div>
                </div>
              </div>

              {/* Side Preference */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#9a958b]">Phe thi đấu</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'w', label: 'Trắng' },
                    { id: 'b', label: 'Đen' },
                    { id: 'random', label: 'Ngẫu nhiên' }
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSide(opt.id)}
                      className={`py-2 px-2 text-xs font-medium cursor-pointer transition-colors ${
                        side === opt.id ? 'ed-card-active text-[#ede8de]' : 'ed-card text-[#9a958b] hover:text-[#ede8de]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conquest Difficulty */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#9a958b]">Độ khó chinh phục</div>
                <div className="grid grid-cols-2 gap-2">
                  {CONQUEST_DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDiff(d.id)}
                      className={`p-2.5 text-left cursor-pointer transition-colors ${
                        diff === d.id ? 'ed-card-active' : 'ed-card hover:border-[#ebe4d6]/28'
                      }`}
                    >
                      <div className="text-xs font-medium text-[#ede8de]">{d.label}</div>
                      <div className="text-[10px] font-mono tabular-nums text-[#9a958b] mt-0.5">
                        Thân mật ×{d.affectionMult.toFixed(1)} · SK +{Math.round(d.eventChanceBonus * 100)}%
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleLaunchGame}
                data-testid="lobby-enter-board"
                className="ed-btn-primary w-full py-2.5 text-sm"
              >
                <Play className="w-4 h-4" />
                <span>Vào bàn cờ</span>
              </button>

              {/* Quiet Editorial Stats Strip */}
              <div className="flex items-center justify-between pt-2 border-t border-[#ebe4d6]/12 text-[11px] font-mono tabular-nums text-[#9a958b]">
                <span>Tỉ lệ thắng {totalStats.winRate}%</span>
                <span>Chuỗi {achievementState.stats.bestWinStreak}</span>
                <span>{achSummary.unlockedCount}/100 ({achSummary.percent}%)</span>
              </div>
            </aside>
          </div>
        )}

        {/* === SECTION 2: HỒ SƠ NGƯỜI CHƠI === */}
        {tab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-5 ed-surface p-5 space-y-4">
              <div className="border-b border-[#ebe4d6]/12 pb-3">
                <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                  Thẻ kỳ thủ
                </h2>
                <p className="text-[11.5px] text-[#9a958b] mt-0.5">
                  Lưu trực tiếp vào IndexedDB & đồng bộ trong bản sao lưu JSON
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 shrink-0 overflow-hidden bg-[#111317] flex items-center justify-center font-display text-2xl font-semibold text-[#ede8de]"
                  style={{
                    border: `${playerBorderPreset.width}px ${playerBorderPreset.style} ${playerBorderPreset.color}`,
                    borderRadius: `${playerBorderPreset.radius}px`
                  }}
                >
                  {resolvedPlayerAvatar ? (
                    <img
                      src={resolvedPlayerAvatar}
                      alt={draftName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    (draftName || 'K').slice(0, 1).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-display text-base font-semibold text-[#ede8de] truncate">
                    {draftName || 'Kỳ thủ ẩn danh'}
                  </div>
                  <div className="text-xs text-[#c8a96e] truncate">
                    {activeClassDef.name} · {draftTitle || 'Tân binh câu lạc bộ'}
                    {draftAge ? ` · ${draftAge} tuổi` : ''}
                  </div>
                  <p className="text-[11.5px] text-[#9a958b] leading-snug line-clamp-2">
                    {draftBio || 'Chưa có mô tả.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={profileImgRef}
                  type="file"
                  accept={ACCEPTED_MEDIA}
                  className="hidden"
                  onChange={handleUploadProfileAvatar}
                />
                <button
                  type="button"
                  onClick={() => profileImgRef.current?.click()}
                  className="ed-btn py-1.5 px-3 text-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Tải Avatar (PNG/GIF)
                </button>
                {draftAvatar && (
                  <button
                    type="button"
                    onClick={() => setDraftAvatar('')}
                    className="ed-btn-danger py-1.5 px-2.5 text-xs"
                  >
                    Gỡ ảnh
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-[#9a958b]">Viền Avatar</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PLAYER_BORDER_PRESETS.map((bp) => (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => setDraftBorderId(bp.id)}
                      className={`py-1.5 px-2 text-[11px] cursor-pointer flex items-center gap-1.5 ${
                        draftBorderId === bp.id ? 'ed-card-active text-[#ede8de]' : 'ed-card text-[#9a958b]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-[2px] shrink-0"
                        style={{ border: `2px ${bp.style} ${bp.color}` }}
                      />
                      <span className="truncate">{bp.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#ebe4d6]/12 text-center">
                <div className="ed-card py-2.5 px-1">
                  <div className="font-mono text-base font-semibold text-[#ede8de] tabular-nums">
                    {totalStats.wins}/{totalStats.draws}/{totalStats.losses}
                  </div>
                  <div className="text-[10px] text-[#9a958b] mt-0.5">Thắng / Hòa / Thua</div>
                </div>
                <div className="ed-card py-2.5 px-1">
                  <div className="font-mono text-base font-semibold text-[#c8a96e] tabular-nums">
                    {achSummary.unlockedCount}/100
                  </div>
                  <div className="text-[10px] text-[#9a958b] mt-0.5">Thành tựu đã mở</div>
                </div>
                <div className="ed-card py-2.5 px-1">
                  <div className="font-mono text-base font-semibold text-[#ede8de] tabular-nums">
                    {totalStats.winRate}%
                  </div>
                  <div className="text-[10px] text-[#9a958b] mt-0.5">Tỉ lệ thắng</div>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 ed-surface p-5">
              <form onSubmit={handleSaveProfileSubmit} className="space-y-4">
                <div className="border-b border-[#ebe4d6]/12 pb-3">
                  <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                    Chỉnh sửa thông tin
                  </h2>
                </div>

                {profileNotice && (
                  <div className="ed-toast w-full max-w-none" role="status">
                    <span>{profileNotice}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="sm:col-span-2 flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Tên hiển thị
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      data-testid="player-name-input"
                      placeholder="Nhập tên của bạn"
                      className="ed-input py-2"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                    Tuổi
                    <input
                      type="text"
                      value={draftAge}
                      onChange={(e) => setDraftAge(e.target.value)}
                      placeholder="VD: 22"
                      className="ed-input py-2 font-mono tabular-nums"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Danh xưng
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="VD: Người săn đại kiện tướng"
                    className="ed-input py-2"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#9a958b]">
                  Bio ngắn
                  <textarea
                    rows={3}
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    placeholder="Phong cách đánh cờ hoặc ghi chú cá nhân..."
                    className="ed-input py-2 resize-none"
                  />
                </label>

                <div className="space-y-2 pt-2 border-t border-[#ebe4d6]/12">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#9a958b]">
                      Chức nghiệp kỳ thủ
                    </span>
                    <span className="text-[10.5px] text-[#c8a96e] font-mono">
                      Đang chọn: {activeClassDef.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PLAYER_CLASSES.map((cls) => {
                      const active = draftClass === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          data-testid={`class-card-${cls.id}`}
                          onClick={() => {
                            setDraftClass(cls.id);
                            onSaveProfile({
                              ...playerProfile,
                              name: draftName.trim() || playerProfile.name,
                              age: draftAge.trim(),
                              title: draftTitle.trim() || playerProfile.title,
                              bio: draftBio.trim(),
                              avatar: draftAvatar,
                              borderPresetId: draftBorderId,
                              playerClass: cls.id
                            });
                            setProfileNotice(`Đã đổi chức nghiệp sang ${cls.name}.`);
                          }}
                          className={`p-2.5 text-left transition-colors cursor-pointer space-y-1 ${
                            active ? 'ed-card-active' : 'ed-card hover:border-[#ebe4d6]/28'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#ede8de]">
                            <ClassIcon
                              id={cls.id}
                              className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#c8a96e]' : 'text-[#9a958b]'}`}
                            />
                            <span className="truncate">{cls.name}</span>
                            <span className="text-[10px] font-mono text-[#9a958b] ml-auto">
                              {cls.englishName}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-[#9a958b] leading-snug">
                            {cls.passiveLine}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#ebe4d6]/12">
                  <button type="submit" data-testid="save-player-profile" className="ed-btn-primary py-2 px-4">
                    Lưu hồ sơ
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* === SECTION 3: LIST CHARACTER === */}
        {tab === 'characters' && (
          <section className="ed-surface p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe4d6]/12 pb-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                  Danh sách nhân vật ({waifus.length})
                </h2>
                <p className="text-[11.5px] text-[#9a958b] mt-0.5">
                  Import/Export file .txt, tạo hoặc sửa nhanh, đổi avatar/viền và reset tình cảm riêng từng Waifu
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={txtInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) onImportTxt(f);
                  }}
                />
                <button type="button" onClick={onDownloadSampleTxt} className="ed-btn py-1.5 px-2.5 text-[11px]">
                  <FileText className="w-3.5 h-3.5" />
                  Mẫu .txt
                </button>
                <button type="button" onClick={() => txtInputRef.current?.click()} className="ed-btn py-1.5 px-2.5 text-[11px]">
                  <Upload className="w-3.5 h-3.5" />
                  Import .txt
                </button>
                <button type="button" onClick={onCreateWaifu} className="ed-btn-primary py-1.5 px-3 text-[11px]">
                  <Plus className="w-3.5 h-3.5" />
                  Tạo mới
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {waifus.map((w) => {
                const s = statsMap[w.id] ?? { wins: 0, draws: 0, losses: 0 };
                const prog = progressMap[w.id];
                const rel = getRelationshipStatus(w, prog?.affection ?? 0);
                const borderCfg = borderByWaifu[w.id];
                const resolvedBorder = borderCfg
                  ? { ...borderCfg, frameImage: resolveMedia(borderCfg.frameImage, mediaMap) }
                  : undefined;
                const confirmingReset = confirmResetId === w.id;
                const confirmingDelete = confirmDeleteId === w.id;

                const visuals = resolveWaifuVisuals(w);
                return (
                  <div key={w.id} className="ed-card p-3.5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => (onOpenCharacterDetail ? onOpenCharacterDetail(w) : onEditWaifu(w))}
                      data-testid={`open-character-${w.id}`}
                      className="flex items-start gap-3 min-w-0 text-left cursor-pointer group"
                    >
                      <WaifuAvatar
                        src={resolveMedia(visuals.avatarRef, mediaMap)}
                        name={w.name}
                        emotion="neutral"
                        accentColor={visuals.accentColor || '#c8a96e'}
                        borderConfig={resolvedBorder}
                        sizeClass="w-14 h-14"
                        shape="square"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-[#ede8de] group-hover:text-[#c8a96e] transition-colors truncate">
                            {w.name}
                          </h3>
                          <span className="font-mono text-[11px] font-semibold text-[#c8a96e] tabular-nums shrink-0">
                            ELO {w.elo}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9a958b] truncate">
                          {w.role} · {w.personality}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[10.5px] font-mono tabular-nums text-[#9a958b]">
                          <span className="font-sans text-[#ede8de]/85">
                            Mốc {rel.current.level}: {rel.current.name} ({prog?.affection ?? 0})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {s.wins}/{s.draws}/{s.losses}
                          </span>
                          {visuals.activeSkin && !visuals.activeSkin.isDefault && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-sans text-[#c8a96e]">
                                Skin: {visuals.activeSkin.name}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#ebe4d6]/10">
                      <button
                        type="button"
                        onClick={() => onEnterBoard(w.id, side, diff)}
                        className="ed-btn-primary py-1 px-2.5 text-[11px]"
                      >
                        <Play className="w-3 h-3" />
                        Đấu
                      </button>
                      <button
                        type="button"
                        onClick={() => (onOpenCharacterDetail ? onOpenCharacterDetail(w) : onEditWaifu(w))}
                        className="ed-btn py-1 px-2 text-[11px]"
                      >
                        <PencilLine className="w-3 h-3" />
                        Chi tiết / Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenWaifuBorder(w)}
                        className="ed-btn py-1 px-2 text-[11px]"
                      >
                        <Frame className="w-3 h-3" />
                        Viền
                      </button>
                      <button
                        type="button"
                        onClick={() => onExportTxt(w)}
                        className="ed-btn py-1 px-2 text-[11px]"
                      >
                        <Download className="w-3 h-3" />
                        .txt
                      </button>

                      {confirmingReset ? (
                        <button
                          type="button"
                          onClick={() => {
                            onResetWaifuAffection(w.id);
                            setConfirmResetId(null);
                          }}
                          className="ed-btn-danger py-1 px-2 text-[11px]"
                        >
                          Xác nhận reset
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setConfirmResetId(w.id);
                          }}
                          className="ed-btn py-1 px-2 text-[11px]"
                          title="Reset điểm tình cảm & trạng thái rạn nứt"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset TC
                        </button>
                      )}

                      {waifus.length > 1 && (
                        confirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWaifu(w.id);
                              setConfirmDeleteId(null);
                            }}
                            className="ed-btn-danger py-1 px-2 text-[11px] ml-auto"
                          >
                            Xác nhận xóa
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmResetId(null);
                              setConfirmDeleteId(w.id);
                            }}
                            className="ed-btn py-1 px-2 text-[11px] ml-auto text-[#e0a29e]"
                            aria-label={`Xóa ${w.name}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* === SECTION 4: 100 THÀNH TỰU === */}
        {tab === 'achievements' && (
          <section className="ed-surface p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#ebe4d6]/12 pb-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#ede8de]">
                  Thành tựu ({achSummary.unlockedCount}/{achSummary.total})
                </h2>
                <p className="text-[11.5px] text-[#9a958b] mt-0.5">
                  Tự động mở khóa sau mỗi nước cờ, cuộc trò chuyện, sự kiện và ván đấu
                </p>
              </div>
              <div className="w-full sm:w-56 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-[#9a958b]">Tiến độ</span>
                  <span className="text-[#c8a96e] font-semibold">{achSummary.percent}%</span>
                </div>
                <div className="h-[4px] w-full bg-[#ebe4d6]/12 rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#c8a96e] transition-all duration-300"
                    style={{ width: `${achSummary.percent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Filters: status + search */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-3">
                {([
                  { id: 'all', label: 'Tất cả' },
                  { id: 'unlocked', label: 'Đã mở' },
                  { id: 'locked', label: 'Chưa mở' }
                ] as const).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setAchStatus(st.id);
                      setAchPage(1);
                    }}
                    className={`pb-0.5 text-xs font-medium border-b cursor-pointer transition-colors whitespace-nowrap ${
                      achStatus === st.id
                        ? 'text-[#ede8de] border-[#c8a96e]'
                        : 'text-[#9a958b] border-transparent hover:text-[#ede8de]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#9a958b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={achQuery}
                  onChange={(e) => {
                    setAchQuery(e.target.value);
                    setAchPage(1);
                  }}
                  placeholder="Tìm tên hoặc điều kiện..."
                  className="ed-input w-full pl-8 py-1.5"
                />
              </div>
            </div>

            {/* Category Underline Filter */}
            <div className="flex items-center gap-1 overflow-x-auto custom-scroll ed-tablist">
              {ACHIEVEMENT_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setAchCat(c.id);
                    setAchPage(1);
                  }}
                  className={`ed-tab py-2 px-2.5 text-[11px] ${achCat === c.id ? 'is-active' : ''}`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Paginated Achievement Grid (20 items/page keeps DOM light) */}
            {pageAchievements.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#9a958b]">
                Không tìm thấy thành tựu nào khớp bộ lọc.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pageAchievements.map((ach) => {
                  const unlockedAt = achievementState.unlocked[ach.id];
                  const unlocked = Boolean(unlockedAt);
                  const rMeta = ACHIEVEMENT_RARITY_META[ach.rarity];
                  const curVal = ach.target
                    ? getAchievementProgressValue(ach.id, achievementState.stats)
                    : 0;
                  const pct = ach.target ? Math.min(100, Math.round((curVal / ach.target) * 100)) : 0;

                  return (
                    <div
                      key={ach.id}
                      className={`p-3 flex flex-col gap-1.5 ${
                        unlocked ? 'ed-card-active' : 'ed-card opacity-85'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={`text-xs font-semibold truncate ${unlocked ? 'text-[#ede8de]' : 'text-[#ede8de]/80'}`}>
                          {ach.name}
                        </span>
                        <span className={`text-[10px] font-mono shrink-0 ${rMeta.textClass}`}>
                          {rMeta.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9a958b] leading-snug">
                        {ach.condition}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1 text-[10px] font-mono tabular-nums text-[#9a958b]">
                        <span>{unlocked ? `Đã mở · ${unlockedAt.slice(0, 10)}` : 'Chưa mở'}</span>
                        {ach.target ? (
                          <span className={unlocked ? 'text-[#c8a96e]' : ''}>
                            {curVal}/{ach.target}
                          </span>
                        ) : null}
                      </div>
                      {ach.target ? (
                        <div className="h-[2px] w-full bg-[#ebe4d6]/12 overflow-hidden">
                          <div
                            className="h-full bg-[#c8a96e]"
                            style={{ width: `${unlocked ? 100 : pct}%` }}
                          />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Footer */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ebe4d6]/12 text-[11px] font-mono tabular-nums text-[#9a958b]">
              <span>
                Hiển thị {pageAchievements.length}/{filteredAchievements.length} mốc
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setAchPage((p) => Math.max(1, p - 1))}
                  className="ed-btn py-1 px-2"
                  aria-label="Trang trước"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span>
                  Trang {safePage}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setAchPage((p) => Math.min(totalPages, p + 1))}
                  className="ed-btn py-1 px-2"
                  aria-label="Trang sau"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
