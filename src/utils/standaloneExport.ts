import type { WaifuCharacter } from '../types/chess';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  createDefaultAchievementStats,
  DEFAULT_PLAYER_PROFILE,
  PLAYER_BORDER_PRESETS
} from './achievements';
import { SAMPLE_WAIFU_TXT } from '../data/defaultWaifus';
import {
  ACTION_TONE_LABELS,
  DEFAULT_ACTION_MENU,
  DEFAULT_SPEECH_MENU,
  SPEECH_TONE_LABELS
} from '../data/interactionMenus';
import { PLAYER_CLASSES } from './playerClasses';

/**
 * Generates a complete, self-contained single-file HTML version of Cờ Vua Waifu
 * using Tailwind CSS CDN + chess.js CDN + Stockfish Worker (CDN Blob with JS Fallback)
 * + IndexedDB v2 (media + presets, GIF-safe, orphan cleanup)
 * synced with Start Menu / Lobby, Player Profile, 100 Achievements, editorial chess-journal theme,
 * ELO 400-3000, 9-tier Chess.com grades, Game Review with slide replay,
 * Mindgame/Bluff, Fractured States, 3-mode Rematch, WAAPI GIF-safe piece slide animation,
 * dynamic AI think delay + pacing modes + skip-wait, 11 square presets & textures,
 * 6 vector piece presets, and independent Page Backdrop (Nền trang) layer.
 */
export function buildStandaloneHtml(initialWaifus: WaifuCharacter[]): string {
  const safeJson = JSON.stringify(initialWaifus).replace(/</g, '\\u003c');
  const safeAchJson = JSON.stringify(
    ACHIEVEMENTS.map((a) => ({
      id: a.id,
      c: a.category,
      n: a.name,
      d: a.condition,
      r: a.rarity,
      t: a.target ?? 0
    }))
  ).replace(/</g, '\\u003c');
  const safeAchCatsJson = JSON.stringify(ACHIEVEMENT_CATEGORIES).replace(/</g, '\\u003c');
  const safeDefProfileJson = JSON.stringify(DEFAULT_PLAYER_PROFILE).replace(/</g, '\\u003c');
  const safeProfileBordersJson = JSON.stringify(PLAYER_BORDER_PRESETS).replace(/</g, '\\u003c');
  const safeDefAchStatsJson = JSON.stringify(createDefaultAchievementStats()).replace(/</g, '\\u003c');
  const safeSampleTxtJson = JSON.stringify(SAMPLE_WAIFU_TXT).replace(/</g, '\\u003c');
  const safeClassesJson = JSON.stringify(PLAYER_CLASSES).replace(/</g, '\\u003c');
  const safeSpeechMenuJson = JSON.stringify(DEFAULT_SPEECH_MENU).replace(/</g, '\\u003c');
  const safeActionMenuJson = JSON.stringify(DEFAULT_ACTION_MENU).replace(/</g, '\\u003c');
  const safeSpeechLabelsJson = JSON.stringify(SPEECH_TONE_LABELS).replace(/</g, '\\u003c');
  const safeActionLabelsJson = JSON.stringify(ACTION_TONE_LABELS).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cờ Vua Waifu — Phiên Bản Độc Lập</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    html, body { background: transparent !important; background-image: none !important; }
    body { font-family: 'Be Vietnam Pro', system-ui, sans-serif; color: #ede8de; overflow-x: hidden; margin: 0; }
    header, main { position: relative; z-index: 2; background: transparent !important; }
    #skin-modal.is-page-tab { background-color: rgba(0, 0, 0, 0.35) !important; }
    .font-display { font-family: 'Playfair Display', Georgia, serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
    .scroll-thin::-webkit-scrollbar { width: 5px; height: 5px; }
    .scroll-thin::-webkit-scrollbar-thumb { background: rgba(235, 228, 214, 0.2); border-radius: 4px; }
    @keyframes wcPacingPulse { 0%,100%{opacity:0.32;transform:scale(0.84);} 50%{opacity:1;transform:scale(1.15);} }
    .pacing-dot { display:inline-block; width:5px; height:5px; border-radius:999px; background:#c8a96e; animation:wcPacingPulse 1.15s ease-in-out infinite; }
    .pacing-dot-2 { animation-delay:0.2s; }
    .pacing-dot-3 { animation-delay:0.4s; }
    @media (prefers-reduced-motion: reduce) { .pacing-dot { animation:none; opacity:0.8; } }
    .ed-tab { border-bottom:2px solid transparent; padding:8px 12px; font-size:12px; color:#9a958b; transition:color .15s, border-color .15s; cursor:pointer; white-space:nowrap; }
    .ed-tab:hover { color:#ede8de; }
    .ed-tab.is-active { color:#ede8de; border-bottom-color:#c8a96e; font-weight:600; }
  </style>
</head>
<body class="min-h-screen flex flex-col relative">
  <div id="page-bg-layer" aria-hidden="true" class="fixed inset-0 overflow-hidden pointer-events-none transition-colors duration-200" style="z-index:0; background:#111317;">
    <img id="page-bg-img" alt="" class="hidden w-full h-full object-cover" />
  </div>
  <div id="page-bg-overlay" aria-hidden="true" class="fixed inset-0 pointer-events-none transition-colors duration-150" style="z-index:1; background:rgba(6,8,15,0.25);"></div>
  <img id="arena-bg-img" alt="" aria-hidden="true" class="hidden fixed inset-0 w-full h-full object-cover pointer-events-none" style="z-index:1;" />

  <!-- Start Menu / Lobby (default view, z-index 2, shares #page-bg-layer) -->
  <div id="lobby-screen" class="relative z-[2] flex-1 w-full max-w-[1160px] mx-auto px-3 sm:px-5 py-4 sm:py-6 flex flex-col gap-4 bg-transparent">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe4d6]/14 pb-3">
      <div class="min-w-0">
        <h1 class="font-display text-xl sm:text-2xl font-semibold text-[#ede8de] tracking-tight">Cờ Vua Waifu</h1>
        <p id="lobby-summary" class="font-mono text-[11px] text-[#9a958b] mt-0.5">0/0/0 · 0/100 thành tựu</p>
      </div>
      <div class="flex items-center gap-1.5 flex-wrap">
        <div id="lobby-bg-presets" class="flex items-center gap-1"></div>
        <button id="lobby-btn-bg" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#171a20] hover:bg-[#1d2128] border border-[#ebe4d6]/14 text-[11px] text-[#ede8de]">Nền / GIF</button>
      </div>
    </div>

    <div class="flex items-center gap-1 border-b border-[#ebe4d6]/14 overflow-x-auto scroll-thin" role="tablist">
      <button type="button" data-lobby-tab="play" class="ed-tab is-active">Play</button>
      <button type="button" data-lobby-tab="profile" class="ed-tab">Hồ sơ</button>
      <button type="button" data-lobby-tab="characters" class="ed-tab">List Character</button>
      <button type="button" data-lobby-tab="achievements" class="ed-tab">Thành tựu <span id="lobby-ach-count" class="font-mono text-[10px] text-[#c8a96e] ml-1">0/100</span></button>
    </div>

    <!-- Pane: Play -->
    <section id="lobby-pane-play" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9a958b]">Chọn đối thủ</h2>
          <button id="lobby-random-btn" type="button" class="py-1 px-2.5 rounded-[6px] bg-[#1d2128] hover:bg-[#252a33] border border-[#ebe4d6]/14 text-[11px]">Ngẫu nhiên</button>
        </div>
        <div id="lobby-opponents" class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto scroll-thin pr-1"></div>
      </div>
      <div class="lg:col-span-5 bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9a958b]">Thiết lập nhanh</h2>
        <div id="lobby-selected-card" class="flex items-center gap-3 p-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14"></div>
        <div>
          <div class="text-[11px] text-[#9a958b] mb-1.5">Phe cầm quân</div>
          <div class="grid grid-cols-3 gap-1.5">
            <button type="button" data-lobby-side="w" class="lobby-side-btn py-1.5 rounded-[6px] border text-xs">Trắng</button>
            <button type="button" data-lobby-side="b" class="lobby-side-btn py-1.5 rounded-[6px] border text-xs">Đen</button>
            <button type="button" data-lobby-side="random" class="lobby-side-btn py-1.5 rounded-[6px] border text-xs">Ngẫu nhiên</button>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-[#9a958b] mb-1.5">Độ khó chinh phục (nhân điểm thân mật)</div>
          <div class="grid grid-cols-2 gap-1.5">
            <button type="button" data-lobby-diff="relaxed" class="lobby-diff-btn py-1.5 px-2 rounded-[6px] border text-[11px]">Thư giãn ×0.8</button>
            <button type="button" data-lobby-diff="standard" class="lobby-diff-btn py-1.5 px-2 rounded-[6px] border text-[11px]">Tiêu chuẩn ×1.0</button>
            <button type="button" data-lobby-diff="pressure" class="lobby-diff-btn py-1.5 px-2 rounded-[6px] border text-[11px]">Áp lực ×1.35</button>
            <button type="button" data-lobby-diff="deadly" class="lobby-diff-btn py-1.5 px-2 rounded-[6px] border text-[11px]">Sinh tử ×1.75</button>
          </div>
        </div>
        <button id="lobby-enter-board" type="button" class="mt-auto w-full py-2.5 px-4 rounded-[6px] bg-[#c8a96e] hover:bg-[#d4b880] text-[#111317] font-semibold text-sm cursor-pointer">Vào bàn cờ</button>
      </div>
    </section>

    <!-- Pane: Profile -->
    <section id="lobby-pane-profile" class="hidden grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-5 bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col items-center text-center gap-3">
        <div id="lp-avatar-wrap" class="w-24 h-24 rounded-[6px] overflow-hidden bg-[#111317] flex items-center justify-center">
          <img id="lp-avatar-img" alt="" class="hidden w-full h-full object-cover" />
          <span id="lp-avatar-fallback" class="font-display text-2xl text-[#c8a96e]">K</span>
        </div>
        <div>
          <div id="lp-card-name" class="font-display text-lg font-semibold text-[#ede8de]"></div>
          <div id="lp-card-title" class="text-xs text-[#c8a96e]"></div>
          <div id="lp-card-bio" class="text-xs text-[#9a958b] mt-1 max-w-[280px]"></div>
        </div>
        <div class="w-full grid grid-cols-2 gap-2 pt-2 border-t border-[#ebe4d6]/12 font-mono text-[11px]">
          <div class="bg-[#111317] border border-[#ebe4d6]/10 rounded-[6px] p-2">
            <div class="text-[#9a958b]">Thắng / Hòa / Thua</div>
            <div id="lp-wdl" class="text-[#ede8de] font-semibold mt-0.5">0 / 0 / 0</div>
          </div>
          <div class="bg-[#111317] border border-[#ebe4d6]/10 rounded-[6px] p-2">
            <div class="text-[#9a958b]">Thành tựu</div>
            <div id="lp-ach" class="text-[#c8a96e] font-semibold mt-0.5">0 / 100</div>
          </div>
        </div>
        <label class="w-full py-1.5 px-3 rounded-[6px] bg-[#1d2128] hover:bg-[#252a33] border border-[#ebe4d6]/14 text-xs cursor-pointer">
          Tải Avatar (PNG/JPG/WEBP/SVG/GIF)
          <input id="lp-avatar-input" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" />
        </label>
      </div>
      <div class="lg:col-span-7 bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9a958b]">Chỉnh sửa hồ sơ người chơi</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label class="sm:col-span-2 text-[11px] text-[#9a958b] flex flex-col gap-1">Tên hiển thị
            <input id="lp-name" type="text" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]" />
          </label>
          <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Tuổi
            <input id="lp-age" type="text" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de] font-mono" />
          </label>
        </div>
        <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Danh xưng
          <input id="lp-title" type="text" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]" />
        </label>
        <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Giới thiệu ngắn (Bio)
          <textarea id="lp-bio" rows="2" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]"></textarea>
        </label>
        <div>
          <div class="text-[11px] text-[#9a958b] mb-1.5">Chức nghiệp (tác động thật lên gameplay)</div>
          <div id="lp-classes" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5"></div>
        </div>
        <div>
          <div class="text-[11px] text-[#9a958b] mb-1.5">Viền Avatar người chơi</div>
          <div id="lp-borders" class="grid grid-cols-3 sm:grid-cols-6 gap-1.5"></div>
        </div>
        <div class="flex justify-end pt-1">
          <button id="lp-save-btn" type="button" class="py-2 px-4 rounded-[6px] bg-[#c8a96e] hover:bg-[#d4b880] text-[#111317] font-semibold text-xs cursor-pointer">Lưu hồ sơ</button>
        </div>
      </div>
    </section>

    <!-- Pane: Characters -->
    <section id="lobby-pane-characters" class="hidden bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9a958b]">Danh sách nhân vật Waifu</h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <button id="lc-new-btn" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#c8a96e] text-[#111317] font-semibold text-[11px]">Quản lý đầy đủ</button>
          <label class="py-1.5 px-2.5 rounded-[6px] bg-[#1d2128] border border-[#ebe4d6]/14 text-[11px] cursor-pointer">
            Nhập .txt
            <input id="lc-import-txt" type="file" accept=".txt" class="hidden" />
          </label>
          <button id="lc-sample-txt" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#1d2128] border border-[#ebe4d6]/14 text-[11px]">Mẫu .txt</button>
        </div>
      </div>
      <div id="lc-list" class="grid grid-cols-1 md:grid-cols-2 gap-2.5"></div>
    </section>

    <!-- Pane: Achievements (100) -->
    <section id="lobby-pane-achievements" class="hidden bg-[#171a20]/95 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-xs font-semibold uppercase tracking-wider text-[#9a958b]">Hệ thống thành tựu (100 mốc khó)</h2>
          <div id="ach-progress-label" class="font-mono text-xs text-[#ede8de] mt-0.5">0 / 100 (0%)</div>
        </div>
        <div class="w-full sm:w-56 h-2 rounded-[4px] bg-[#111317] border border-[#ebe4d6]/12 overflow-hidden">
          <div id="ach-progress-bar" class="h-full bg-[#c8a96e] transition-all duration-300" style="width:0%"></div>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex items-center gap-1">
          <button type="button" data-ach-status="all" class="ach-status-btn py-1 px-2.5 rounded-[6px] border text-[11px]">Tất cả</button>
          <button type="button" data-ach-status="unlocked" class="ach-status-btn py-1 px-2.5 rounded-[6px] border text-[11px]">Đã mở</button>
          <button type="button" data-ach-status="locked" class="ach-status-btn py-1 px-2.5 rounded-[6px] border text-[11px]">Chưa mở</button>
        </div>
        <select id="ach-cat-select" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2 py-1 text-[11px] text-[#ede8de]"></select>
        <input id="ach-search" type="search" placeholder="Tìm tên hoặc điều kiện..." class="flex-1 min-w-[160px] bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1 text-[11px] text-[#ede8de]" />
      </div>
      <div id="ach-grid" class="grid grid-cols-1 md:grid-cols-2 gap-2"></div>
      <div class="flex items-center justify-between pt-1 font-mono text-[11px] text-[#9a958b]">
        <span id="ach-page-info">Trang 1/5</span>
        <div class="flex items-center gap-1.5">
          <button id="ach-prev" type="button" class="py-1 px-2.5 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-[#ede8de]">Trước</button>
          <button id="ach-next" type="button" class="py-1 px-2.5 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-[#ede8de]">Sau</button>
        </div>
      </div>
    </section>
  </div>

  <!-- Full-screen Character Detail View (z-index 2, opened from List Character) -->
  <div id="character-detail-view" class="hidden relative z-[2] flex-1 w-full max-w-[1220px] mx-auto px-3 sm:px-5 py-4 flex flex-col gap-4 bg-transparent">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebe4d6]/14 pb-3">
      <div class="flex items-center gap-2.5 min-w-0">
        <button id="cd-back-btn" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#171a20] hover:bg-[#1d2128] border border-[#ebe4d6]/14 text-xs text-[#ede8de] cursor-pointer">← Quay lại danh sách</button>
        <div class="min-w-0">
          <h2 id="cd-header-name" class="font-display text-lg font-semibold text-[#ede8de] truncate"></h2>
          <p id="cd-header-meta" class="font-mono text-[11px] text-[#9a958b] truncate"></p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <button id="cd-play-btn" type="button" class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] hover:bg-[#d4b880] text-[#111317] font-semibold text-xs cursor-pointer">Đấu ngay</button>
        <button id="cd-export-txt" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 text-[11px] cursor-pointer">Xuất .txt</button>
        <button id="cd-export-json" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 text-[11px] cursor-pointer">Xuất JSON</button>
        <label class="py-1.5 px-2.5 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 text-[11px] cursor-pointer">
          Nhập JSON
          <input id="cd-import-json" type="file" accept=".json" class="hidden" />
        </label>
        <button id="cd-save-btn" type="button" class="py-1.5 px-3 rounded-[6px] bg-[#1d2128] hover:bg-[#252a33] border border-[#c8a96e]/50 text-[#e5cfa0] text-xs font-medium cursor-pointer">Lưu</button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <!-- Left: Large 9:16 Portrait Artwork (strictly separate from 1:1 avatar) -->
      <div class="lg:col-span-4 flex flex-col gap-2.5 bg-[#171a20]/90 border border-[#ebe4d6]/14 rounded-[6px] p-3">
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-medium text-[#ede8de]">Artwork 9:16</span>
          <span id="cd-skin-badge" class="font-mono text-[#c8a96e]">Mặc định</span>
        </div>
        <div id="cd-artwork-frame" class="relative w-full aspect-[9/16] rounded-[6px] overflow-hidden bg-[#111317] border border-[#ebe4d6]/14 flex items-center justify-center">
          <img id="cd-artwork-img" alt="" class="hidden w-full h-full object-cover" />
          <div id="cd-artwork-empty" class="text-center p-4 space-y-1">
            <div class="font-display text-3xl text-[#c8a96e]" id="cd-artwork-initial">W</div>
            <div class="text-[11px] text-[#9a958b]">Chưa có Artwork 9:16</div>
          </div>
          <button id="cd-lightbox-btn" type="button" class="hidden absolute bottom-2 right-2 px-2 py-1 rounded-[4px] bg-black/65 border border-[#ebe4d6]/25 text-[10px] text-[#ede8de] cursor-pointer">Phóng to</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <label class="py-1.5 px-2 rounded-[6px] bg-[#1d2128] border border-[#ebe4d6]/14 text-[11px] text-center cursor-pointer">
            Tải Artwork 9:16
            <input id="cd-artwork-input" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" />
          </label>
          <button id="cd-artwork-clear" type="button" class="py-1.5 px-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 text-[11px] text-[#9a958b] cursor-pointer">Xóa Artwork</button>
        </div>
        <div class="space-y-1.5 pt-1 border-t border-[#ebe4d6]/12 text-[10.5px] text-[#9a958b]">
          <div class="flex items-center gap-2"><span class="w-10">Pos X</span><input id="cd-pos-x" type="range" min="0" max="100" value="50" class="flex-1 accent-[#c8a96e]" /><span id="cd-pos-x-val" class="font-mono w-8 text-right">50%</span></div>
          <div class="flex items-center gap-2"><span class="w-10">Pos Y</span><input id="cd-pos-y" type="range" min="0" max="100" value="20" class="flex-1 accent-[#c8a96e]" /><span id="cd-pos-y-val" class="font-mono w-8 text-right">20%</span></div>
          <div class="flex items-center gap-2"><span class="w-10">Zoom</span><input id="cd-scale" type="range" min="1" max="2" step="0.05" value="1" class="flex-1 accent-[#c8a96e]" /><span id="cd-scale-val" class="font-mono w-8 text-right">1.0×</span></div>
        </div>
      </div>

      <!-- Right: 4 Underline Tabs -->
      <div class="lg:col-span-8 bg-[#171a20]/90 border border-[#ebe4d6]/14 rounded-[6px] p-4 flex flex-col gap-3 min-w-0">
        <div class="flex items-center gap-1 border-b border-[#ebe4d6]/14 overflow-x-auto scroll-thin" role="tablist">
          <button type="button" data-cd-tab="overview" class="ed-tab is-active">Tổng quan & Chỉ số</button>
          <button type="button" data-cd-tab="skins" class="ed-tab">Skin / Ngoại trang</button>
          <button type="button" data-cd-tab="txt" class="ed-tab">Thoại & .txt</button>
          <button type="button" data-cd-tab="cg" class="ed-tab">CG & Sự kiện</button>
        </div>

        <div id="cd-pane-overview" class="space-y-3 text-xs">
          <div class="flex items-center gap-3 p-2.5 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/12">
            <img id="cd-avatar-preview" alt="" class="w-14 h-14 rounded-[6px] object-cover bg-[#171a20] border border-[#ebe4d6]/18 shrink-0" />
            <div class="flex-1 min-w-0 space-y-1">
              <div class="text-[11px] text-[#9a958b]">Avatar 1:1 (riêng biệt với Artwork 9:16)</div>
              <label class="inline-block py-1 px-2.5 rounded-[4px] bg-[#1d2128] border border-[#ebe4d6]/14 text-[11px] cursor-pointer">
                Đổi Avatar 1:1
                <input id="cd-avatar-input" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" />
              </label>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Tên nhân vật
              <input id="cd-name" type="text" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]" />
            </label>
            <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Danh hiệu / Vai trò
              <input id="cd-role" type="text" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]" />
            </label>
            <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">ELO (400–3000)
              <input id="cd-elo" type="number" min="400" max="3000" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de] font-mono" />
            </label>
            <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Màu nhấn (Hex)
              <input id="cd-accent" type="text" placeholder="#c8a96e" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de] font-mono" />
            </label>
          </div>
          <label class="text-[11px] text-[#9a958b] flex flex-col gap-1">Mô tả / Tiểu sử
            <textarea id="cd-desc" rows="3" class="bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 text-xs text-[#ede8de]"></textarea>
          </label>
        </div>

        <div id="cd-pane-skins" class="hidden space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] text-[#9a958b]">Tủ đồ ngoại trang riêng của nhân vật</span>
            <button id="cd-skin-add" type="button" class="py-1 px-2.5 rounded-[4px] bg-[#c8a96e] text-[#111317] font-semibold text-[11px] cursor-pointer">+ Thêm skin</button>
          </div>
          <div id="cd-skin-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
        </div>

        <div id="cd-pane-txt" class="hidden space-y-2.5 text-xs">
          <div class="text-[11px] text-[#9a958b]">Chỉnh sửa / xem raw .txt (hỗ trợ [SPEECH_MENU], [ACTION_MENU], [SKIN: Tên skin])</div>
          <textarea id="cd-raw-txt" rows="12" class="w-full bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-2.5 text-[11px] font-mono text-[#ede8de]"></textarea>
          <div class="flex justify-end">
            <button id="cd-apply-txt" type="button" class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] text-[#111317] font-semibold text-xs cursor-pointer">Áp dụng từ .txt</button>
          </div>
        </div>

        <div id="cd-pane-cg" class="hidden space-y-3 text-xs">
          <div class="text-[11px] text-[#9a958b]">Ảnh CG sự kiện kết thúc ván (Thắng / Thua / Hòa)</div>
          <div id="cd-cg-grid" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Artwork Lightbox -->
  <div id="cd-lightbox" class="hidden fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4">
    <img id="cd-lightbox-img" alt="" class="max-w-full max-h-[92vh] object-contain rounded-[6px]" />
    <button id="cd-lightbox-close" type="button" class="absolute top-4 right-4 py-1.5 px-3 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/25 text-xs text-[#ede8de] cursor-pointer">Đóng</button>
  </div>

  <header id="game-header" class="hidden relative z-[2] w-full max-w-[1280px] mx-auto px-3 sm:px-5 pt-2.5 pb-1.5 flex items-center justify-between gap-2 overflow-hidden">
    <div class="flex items-center gap-2 sm:gap-2.5 min-w-0">
      <button id="btn-back-lobby" type="button" class="py-1.5 px-2 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14 text-[11px] text-[#c8a96e] whitespace-nowrap shrink-0">← Lobby</button>
      <h1 class="font-display text-base sm:text-xl font-bold whitespace-nowrap truncate">Cờ Vua Waifu</h1>
      <span id="hdr-sub" class="hidden md:inline text-[11px] text-[#9a958b] whitespace-nowrap truncate">Trắng · Tiêu chuẩn · 0 nước</span>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      <button id="btn-setup" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-[#c8a96e]/25 hover:bg-[#c8a96e]/40 border border-[#c8a96e]/45 text-[11px] font-medium whitespace-nowrap">Setup</button>
      <button id="btn-border" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap">Viền</button>
      <button id="btn-skin" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap">Skin</button>
      <button id="btn-flip" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap">Lật</button>
      <button id="btn-mute" type="button" class="py-1.5 px-2 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap" aria-label="Bật tắt âm thanh">🔊</button>
    </div>
  </header>

  <div id="event-toast" class="hidden fixed bottom-4 left-4 z-40 max-w-[min(92vw,440px)] rounded-[4px] bg-[#171a20] border border-[#ebe4d6]/14 border-l-2 border-l-[#c8a96e] px-3 py-1.5 text-xs text-[#ede8de]">
    <div id="toast-title" class="font-semibold text-[#c8a96e]"></div>
    <div id="toast-detail" class="text-[11px] text-slate-200 mt-0.5"></div>
  </div>

  <main id="game-main" class="hidden relative z-[2] flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-4 pt-1 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start">
    <!-- Mobile Compact Header -->
    <div class="lg:hidden rounded-[6px] bg-[#171a20]/95 border border-[#ebe4d6]/14 px-3 py-2 space-y-1.5">
      <div class="flex items-center gap-3 min-w-0">
        <button id="m-avatar-btn" type="button" class="shrink-0 p-[3px] rounded-full cursor-pointer">
          <div id="m-avatar-wrap" class="relative w-11 h-11 rounded-full flex items-center justify-center">
            <img id="m-avatar" alt="" class="w-full h-full object-cover rounded-full bg-[#111317]" />
            <img id="m-avatar-frame" alt="" class="hidden absolute inset-0 w-full h-full object-contain pointer-events-none z-10" />
          </div>
        </button>
        <div class="min-w-0 flex-1 pl-0.5">
          <div class="flex items-center justify-between gap-2 min-w-0">
            <span id="m-name" class="font-display text-sm font-bold truncate"></span>
            <span id="m-elo" class="font-mono text-[10.5px] font-semibold text-[#c8a96e] shrink-0"></span>
          </div>
          <div class="flex items-center justify-between gap-2 text-[10px] min-w-0">
            <span id="m-mood" class="text-slate-300 truncate"></span>
            <span id="m-stats" class="font-mono text-[#9a958b] shrink-0"></span>
          </div>
        </div>
      </div>
      <div id="m-frac-banner" class="hidden rounded-[6px] border px-2 py-1 text-[10px] font-medium"></div>
      <p id="m-dialogue" class="text-xs leading-snug text-slate-100 bg-[#111317]/85 border border-[#ebe4d6]/14 rounded-[6px] px-2.5 py-1.5 max-h-[76px] overflow-y-auto scroll-thin break-words"></p>
    </div>

    <!-- Left Board Column -->
    <section class="lg:col-span-7 flex flex-col items-center justify-center">
      <div class="w-full max-w-[78vh] mx-auto flex flex-col gap-1.5">
        <div class="lg:hidden w-full h-2.5 rounded-[3px] overflow-hidden bg-[#171a20] border border-[#ebe4d6]/14 relative">
          <div id="m-eval-fill" class="h-full bg-slate-100 transition-all duration-300" style="width:50%"></div>
          <span id="m-eval-label" class="absolute right-2 top-0 bottom-0 flex items-center text-[10px] font-mono text-[#c8a96e]">0.0</span>
        </div>

        <div class="flex items-center justify-between text-xs px-0.5">
          <div><span id="top-player-name" class="font-medium text-slate-200"></span> <span id="top-player-color" class="font-mono text-[11px] text-[#9a958b]"></span></div>
          <span id="top-caps" class="font-mono text-[11px] text-[#9a958b]"></span>
        </div>

        <div class="flex items-stretch gap-2.5">
          <div class="hidden lg:flex flex-col w-6 rounded-[6px] overflow-hidden bg-[#171a20] border border-[#ebe4d6]/14 relative shrink-0">
            <div id="d-eval-fill" class="w-full bg-slate-100 transition-all duration-300 mt-auto" style="height:50%"></div>
            <span id="d-eval-label" class="absolute inset-x-0 bottom-1 text-center text-[8.5px] font-mono font-semibold text-[#c8a96e] drop-shadow">0.0</span>
          </div>

          <div id="board-wrap" class="relative aspect-square w-full max-w-[78vh] rounded-[6px] overflow-hidden border border-[#ebe4d6]/18 bg-[#1B2135] select-none shadow-[0_18px_45px_rgba(0,0,0,0.52)]" style="touch-action:manipulation;">
            <img id="board-bg-img" alt="" class="hidden absolute inset-0 w-full h-full object-cover pointer-events-none" />
            <img id="board-border-img" alt="" class="hidden absolute inset-0 w-full h-full object-fill pointer-events-none z-[25]" />
            <div id="board-outer-wrap" class="relative w-full h-full flex flex-col">
              <div class="flex-1 min-h-0 flex">
                <div id="board-ranks-out" class="hidden w-4 shrink-0 flex flex-col justify-around items-center text-[9.5px] font-mono select-none pointer-events-none"></div>
                <div id="board-grid" class="relative flex-1 grid grid-cols-8 grid-rows-8 w-full h-full"></div>
              </div>
              <div id="board-files-out" class="hidden h-4 shrink-0 pl-4 grid grid-cols-8 items-center text-center text-[9.5px] font-mono select-none pointer-events-none"></div>
            </div>
            <svg id="hint-svg" viewBox="0 0 8 8" class="hidden absolute inset-0 w-full h-full pointer-events-none z-30">
              <defs><marker id="hintHead" markerWidth="3.2" markerHeight="3.2" refX="2.2" refY="1.6" orient="auto"><polygon points="0 0, 3.2 1.6, 0 3.2" fill="#34D399" /></marker></defs>
              <line id="hint-line" x1="0" y1="0" x2="0" y2="0" stroke="#34D399" stroke-width="0.16" stroke-linecap="round" stroke-opacity="0.92" marker-end="url(#hintHead)" />
            </svg>
          </div>
        </div>

        <div class="flex items-center justify-between text-xs px-0.5">
          <div><span id="bot-player-name" class="font-medium text-slate-200"></span> <span id="bot-player-color" class="font-mono text-[11px] text-[#9a958b]"></span></div>
          <span id="bot-caps" class="font-mono text-[11px] text-[#9a958b]"></span>
        </div>

        <div class="lg:hidden grid grid-cols-4 gap-1.5 pt-0.5">
          <button id="m-setup" type="button" class="py-2 rounded-[6px] bg-[#c8a96e] text-[11px] font-medium whitespace-nowrap">Setup</button>
          <button id="m-roster" type="button" class="py-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap">Waifu</button>
          <button id="m-undo" type="button" class="py-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 text-[11px] whitespace-nowrap">Đi lại</button>
          <button id="m-resign" type="button" class="py-2 rounded-[6px] bg-rose-500/15 border border-rose-400/30 text-rose-200 text-[11px] whitespace-nowrap">Đầu hàng</button>
        </div>
      </div>
    </section>

    <!-- Right Panel -->
    <aside id="right-panel" class="lg:col-span-5 flex flex-col rounded-[8px] bg-[#171a20]/92 border border-[#ebe4d6]/14 p-3.5 gap-2.5 lg:h-[calc(100vh-76px)] lg:max-h-[820px] lg:min-h-[540px] shadow-[0_14px_40px_rgba(0,0,0,0.38)] overflow-hidden">
      <div class="hidden lg:block space-y-2 shrink-0">
        <div class="flex items-center gap-3.5 min-w-0">
          <button id="d-avatar-btn" type="button" title="Nhấn để đổi viền Avatar" class="shrink-0 p-[3px] rounded-[8px] cursor-pointer">
            <div id="d-avatar-wrap" class="relative w-16 h-16 rounded-[8px] flex items-center justify-center">
              <img id="d-avatar" alt="" class="w-full h-full object-cover rounded-[8px] bg-[#111317]" />
              <img id="d-avatar-frame" alt="" class="hidden absolute inset-0 w-full h-full object-contain pointer-events-none z-10" />
            </div>
          </button>
          <div class="min-w-0 flex-1 pl-0.5 space-y-0.5">
            <h2 id="d-name" class="font-display text-[17px] font-bold truncate leading-tight"></h2>
            <div class="text-[11px] text-slate-300 flex flex-wrap items-center gap-x-1.5">
              <span id="d-elo" class="font-mono font-semibold text-[#c8a96e] whitespace-nowrap"></span>
              <span class="text-slate-600">·</span>
              <span id="d-role" class="truncate"></span>
            </div>
            <div class="flex items-center justify-between gap-2 text-[10.5px]">
              <span id="d-stats" class="font-mono text-[#9a958b] truncate"></span>
              <span id="d-mood" class="font-medium text-slate-200 whitespace-nowrap shrink-0"></span>
            </div>
          </div>
        </div>
        <div class="space-y-1">
          <div class="flex items-center justify-between text-[10px]">
            <span id="d-rel-name" class="text-pink-200"></span>
            <span id="d-rel-pts" class="font-mono text-[#c8a96e]"></span>
          </div>
          <div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div id="d-rel-bar" class="h-full bg-gradient-to-r from-[#c8a96e] to-pink-400 transition-all" style="width:0%"></div></div>
          <div id="d-frac-banner" class="hidden rounded-[6px] border px-2.5 py-1.5 text-[10.5px] leading-snug space-y-0.5"></div>
        </div>
        <div class="rounded-[6px] bg-[#111317]/88 border border-[#ebe4d6]/14 px-3 py-2">
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="d-dlg-label" class="text-amber-200 font-medium">Tự tin</span>
            <span id="d-turn-state" class="text-[10px] text-[#9a958b]">Lượt bạn</span>
          </div>
          <p id="d-dialogue" class="text-[12.5px] leading-snug text-white max-h-[82px] overflow-y-auto scroll-thin break-words"></p>
        </div>
      </div>

      <!-- 2 Tabs -->
      <div class="grid grid-cols-2 gap-1 p-1 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 shrink-0" role="tablist">
        <button id="tab-btn-analysis" type="button" role="tab" aria-selected="true" class="py-1.5 rounded-[6px] text-xs font-medium bg-[#c8a96e] text-[#111317]">Phân tích / PGN</button>
        <button id="tab-btn-chat" type="button" role="tab" aria-selected="false" class="py-1.5 rounded-[6px] text-xs font-medium text-[#9a958b] hover:text-white">Chat / Sự kiện</button>
      </div>

      <div class="flex-1 min-h-0 flex flex-col">
        <!-- Tab Analysis/PGN -->
        <div id="tab-analysis" class="flex-1 min-h-[240px] flex flex-col rounded-[6px] bg-[#111317]/80 border border-[#ebe4d6]/14 overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[#ebe4d6]/14 bg-[#171a20] shrink-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[11px] font-semibold">PGN <span id="an-eval" class="font-mono text-[#c8a96e] ml-0.5">0.0</span></span>
              <span id="engine-badge" class="px-1.5 py-0.5 rounded border border-amber-400/35 bg-amber-500/15 text-amber-200 text-[9.5px] font-mono whitespace-nowrap">JS Fallback</span>
            </div>
            <div class="flex items-center gap-1.5 text-[10.5px]">
              <button id="toggle-analysis" type="button" class="px-2 py-0.5 rounded bg-[#c8a96e] text-[#111317]">Phân tích: Bật</button>
              <button id="toggle-hint" type="button" class="px-2 py-0.5 rounded bg-emerald-600 text-white">Gợi ý: Bật</button>
            </div>
          </div>

          <div id="engine-fallback-warn" class="hidden px-3 py-1.5 bg-amber-500/10 border-b border-amber-400/25 text-[10.5px] text-amber-200 shrink-0">
            Đang dùng JS Fallback ở ELO 2800–3000 (chậm hơn Stockfish Worker).
          </div>

          <div id="thinking-bar" class="hidden px-3 py-1.5 bg-[#c8a96e]/15 border-b border-[#c8a96e]/30 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
            <span class="inline-flex items-center gap-1.5 text-amber-100 min-w-0">
              <span class="inline-flex items-center gap-0.5 shrink-0"><span class="pacing-dot"></span><span class="pacing-dot pacing-dot-2"></span><span class="pacing-dot pacing-dot-3"></span></span>
              <span id="thinking-label" class="truncate">Đang cân nhắc...</span>
            </span>
            <div class="flex items-center gap-1 shrink-0">
              <button id="btn-skip-wait" type="button" class="px-2 py-0.5 rounded bg-[#c8a96e]/20 border border-[#c8a96e]/45 text-[#F2D99B] text-[10.5px] font-medium whitespace-nowrap">Bỏ qua chờ</button>
              <button id="btn-cancel-ai" type="button" class="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10.5px] font-medium whitespace-nowrap">Hủy AI</button>
            </div>
          </div>

          <div id="an-controls-row" class="px-3 py-1.5 border-b border-white/8 bg-[#171a20] flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] shrink-0">
            <div class="flex items-center gap-1">
              <span class="text-[#9a958b] mr-0.5">Độ sâu:</span>
              <button type="button" data-an-depth="1" class="an-depth-btn px-1.5 py-0.5 rounded border border-[#ebe4d6]/14 bg-white/5 text-slate-300">Nhanh</button>
              <button type="button" data-an-depth="2" class="an-depth-btn px-1.5 py-0.5 rounded border border-[#c8a96e] bg-[#c8a96e]/30 text-white">Chuẩn</button>
              <button type="button" data-an-depth="3" class="an-depth-btn px-1.5 py-0.5 rounded border border-[#ebe4d6]/14 bg-white/5 text-slate-300">Sâu</button>
            </div>
            <div class="flex items-center gap-1">
              <span class="text-[#9a958b] mr-0.5">Nhịp AI:</span>
              <button type="button" data-pace="slow" class="pace-btn px-1.5 py-0.5 rounded border border-[#ebe4d6]/14 bg-white/5 text-slate-300">Chậm</button>
              <button type="button" data-pace="normal" class="pace-btn px-1.5 py-0.5 rounded border border-[#c8a96e]/60 bg-[#c8a96e]/20 text-[#F2D99B]">Vừa</button>
              <button type="button" data-pace="fast" class="pace-btn px-1.5 py-0.5 rounded border border-[#ebe4d6]/14 bg-white/5 text-slate-300">Nhanh</button>
            </div>
            <button id="btn-open-review" type="button" class="hidden px-2 py-0.5 rounded bg-[#c8a96e]/20 border border-[#c8a96e]/40 text-[#F2D99B] font-medium whitespace-nowrap">Xem lại ván</button>
          </div>

          <div id="an-readout" class="px-3 py-2 border-b border-white/8 text-xs space-y-1 shrink-0">
            <div id="an-grade-row" class="text-[#9a958b]">Đi nước đầu tiên để xem đánh giá.</div>
            <div id="an-hint-row" class="text-emerald-300 font-mono text-[11px]">Gợi ý tốt nhất: —</div>
            <div id="an-summary-strip" class="hidden flex flex-wrap gap-1 pt-0.5 text-[10px] font-mono"></div>
          </div>

          <div class="flex-1 min-h-0 overflow-y-auto scroll-thin">
            <table class="w-full text-xs">
              <thead class="sticky top-0 bg-[#121828] border-b border-white/8 text-[11px] text-[#9a958b]">
                <tr><th class="w-9 py-1.5 pl-3 text-left">#</th><th class="py-1.5 px-2 text-left">Trắng</th><th class="py-1.5 px-2 text-left">Đen</th></tr>
              </thead>
              <tbody id="pgn-body" class="font-mono divide-y divide-white/5"></tbody>
            </table>
          </div>
        </div>

        <!-- Tab Chat/Events -->
        <div id="tab-chat" class="hidden flex-1 min-h-[260px] flex flex-col rounded-[6px] bg-[#111317]/80 border border-[#ebe4d6]/14 overflow-hidden">
          <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#ebe4d6]/14 bg-[#171a20] text-[11px] shrink-0">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span id="chat-mood-badge" class="text-slate-200 font-medium">Bình tĩnh</span>
              <span id="chat-elo-badge" class="font-mono text-[10px] text-[#c8a96e]"></span>
            </div>
            <div class="flex gap-1 shrink-0">
              <button id="subtab-chat" type="button" class="px-2 py-0.5 rounded bg-[#c8a96e] text-[#111317] text-[10px]">Chat</button>
              <button id="subtab-log" type="button" class="px-2 py-0.5 rounded bg-white/10 text-slate-300 text-[10px]">Sự kiện</button>
            </div>
          </div>
          <div id="chat-stream" class="flex-1 min-h-0 overflow-y-auto scroll-thin p-2.5 space-y-2 text-xs"></div>
          <div id="event-log-stream" class="hidden flex-1 min-h-0 overflow-y-auto scroll-thin p-2.5 space-y-2 text-xs"></div>
          <div id="chat-composer" class="relative shrink-0 border-t border-[#ebe4d6]/14 p-2 space-y-1.5 bg-[#171a20]">
            <!-- Popover Menu for Lời nói / Hành động -->
            <div id="chat-menu-popover" class="hidden absolute bottom-full left-0 right-0 mb-1.5 mx-1 z-30 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/20 shadow-lg flex flex-col max-h-[290px] overflow-hidden">
              <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#ebe4d6]/14 bg-[#111317]">
                <span id="cmp-title" class="text-[11px] font-semibold text-[#ede8de]">Lời nói</span>
                <button id="cmp-close" type="button" class="text-[#9a958b] hover:text-white text-xs px-1 cursor-pointer">✕</button>
              </div>
              <div class="p-2 border-b border-[#ebe4d6]/12 space-y-1.5">
                <input id="cmp-search" type="text" placeholder="Tìm nhanh câu thoại / hành động..." class="w-full rounded-[4px] bg-[#111317] border border-[#ebe4d6]/14 px-2 py-1 text-[11px] text-[#ede8de] outline-none focus:border-[#c8a96e]" />
                <div id="cmp-tones" class="flex flex-wrap gap-1"></div>
              </div>
              <div id="cmp-list" class="flex-1 min-h-0 overflow-y-auto scroll-thin p-1.5 space-y-1"></div>
            </div>
            <div class="flex items-center justify-between gap-1.5 flex-wrap">
              <div class="flex items-center gap-1.5">
                <button id="btn-open-speech-menu" type="button" class="px-2.5 py-1 rounded-[4px] bg-[#111317] hover:bg-[#1d2128] border border-[#ebe4d6]/16 text-[11px] text-[#ede8de] font-medium cursor-pointer">Lời nói <span id="speech-new-badge" class="hidden text-[#c8a96e] font-mono text-[10px]">· Mới</span></button>
                <button id="btn-open-action-menu" type="button" class="px-2.5 py-1 rounded-[4px] bg-[#111317] hover:bg-[#1d2128] border border-[#ebe4d6]/16 text-[11px] text-[#ede8de] font-medium cursor-pointer">Hành động <span id="action-new-badge" class="hidden text-[#c8a96e] font-mono text-[10px]">· Mới</span></button>
              </div>
              <span class="text-[10px] text-[#9a958b]">Hoặc gõ <span class="font-mono text-slate-200">*...*</span></span>
            </div>
            <form id="chat-form" class="flex gap-1.5">
              <input id="chat-input" type="text" placeholder="Nhập lời nói hoặc *hành động*..." class="flex-1 min-w-0 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 px-2.5 py-1.5 text-xs outline-none focus:border-[#c8a96e]" />
              <button type="submit" class="px-3.5 py-1.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] text-xs font-semibold shrink-0 cursor-pointer">Gửi</button>
            </form>
          </div>
        </div>
      </div>

      <!-- In-game actions ONLY -->
      <div class="hidden lg:grid grid-cols-2 gap-1.5 shrink-0 text-xs">
        <button id="d-setup" type="button" class="py-2 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] font-medium">Ván mới / Setup</button>
        <button id="d-roster" type="button" class="py-2 rounded-[6px] bg-white/10 hover:bg-white/15 border border-[#ebe4d6]/14">Thư viện Waifu</button>
        <button id="d-undo" type="button" class="py-2 rounded-[6px] bg-white/5 hover:bg-white/10 border border-[#ebe4d6]/14">Đi lại (Ctrl+Z)</button>
        <button id="d-resign" type="button" class="py-2 rounded-[6px] bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200">Đầu hàng</button>
      </div>
    </aside>
  </main>

  <!-- Game Review Modal -->
  <div id="review-modal" class="hidden fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[#ebe4d6]/14">
        <div>
          <h2 class="font-display text-xl font-bold">Xem lại ván (Game Review)</h2>
          <p class="text-[11px] text-[#9a958b]">Độ chính xác · Biểu đồ Eval · Phân loại 9 cấp nước đi</p>
        </div>
        <button id="review-close" type="button" class="text-[#9a958b] hover:text-white px-2.5 py-1 text-xs rounded-[6px] bg-white/5">Đóng</button>
      </div>
      <div class="p-4 sm:p-5 overflow-y-auto scroll-thin grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
        <div class="md:col-span-5 flex flex-col gap-3 items-center">
          <div class="w-full grid grid-cols-2 gap-2">
            <div class="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-2.5 text-center">
              <div class="text-[10px] text-[#9a958b]">Độ chính xác Trắng</div>
              <div id="rev-acc-w" class="font-mono text-xl font-bold text-slate-100 mt-0.5">—</div>
            </div>
            <div class="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-2.5 text-center">
              <div class="text-[10px] text-[#9a958b]">Độ chính xác Đen</div>
              <div id="rev-acc-b" class="font-mono text-xl font-bold text-[#c8a96e] mt-0.5">—</div>
            </div>
          </div>
          <div class="relative w-full max-w-[290px] aspect-square rounded-[6px] overflow-hidden border border-[#ebe4d6]/18 bg-[#1B2135]">
            <div id="rev-mini-board" class="grid grid-cols-8 grid-rows-8 w-full h-full"></div>
            <svg id="rev-arrow-svg" viewBox="0 0 8 8" class="hidden absolute inset-0 w-full h-full pointer-events-none">
              <defs><marker id="revHead" markerWidth="3.2" markerHeight="3.2" refX="2.2" refY="1.6" orient="auto"><polygon points="0 0, 3.2 1.6, 0 3.2" fill="#c8a96e" /></marker></defs>
              <line id="rev-arrow-line" x1="0" y1="0" x2="0" y2="0" stroke="#c8a96e" stroke-width="0.18" stroke-linecap="round" marker-end="url(#revHead)" />
            </svg>
          </div>
          <div class="w-full flex items-center justify-between gap-2">
            <button id="rev-prev" type="button" class="flex-1 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/15">← Trước</button>
            <span id="rev-step-label" class="font-mono text-[11px] text-slate-300 px-2">0/0</span>
            <button id="rev-next" type="button" class="flex-1 py-1.5 rounded-[6px] bg-white/10 hover:bg-white/15">Sau →</button>
          </div>
          <div id="rev-selected-info" class="w-full rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3 py-2 text-[11px] text-slate-200 min-h-[44px]"></div>
        </div>
        <div class="md:col-span-7 flex flex-col gap-3 min-w-0">
          <div class="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3 space-y-1.5">
            <div class="text-[11px] text-[#9a958b]">Biểu đồ lợi thế (nhấn để nhảy tới nước đi)</div>
            <svg id="rev-eval-svg" viewBox="0 0 400 100" class="w-full h-28 cursor-pointer rounded bg-[#171a20]"></svg>
          </div>
          <div id="rev-filters" class="flex flex-wrap gap-1.5">
            <button type="button" data-rev-filter="all" class="rev-filter-btn px-2 py-1 rounded bg-[#c8a96e] text-[#111317] text-[10.5px]">Tất cả</button>
            <button type="button" data-rev-filter="bluff" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-amber-200 text-[10.5px]">🎭 Bluff</button>
            <button type="button" data-rev-filter="brilliant" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-cyan-300 text-[10.5px]">!!</button>
            <button type="button" data-rev-filter="great" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-sky-300 text-[10.5px]">!</button>
            <button type="button" data-rev-filter="inaccuracy" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-amber-300 text-[10.5px]">?!</button>
            <button type="button" data-rev-filter="mistake" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-orange-300 text-[10.5px]">?</button>
            <button type="button" data-rev-filter="blunder" class="rev-filter-btn px-2 py-1 rounded bg-white/10 text-rose-300 text-[10.5px]">??</button>
          </div>
          <div id="rev-move-list" class="max-h-56 overflow-y-auto scroll-thin space-y-1 pr-1"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Setup Modal -->
  <div id="setup-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[#ebe4d6]/14">
        <div>
          <h2 class="font-display text-xl font-bold">Ván mới / Setup</h2>
          <p class="text-[11px] text-[#9a958b]">Chọn phe, độ khó chinh phục (chỉ nhân thân mật &amp; sự kiện) và đối thủ</p>
        </div>
        <button id="setup-close" type="button" class="text-[#9a958b] hover:text-white px-2 py-1 text-xs">Đóng</button>
      </div>
      <div class="p-5 overflow-y-auto scroll-thin space-y-4 text-xs">
        <div class="space-y-1.5">
          <div class="font-semibold text-slate-200">Chọn phe cầm quân</div>
          <div class="grid grid-cols-3 gap-2">
            <button type="button" data-setup-side="w" class="setup-side-btn py-2 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317]">Cầm Trắng</button>
            <button type="button" data-setup-side="b" class="setup-side-btn py-2 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317]">Cầm Đen</button>
            <button type="button" data-setup-side="random" class="setup-side-btn py-2 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317]">Ngẫu nhiên</button>
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="font-semibold text-slate-200">Độ khó chinh phục <span class="text-[10px] font-normal text-[#9a958b]">(không đổi ELO bot)</span></div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" data-setup-diff="easy" class="setup-diff-btn p-2.5 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317] text-left"><div class="font-semibold">Dễ thở</div><div class="text-[10px] text-[#9a958b]">Thân mật ×0.7 · Sự kiện +0%</div></button>
            <button type="button" data-setup-diff="standard" class="setup-diff-btn p-2.5 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317] text-left"><div class="font-semibold">Tiêu chuẩn</div><div class="text-[10px] text-[#9a958b]">Thân mật ×1.0 · Sự kiện +3%</div></button>
            <button type="button" data-setup-diff="pressure" class="setup-diff-btn p-2.5 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317] text-left"><div class="font-semibold">Áp lực</div><div class="text-[10px] text-[#9a958b]">Thân mật ×1.4 · Sự kiện +6%</div></button>
            <button type="button" data-setup-diff="deadly" class="setup-diff-btn p-2.5 rounded-[6px] border border-[#ebe4d6]/14 bg-[#111317] text-left"><div class="font-semibold">Sinh tử</div><div class="text-[10px] text-[#9a958b]">Thân mật ×2.0 · Sự kiện +10%</div></button>
          </div>
        </div>
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-200">Chọn đối thủ (ELO 400–3000)</span>
            <button id="setup-random-waifu" type="button" class="px-2.5 py-1 rounded-[6px] bg-[#c8a96e]/20 border border-[#c8a96e]/45 text-[#F2D99B] text-[11px]">Random đối thủ</button>
          </div>
          <div id="setup-waifu-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
        </div>
      </div>
      <div class="px-5 py-3.5 border-t border-[#ebe4d6]/14 flex gap-2">
        <button id="setup-start" type="button" class="flex-1 py-2.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] font-semibold text-xs">Bắt đầu ván mới</button>
      </div>
    </div>
  </div>

  <!-- Border Modal -->
  <div id="border-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[#ebe4d6]/14">
        <div>
          <h2 class="font-display text-xl font-bold">Viền Avatar &amp; Khung Ngoài</h2>
          <p id="border-subtitle" class="text-[11px] text-[#9a958b]"></p>
        </div>
        <button id="border-close" type="button" class="text-[#9a958b] hover:text-white px-2 py-1 text-xs">Xong</button>
      </div>
      <div class="p-5 overflow-y-auto scroll-thin space-y-4 text-xs">
        <div id="border-notice" class="hidden rounded-[6px] px-3 py-2 border"></div>
        <div class="flex flex-col sm:flex-row items-center gap-4 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-4">
          <div class="p-2 shrink-0">
            <div id="border-preview-wrap" class="relative w-24 h-24 rounded-[8px] flex items-center justify-center">
              <img id="border-preview-img" alt="" class="w-full h-full object-cover rounded-[8px] bg-[#171a20]" />
              <img id="border-preview-frame" alt="" class="hidden absolute inset-0 w-full h-full object-contain pointer-events-none z-10" />
            </div>
          </div>
          <div class="flex-1 space-y-2 w-full">
            <button id="border-suggest-txt" type="button" class="w-full py-2 rounded-[6px] bg-[#c8a96e]/20 hover:bg-[#c8a96e]/30 border border-[#c8a96e]/45 text-[#F2D99B] font-medium">Gợi ý theo file .txt / ELO</button>
            <div class="flex flex-wrap gap-2">
              <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer">Tải viền ngoài (PNG/SVG/GIF)<input id="border-frame-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
              <button id="border-clear-frame" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Gỡ ảnh viền</button>
            </div>
          </div>
        </div>
        <div class="space-y-2">
          <div class="font-semibold text-slate-200">Preset theo hạng ELO</div>
          <div id="border-elo-presets" class="grid grid-cols-2 sm:grid-cols-3 gap-2"></div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 p-3">
          <label class="flex items-center justify-between gap-2">Màu viền <input id="b-color" type="color" /></label>
          <label class="space-y-1">Độ dày (<span id="b-width-val">2</span>px)<input id="b-width" type="range" min="0" max="8" step="1" class="w-full" /></label>
          <label class="space-y-1">Kiểu viền
            <select id="b-style" class="w-full rounded bg-[#171a20] border border-[#ebe4d6]/18 px-2 py-1">
              <option value="solid">Solid</option>
              <option value="double">Double</option>
              <option value="dashed">Dashed</option>
            </select>
          </label>
          <label class="space-y-1">Scale (<span id="b-scale-val">1.24</span>)<input id="b-scale" type="range" min="0.8" max="1.8" step="0.02" class="w-full" /></label>
          <label class="space-y-1">Offset X (<span id="b-ox-val">0</span>%)<input id="b-ox" type="range" min="-40" max="40" step="1" class="w-full" /></label>
          <label class="space-y-1">Offset Y (<span id="b-oy-val">0</span>%)<input id="b-oy" type="range" min="-40" max="40" step="1" class="w-full" /></label>
        </div>
        <div class="space-y-2 border-t border-[#ebe4d6]/14 pt-3">
          <div class="font-semibold text-[#c8a96e]">Thư viện viền đã lưu (IndexedDB)</div>
          <div class="flex gap-2">
            <input id="border-preset-name" type="text" placeholder="Tên preset viền..." class="flex-1 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/18 px-2.5 py-1.5" />
            <button id="border-preset-save" type="button" class="px-3 py-1.5 rounded-[6px] bg-[#c8a96e] font-medium">Lưu preset</button>
          </div>
          <div id="border-saved-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Promotion Modal -->
  <div id="promo-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 p-5 max-w-xs w-full text-center space-y-3">
      <h3 class="font-display text-lg font-bold">Chọn quân phong cấp</h3>
      <div class="grid grid-cols-4 gap-2">
        <button type="button" data-promo="q" class="promo-btn py-3 rounded-[6px] bg-white/10 hover:bg-[#c8a96e]/50 text-sm font-medium">Hậu</button>
        <button type="button" data-promo="r" class="promo-btn py-3 rounded-[6px] bg-white/10 hover:bg-[#c8a96e]/50 text-sm font-medium">Xe</button>
        <button type="button" data-promo="b" class="promo-btn py-3 rounded-[6px] bg-white/10 hover:bg-[#c8a96e]/50 text-sm font-medium">Tượng</button>
        <button type="button" data-promo="n" class="promo-btn py-3 rounded-[6px] bg-white/10 hover:bg-[#c8a96e]/50 text-sm font-medium">Mã</button>
      </div>
      <button id="promo-cancel" type="button" class="text-xs text-[#9a958b] hover:text-white">Hủy</button>
    </div>
  </div>

  <!-- Game Over Modal -->
  <div id="gameover-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 max-w-md w-full overflow-hidden ">
      <div class="relative h-40 bg-gradient-to-br from-[#2a2254] to-[#111317] flex items-end p-4">
        <img id="go-cg" alt="" class="hidden absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#171a20] via-[#171a20]/55 to-transparent"></div>
        <div class="relative flex items-end gap-3">
          <img id="go-avatar" alt="" class="w-16 h-16 rounded-[6px] object-cover border-2 border-[#c8a96e]/70 bg-[#111317]" />
          <div>
            <div id="go-event-title" class="text-[11px] text-[#c8a96e] font-medium"></div>
            <h2 id="go-title" class="font-display text-2xl font-bold"></h2>
            <p id="go-reason" class="text-xs text-slate-300"></p>
          </div>
        </div>
      </div>
      <div class="p-5 space-y-3 text-xs">
        <p id="go-dialogue" class="rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3.5 py-2.5 text-sm text-white"></p>
        <div id="go-affection" class="rounded-[6px] bg-[#111317] border border-[#c8a96e]/25 px-3.5 py-2 text-[#c8a96e] font-mono"></div>
        <div id="go-extra-note" class="hidden rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-3.5 py-2 text-[11px] text-slate-200 space-y-1"></div>
        <button id="go-review" type="button" class="w-full py-2.5 rounded-[6px] bg-[#c8a96e]/20 border border-[#c8a96e]/45 text-[#F2D99B] font-medium">Xem lại ván (Game Review)</button>
        <div class="space-y-1">
          <div class="text-[10.5px] text-[#9a958b]">Tái đấu có duyên:</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            <button id="go-rematch-revenge" type="button" class="py-2 px-2 rounded-[6px] bg-rose-600/85 hover:bg-rose-500 text-white font-semibold">🔥 Trả thù ngay</button>
            <button id="go-rematch-swap" type="button" class="py-2 px-2 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] text-[#111317] font-semibold">⇄ Đổi vai</button>
            <button id="go-rematch-yield" type="button" class="py-2 px-2 rounded-[6px] bg-amber-500/20 border border-amber-400/40 text-amber-100 font-semibold">🤝 Nhường lượt</button>
          </div>
        </div>
        <button id="go-close" type="button" class="w-full py-2 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Đóng</button>
      </div>
    </div>
  </div>

  <!-- Roster & .txt Validator Modal -->
  <div id="roster-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div class="rounded-[8px] bg-[#171a20] border border-[#ebe4d6]/18 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[#ebe4d6]/14">
        <h2 class="font-display text-xl font-bold">Thư viện Waifu &amp; Tùy chỉnh tình cảm</h2>
        <button id="roster-close" type="button" class="text-[#9a958b] hover:text-white px-2 py-1 text-xs">Đóng</button>
      </div>
      <div class="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-white/8 text-xs">
        <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer font-medium">+ Thêm .txt<input id="txt-upload" type="file" accept=".txt" class="hidden" /></label>
        <span class="text-[#9a958b]">Hỗ trợ ELO 400–3000, kiểm tra lỗi từng dòng, Lock Route &amp; Reset tình cảm 2 bước.</span>
      </div>
      <div id="roster-notice" class="hidden mx-5 mt-3 rounded-[6px] px-3 py-2 border text-xs"></div>
      <div id="txt-validator-box" class="hidden mx-5 mt-3 rounded-[6px] bg-[#111317] border border-amber-400/35 p-3 space-y-2 text-xs">
        <div class="flex items-center justify-between gap-2">
          <div id="txt-val-summary" class="font-semibold text-amber-200"></div>
          <div class="flex gap-1.5">
            <button id="txt-val-report-dl" type="button" class="px-2 py-1 rounded bg-white/10 hover:bg-white/15 text-[11px]">Tải báo cáo lỗi</button>
            <button id="txt-val-close" type="button" class="px-2 py-1 rounded bg-white/5 text-[#9a958b] text-[11px]">Ẩn</button>
          </div>
        </div>
        <div id="txt-val-issues" class="max-h-28 overflow-y-auto scroll-thin space-y-1 text-[11px]"></div>
        <textarea id="txt-val-editor" rows="5" class="w-full rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 p-2 font-mono text-[11px] outline-none focus:border-[#c8a96e]"></textarea>
        <button id="txt-val-reimport" type="button" class="px-3 py-1.5 rounded-[6px] bg-[#c8a96e] hover:bg-[#d8bc85] font-medium">Kiểm tra lại &amp; Nhập</button>
      </div>
      <div id="roster-list" class="p-5 overflow-y-auto scroll-thin grid grid-cols-1 sm:grid-cols-2 gap-3"></div>
    </div>
  </div>

  <!-- Separated Skin & JSON Backup Modal -->
  <div id="skin-modal" class="hidden fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 transition-colors duration-200">
    <div class="rounded-[8px] bg-[#171a20]/95  border border-[#ebe4d6]/18 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[#ebe4d6]/14">
        <div>
          <h2 class="font-display text-xl font-bold">Skin &amp; Giao diện (Tách lớp)</h2>
          <p class="text-[11px] text-[#9a958b]">GIF động giữ mượt qua &lt;img&gt; · Tự lưu vào IndexedDB</p>
        </div>
        <button id="skin-close" type="button" class="text-[#9a958b] hover:text-white px-2 py-1 text-xs">Xong</button>
      </div>
      <div class="flex flex-wrap gap-1 px-5 pt-3 border-b border-[#ebe4d6]/14 pb-2 text-[11px]">
        <button type="button" data-skin-tab="board" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-[#c8a96e] text-[#111317]">Bàn cờ</button>
        <button type="button" data-skin-tab="frame" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-white/5 text-slate-300">Khung lớn</button>
        <button type="button" data-skin-tab="page" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-white/5 text-slate-300">Nền trang</button>
        <button type="button" data-skin-tab="squares" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-white/5 text-slate-300">Ô cờ</button>
        <button type="button" data-skin-tab="pieces" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-white/5 text-slate-300">Quân cờ</button>
        <button type="button" data-skin-tab="backup" class="skin-tab-btn px-3 py-1.5 rounded-[6px] bg-white/5 text-slate-300">Sao lưu JSON</button>
      </div>
      <div class="p-5 overflow-y-auto scroll-thin space-y-4 text-xs">
        <div id="skin-notice" class="hidden rounded-[6px] px-3 py-2 border"></div>

        <div id="skin-pane-board" class="space-y-3">
          <div class="flex flex-wrap gap-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer">Nền bàn cờ / GIF<input id="bg-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
            <button id="bg-clear" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Xóa nền</button>
            <label class="py-1.5 px-3 rounded-[6px] bg-amber-500/25 border border-amber-400/35 cursor-pointer">Ảnh viền bàn cờ<input id="board-border-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
            <button id="board-border-clear" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Xóa viền ảnh</button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="flex items-center justify-between gap-2">Màu viền <input id="sk-board-bcolor" type="color" value="#3b425c" /></label>
            <label class="space-y-1">Độ dày (<span id="sk-board-bw-val">1</span>px)<input id="sk-board-bw" type="range" min="0" max="10" step="1" class="w-full" /></label>
            <label class="space-y-1">Bo góc (<span id="sk-board-rad-val">12</span>px)<input id="sk-board-rad" type="range" min="0" max="28" step="1" class="w-full" /></label>
          </div>
        </div>

        <div id="skin-pane-frame" class="hidden space-y-3">
          <div class="flex flex-wrap gap-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer">Nền khung lớn / GIF<input id="frame-bg-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
            <button id="frame-bg-clear" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Xóa nền khung</button>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="flex items-center justify-between gap-2">Nền bảng <input id="sk-frame-bgc" type="color" value="#171a20" /></label>
            <label class="flex items-center justify-between gap-2">Viền bảng <input id="sk-frame-bc" type="color" value="#2a334d" /></label>
            <label class="space-y-1">Độ dày (<span id="sk-frame-bw-val">1</span>px)<input id="sk-frame-bw" type="range" min="0" max="6" step="1" class="w-full" /></label>
            <label class="space-y-1 col-span-2 sm:col-span-3">Độ mờ ảnh nền khung (<span id="sk-frame-op-val">28</span>%)<input id="sk-frame-op" type="range" min="0" max="1" step="0.05" class="w-full" /></label>
          </div>
        </div>

        <div id="skin-pane-page" class="hidden space-y-3">
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-slate-200">Preset nền trang</span>
              <span id="page-lock-note" class="hidden text-[10px] text-amber-200">Đang khóa thủ công</span>
            </div>
            <div id="page-bg-presets" class="grid grid-cols-2 sm:grid-cols-3 gap-2"></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="flex items-center justify-between gap-2">Màu nền thủ công <input id="pg-color" type="color" value="#111317" /></label>
            <label class="flex items-center justify-between gap-2 cursor-pointer">
              <span>Tự đổi theo nhân vật</span>
              <input id="pg-auto" type="checkbox" class="accent-[#c8a96e] w-4 h-4" />
            </label>
          </div>
          <div class="space-y-2.5 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="flex flex-wrap gap-2">
              <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer">Tải hình nền / GIF<input id="pg-img-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
              <button id="pg-img-clear" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Gỡ hình nền</button>
              <button id="pg-tone-toggle" type="button" class="py-1.5 px-3 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Phủ: Tối</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="space-y-1">Độ rõ ảnh (<span id="pg-op-val">85</span>%)<input id="pg-op" type="range" min="0" max="1" step="0.02" class="w-full" /></label>
              <label class="space-y-1">Độ mờ blur (<span id="pg-blur-val">0</span>px)<input id="pg-blur" type="range" min="0" max="24" step="1" class="w-full" /></label>
              <label class="space-y-1">Lớp phủ (<span id="pg-ov-val">25</span>%)<input id="pg-ov" type="range" min="0" max="0.85" step="0.02" class="w-full" /></label>
            </div>
          </div>
          <button id="pg-reset" type="button" class="w-full py-2 rounded-[6px] bg-rose-500/15 border border-rose-400/25 text-rose-200">Đặt lại nền trang mặc định</button>
        </div>

        <div id="skin-pane-squares" class="hidden space-y-3">
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="font-semibold text-slate-200">11 Preset ô cờ dựng sẵn</div>
            <div id="sq-preset-grid" class="grid grid-cols-2 sm:grid-cols-3 gap-2"></div>
          </div>
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="font-semibold text-[#c8a96e]">Preset ô cờ tự lưu (IndexedDB)</div>
            <div class="flex gap-2">
              <input id="sq-preset-name" type="text" placeholder="Tên bộ ô cờ..." class="flex-1 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-2.5 py-1.5" />
              <button id="sq-preset-save" type="button" class="px-3 py-1.5 rounded-[6px] bg-[#c8a96e] font-medium">Lưu ô cờ</button>
            </div>
            <div id="sq-saved-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
          </div>
          <div class="grid grid-cols-2 gap-2.5 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="flex items-center justify-between gap-2">Ô sáng <input id="pick-light" type="color" value="#ded9e8" /></label>
            <label class="flex items-center justify-between gap-2">Ô tối <input id="pick-dark" type="color" value="#4e597c" /></label>
            <label class="flex items-center justify-between gap-2">Nước vừa đi (sáng) <input id="pick-lm-light" type="color" value="#c8a96e" /></label>
            <label class="flex items-center justify-between gap-2">Nước vừa đi (tối) <input id="pick-lm-dark" type="color" value="#b89448" /></label>
            <label class="flex items-center justify-between gap-2">Ô đang chọn <input id="pick-sel" type="color" value="#c8a96e" /></label>
            <label class="flex items-center justify-between gap-2">Ô chiếu tướng <input id="pick-check" type="color" value="#e11d48" /></label>
            <label class="flex items-center justify-between gap-2">Gợi ý nước đi <input id="pick-hint" type="color" value="#c8a96e" /></label>
            <div class="flex items-center justify-between gap-1.5">
              <span>Tọa độ</span>
              <div class="flex items-center gap-1">
                <input id="pick-coord" type="color" value="#f1f5f9" />
                <button id="btn-coord-auto" type="button" class="px-1.5 py-0.5 rounded bg-white/10 text-[10px]">Tự động</button>
              </div>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="space-y-1">Độ mờ ô (<span id="sq-op-val">100</span>%)<input id="sq-op" type="range" min="0" max="1" step="0.02" class="w-full" /></label>
            <label class="space-y-1">Bo góc ô (<span id="sq-rad-val">0</span>px)<input id="sq-rad" type="range" min="0" max="10" step="1" class="w-full" /></label>
            <label class="space-y-1">Khe hở (<span id="sq-gap-val">0</span>px)<input id="sq-gap" type="range" min="0" max="4" step="0.5" class="w-full" /></label>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="space-y-1">Họa tiết ô cờ
              <select id="sq-texture" class="w-full rounded bg-[#171a20] border border-[#ebe4d6]/18 px-2 py-1.5">
                <option value="flat">Phẳng (Flat)</option>
                <option value="wood">Vân gỗ (Wood)</option>
                <option value="marble">Đá cẩm thạch (Marble)</option>
                <option value="dots">Chấm bi mịn (Dots)</option>
                <option value="gloss">Bóng kính (Gloss)</option>
              </select>
            </label>
            <label class="space-y-1">Vị trí tọa độ
              <select id="sq-coord-mode" class="w-full rounded bg-[#171a20] border border-[#ebe4d6]/18 px-2 py-1.5">
                <option value="inside">Trong ô cờ</option>
                <option value="outside">Ngoài viền bàn cờ</option>
                <option value="hidden">Ẩn tọa độ</option>
              </select>
            </label>
          </div>
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="flex flex-wrap gap-2">
              <label class="py-1.5 px-2.5 rounded-[6px] bg-[#c8a96e] cursor-pointer">Ảnh/GIF ô sáng<input id="sq-light-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
              <button id="sq-light-clear" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Gỡ ô sáng</button>
              <label class="py-1.5 px-2.5 rounded-[6px] bg-amber-500/30 border border-amber-400/35 cursor-pointer">Ảnh/GIF ô tối<input id="sq-dark-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" /></label>
              <button id="sq-dark-clear" type="button" class="py-1.5 px-2.5 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14">Gỡ ô tối</button>
            </div>
            <label class="block space-y-1">Phủ màu tint lên ảnh ô (<span id="sq-tint-val">25</span>%)<input id="sq-tint" type="range" min="0" max="1" step="0.05" class="w-full" /></label>
          </div>
          <button id="sq-reset-only" type="button" class="w-full py-2 rounded-[6px] bg-amber-500/15 border border-amber-400/35 text-amber-200 font-medium">Đặt lại ô cờ về mặc định (giữ nền bàn &amp; quân cờ)</button>
        </div>

        <div id="skin-pane-pieces" class="hidden space-y-3">
          <div class="space-y-2.5 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="font-semibold text-slate-100">6 Preset quân cờ vector (chọn 1 chạm)</div>
                <div class="text-[10.5px] text-[#9a958b]">Đổi preset nền vẫn giữ các quân PNG/GIF bạn tải đè riêng.</div>
              </div>
              <button id="pieces-reset-all" type="button" class="px-2.5 py-1 rounded-[6px] bg-white/10 hover:bg-white/15 border border-[#ebe4d6]/14 text-[11px]">Đặt lại mặc định</button>
            </div>
            <div id="piece-preset-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
          </div>
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="font-semibold text-[#c8a96e]">Preset quân cờ tùy chỉnh đã lưu (IndexedDB)</div>
            <div class="flex gap-2">
              <input id="piece-preset-name" type="text" placeholder="Tên bộ quân (vd: Neo + Hậu GIF)..." class="flex-1 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-2.5 py-1.5" />
              <button id="piece-preset-save" type="button" class="px-3 py-1.5 rounded-[6px] bg-[#c8a96e] font-medium whitespace-nowrap">Lưu bộ quân</button>
            </div>
            <div id="piece-saved-list" class="space-y-1.5"></div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <label class="py-1.5 px-3 rounded-[6px] bg-[#c8a96e] cursor-pointer">Tải nhiều quân (wK.png/wQ.gif...)<input id="batch-piece-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" multiple class="hidden" /></label>
            <button id="pieces-reset" type="button" class="py-1.5 px-3 rounded-[6px] bg-rose-500/15 text-rose-200 border border-rose-400/25">Gỡ hết ảnh riêng</button>
            <input id="single-piece-upload" type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.gif,image/*" class="hidden" />
          </div>
          <p class="text-[11px] text-[#9a958b]">Hỗ trợ wK..bP (.png/.jpg/.webp/.svg/.gif). Nhấn “Đổi” để thay 1 quân hoặc “Gỡ skin quân này” để quay về preset.</p>
          <div id="piece-custom-grid-w" class="grid grid-cols-3 sm:grid-cols-6 gap-2"></div>
          <div id="piece-custom-grid-b" class="grid grid-cols-3 sm:grid-cols-6 gap-2"></div>
        </div>

        <div id="skin-pane-backup" class="hidden space-y-3">
          <div class="space-y-2 bg-[#111317] border border-[#ebe4d6]/14 rounded-[6px] p-3">
            <div class="font-semibold text-[#c8a96e]">Thư viện preset skin (IndexedDB)</div>
            <div class="flex gap-2">
              <input id="skin-preset-name" type="text" placeholder="Tên preset skin..." class="flex-1 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/18 px-2.5 py-1.5" />
              <button id="skin-preset-save" type="button" class="px-3 py-1.5 rounded-[6px] bg-[#c8a96e] font-medium">Lưu preset</button>
            </div>
            <div id="skin-saved-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
          </div>
          <div class="flex gap-2">
            <button id="btn-export-json" type="button" class="flex-1 py-2.5 rounded-[6px] bg-[#c8a96e] font-medium">Export JSON (v2)</button>
            <label class="flex-1 py-2.5 rounded-[6px] bg-white/10 border border-[#ebe4d6]/14 text-center cursor-pointer">Import JSON<input id="import-json-input" type="file" accept=".json,application/json" class="hidden" /></label>
          </div>
          <button id="btn-cleanup-orphans" type="button" class="w-full py-2 rounded-[6px] bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-medium">Dọn ảnh/GIF mồ côi (IndexedDB)</button>
          <button id="skin-reset" type="button" class="w-full py-2 rounded-[6px] bg-rose-500/15 text-rose-200 border border-rose-400/25">Khôi phục toàn bộ mặc định</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const PIECE_UNICODE = { wK:'♔', wQ:'♕', wR:'♖', wB:'♗', wN:'♘', wP:'♙', bK:'♚', bQ:'♛', bR:'♜', bB:'♝', bN:'♞', bP:'♟' };
      const PIECE_VAL = { p:100, n:320, b:335, r:500, q:900, k:20000 };
      const PST_PAWN = [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0];
      const PST_KNIGHT = [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50];
      const OPENING_BOOK = {
        'start': ['e4','d4','c4','Nf3'],
        'e4': ['e5','c5','e6','c6'],
        'd4': ['d5','Nf6','e6'],
        'e4 e5': ['Nf3','Nc3','Bc4'],
        'e4 e5 Nf3': ['Nc6','Nf6'],
        'e4 c5': ['Nf3','Nc3']
      };
      const GRADE_ORDER = ['brilliant','great','best','excellent','good','book','inaccuracy','mistake','blunder'];
      const GRADE_META = {
        brilliant: { icon:'!!', label:'Thiên tài', cls:'text-cyan-300 bg-cyan-500/20 border-cyan-400/40' },
        great: { icon:'!', label:'Tuyệt vời', cls:'text-sky-300 bg-sky-500/20 border-sky-400/40' },
        best: { icon:'★', label:'Tốt nhất', cls:'text-emerald-300 bg-emerald-500/20 border-emerald-400/40' },
        excellent: { icon:'✓', label:'Xuất sắc', cls:'text-green-300 bg-green-500/15 border-green-400/35' },
        good: { icon:'○', label:'Tốt', cls:'text-slate-200 bg-white/10 border-[#ebe4d6]/24' },
        book: { icon:'📖', label:'Sách khai cuộc', cls:'text-amber-200 bg-amber-500/15 border-amber-400/35' },
        inaccuracy: { icon:'?!', label:'Chưa chính xác', cls:'text-yellow-300 bg-yellow-500/15 border-yellow-400/35' },
        mistake: { icon:'?', label:'Sai lầm', cls:'text-orange-300 bg-orange-500/20 border-orange-400/40' },
        blunder: { icon:'??', label:'Blunder', cls:'text-rose-300 bg-rose-500/20 border-rose-400/40' }
      };
      const DIFF_CFG = {
        easy: { label:'Dễ thở', mult:0.7, ev:0 },
        standard: { label:'Tiêu chuẩn', mult:1.0, ev:0.03 },
        pressure: { label:'Áp lực', mult:1.4, ev:0.06 },
        deadly: { label:'Sinh tử', mult:2.0, ev:0.1 }
      };
      const MOOD_PRESETS = {
        calm: { type:'calm', label:'Bình tĩnh', elo:0, attack:0, evBonus:0, blunder:0 },
        hyped: { type:'hyped', label:'Hưng phấn', elo:120, attack:24, evBonus:0.08, blunder:-0.02 },
        hurt: { type:'hurt', label:'Tự ái', elo:160, attack:42, evBonus:0.12, blunder:0.12 },
        annoyed: { type:'annoyed', label:'Bực bội', elo:160, attack:48, evBonus:0.16, blunder:0.14 },
        flustered: { type:'flustered', label:'Bối rối', elo:-180, attack:-10, evBonus:0.1, blunder:0.2 }
      };
      const ELO_BORDERS = [
        { id:'elo-bronze', name:'Đồng Cổ', tier:'<1000', min:0, max:999, kw:['đồng','bronze','tân thủ','học trò'], cfg:{ presetId:'elo-bronze', color:'#B8734B', width:2, style:'solid', radius:16, glowColor:'rgba(184,115,75,0.42)', glowSize:10, frameImage:'', frameScale:1.24, frameOffsetX:0, frameOffsetY:0 } },
        { id:'elo-silver', name:'Bạc Tinh Vân', tier:'1000–1399', min:1000, max:1399, kw:['bạc','silver','trăng','dịu dàng'], cfg:{ presetId:'elo-silver', color:'#B9C4D8', width:2, style:'solid', radius:16, glowColor:'rgba(185,196,216,0.5)', glowSize:12, frameImage:'', frameScale:1.24, frameOffsetX:0, frameOffsetY:0 } },
        { id:'elo-gold', name:'Vàng Hoàng Gia', tier:'1400–1699', min:1400, max:1699, kw:['vàng','gold','hoàng gia','nữ hoàng','royal'], cfg:{ presetId:'elo-gold', color:'#c8a96e', width:3, style:'double', radius:16, glowColor:'rgba(216,179,106,0.55)', glowSize:14, frameImage:'', frameScale:1.24, frameOffsetX:0, frameOffsetY:0 } },
        { id:'elo-emerald', name:'Ngọc Lục Bảo', tier:'1700–1999', min:1700, max:1999, kw:['ngọc','emerald','xanh','chiến thuật','sắc lạnh'], cfg:{ presetId:'elo-emerald', color:'#34D399', width:3, style:'solid', radius:18, glowColor:'rgba(52,211,153,0.55)', glowSize:16, frameImage:'', frameScale:1.24, frameOffsetX:0, frameOffsetY:0 } },
        { id:'elo-amethyst', name:'Thạch Anh Tím', tier:'2000–2199', min:2000, max:2199, kw:['tím','amethyst','bí ẩn','lạnh lùng','kuro'], cfg:{ presetId:'elo-amethyst', color:'#A78BFA', width:3, style:'double', radius:18, glowColor:'rgba(167,139,250,0.65)', glowSize:18, frameImage:'', frameScale:1.24, frameOffsetX:0, frameOffsetY:0 } },
        { id:'elo-grandmaster', name:'Kim Cương GM', tier:'2200+', min:2200, max:9999, kw:['kim cương','diamond','grandmaster','vô địch'], cfg:{ presetId:'elo-grandmaster', color:'#7DD3FC', width:4, style:'double', radius:20, glowColor:'rgba(125,211,252,0.72)', glowSize:20, frameImage:'', frameScale:1.26, frameOffsetX:0, frameOffsetY:0 } }
      ];
      const SQUARE_ONLY_DEFAULTS = {
        lightSquare:'#ded9e8', darkSquare:'#4e597c',
        lastMoveLightColor:'#c8a96e', lastMoveDarkColor:'#b89448',
        selectedSquareColor:'#c8a96e', checkSquareColor:'#e11d48', legalHintColor:'#c8a96e',
        coordColor:'', squareOpacity:1, squareRadius:0, squareGap:0,
        squareTexture:'flat', coordMode:'inside', lightSquareImage:'', darkSquareImage:'', squareImageTint:0.25
      };
      const PIECE_SKIN_PRESETS = [
        { id:'classic', name:'Staunton cổ điển', desc:'Bộ quân mặc định cân đối, chuẩn thi đấu.' },
        { id:'neo', name:'Neo / Hiện đại', desc:'Nét gọn, tương phản cao trên nền sáng & tối.' },
        { id:'gothic', name:'Hoàng gia / Gothic', desc:'Viền trang trí mảnh, dáng vương giả sắc sảo.' },
        { id:'minimal', name:'Tối giản / Tactile', desc:'Khối phẳng, viền sắc, dễ nhìn khi phân tích.' },
        { id:'brass_ivory', name:'Đồng & Ngà', desc:'Tông ấm sang trọng, hợp bàn gỗ & obsidian.' },
        { id:'glass', name:'Kính mờ / Viền mảnh', desc:'Trong mờ, stroke tự thích ứng nền ô.' }
      ];
      const PIECE_LABELS_VI = { k:'Vua', q:'Hậu', r:'Xe', b:'Tượng', n:'Mã', p:'Tốt' };
      const DEFAULT_SKIN = Object.assign({}, SQUARE_ONLY_DEFAULTS, {
        boardImage:'', boardBorderColor:'#3b425c', boardBorderWidth:1, boardBorderImage:'', boardRadius:12,
        frameBgColor:'#171a20', frameBgImage:'', frameBgOpacity:0.28, frameBorderColor:'#2a334d', frameBorderWidth:1,
        piecePreset:'classic',
        customPieces:{}
      });
      let pieceSvgUid = 1;
      function buildPieceSvgMarkup(type, isW, presetId, sqIsLight) {
        const pid = presetId || 'classic';
        const gid = 'wcpg-' + (pieceSvgUid++);
        if (pid === 'neo') {
          const f = isW ? '#FFFFFF' : '#1A202E', s = isW ? '#192030' : '#E2E8F0', inn = isW ? '#DCE3F2' : '#323E57', ac = isW ? '#6366F1' : '#818CF8';
          const bodies = {
            p:'<rect x="11" y="34" width="23" height="5.5" rx="2.75" fill="'+f+'"/><path d="M15.5 34c0-5.8 3-10.2 3.8-13.5h6.4c.8 3.3 3.8 7.7 3.8 13.5z" fill="'+f+'"/><circle cx="22.5" cy="14" r="5.6" fill="'+f+'"/><rect x="15" y="19.5" width="15" height="3" rx="1.5" fill="'+inn+'"/><path d="M14.5 36.7h16" stroke="'+ac+'" stroke-width="1.4"/>',
            r:'<rect x="10" y="34.5" width="25" height="5" rx="2.5" fill="'+f+'"/><path d="M13 34.5l1.8-17h15.4l1.8 17z" fill="'+f+'"/><path d="M10.5 17.5V9.5h4.8v3.2h4.2V9.5h6v3.2h4.2V9.5h4.8v8z" fill="'+f+'"/><rect x="18.5" y="21" width="8" height="9" rx="2" fill="'+inn+'" stroke="none"/>',
            n:'<rect x="10.5" y="34.5" width="24" height="5" rx="2.5" fill="'+f+'"/><path d="M15 34.5c0-6.5 4.2-9.5 4.2-13.5l-4.5 2.5c-2.2 1.2-5 .3-5.2-2.2-.2-2 1.5-4.3 4-6.3L19 9l2.5 2.2 2.8-2.2c7.5 1 12.2 7.5 12.2 18.2 0 2.8-.6 5.2-1.5 7.3z" fill="'+f+'"/><path d="M24 12.5c4.5 2 8 6.8 8.3 15.8" fill="none" stroke="'+ac+'" stroke-width="1.8"/><circle cx="17.2" cy="14.5" r="1.4" fill="'+s+'" stroke="none"/>',
            b:'<rect x="10.5" y="34.5" width="24" height="5" rx="2.5" fill="'+f+'"/><path d="M14.5 34.5c0-3.2 1.8-5.5 3-7-4.5-3.2-4.8-10.2 5-16.5 9.8 6.3 9.5 13.3 5 16.5 1.2 1.5 3 3.8 3 7z" fill="'+f+'"/><circle cx="22.5" cy="8.2" r="2.8" fill="'+ac+'"/><path d="M19 20.5l7-4.2" stroke="'+ac+'" stroke-width="2"/>',
            q:'<rect x="10" y="34.5" width="25" height="5" rx="2.5" fill="'+f+'"/><path d="M13 34.5l-1.2-6L7 15l7.5 7.5L18 11l4.5 9.5L27 11l3.5 11.5L38 15l-4.8 13.5-1.2 6z" fill="'+f+'"/><circle cx="7" cy="12.5" r="2.3" fill="'+ac+'"/><circle cx="18" cy="8.8" r="2.3" fill="'+ac+'"/><circle cx="27" cy="8.8" r="2.3" fill="'+ac+'"/><circle cx="38" cy="12.5" r="2.3" fill="'+ac+'"/>',
            k:'<rect x="10" y="34.5" width="25" height="5" rx="2.5" fill="'+f+'"/><path d="M13.5 34.5v-5.8c-4.5-2.5-6.5-8.5-3.2-12.2 3-3.5 8.5-2.5 12.2 2.2 3.7-4.7 9.2-5.7 12.2-2.2 3.3 3.7 1.3 9.7-3.2 12.2v5.8z" fill="'+f+'"/><path d="M22.5 13.2V5.8M18.8 9.2h7.4" stroke="'+ac+'" stroke-width="2.8"/>'
          };
          return '<svg viewBox="0 0 45 45" class="w-full h-full" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,0.42))" data-piece-preset="neo"><g stroke="'+s+'" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+bodies[type]+'</g></svg>';
        }
        if (pid === 'gothic') {
          const f = isW ? '#F5EFE4' : '#191426', s = isW ? '#2E233A' : '#c8a96e', t = isW ? '#A67C37' : '#F3D78E', inn = isW ? '#DFD0B5' : '#2C2242';
          const bodies = {
            p:'<path d="M10.5 39.5l3-4.5h18l3 4.5zM15.5 35l3-15.5h8l3 15.5z" fill="'+f+'"/><path d="M16 20l6.5-2.8L29 20l-6.5 2.5z" fill="'+inn+'"/><path d="M22.5 7.5l4.2 5.8-4.2 4.4-4.2-4.4z" fill="'+f+'"/><path d="M22.5 23.5v8" stroke="'+t+'" stroke-width="1.1"/>',
            r:'<path d="M9 39.5l2.5-4.5h22l2.5 4.5zM13.5 35l1.8-18h14.4l1.8 18z" fill="'+f+'"/><path d="M10.5 14V7.5l3 2 2.5-2v4h3V7.5l3.5 2.2L26 7.5v4h3v-4l2.5 2 3-2V14z" fill="'+f+'"/><path d="M22.5 20.5l2.8 4.2-2.8 4.2-2.8-4.2z" fill="none" stroke="'+t+'" stroke-width="1.2"/>',
            n:'<path d="M10 39.5l2.8-4.5h19.4l2.8 4.5zM14.5 35c1-7 5-9.8 5.2-14.2L12.5 25l-4-2 5-10 4-3.5L19 6l3 2.8 3.5-2c7 2.5 11.2 9.5 11.2 19.2 0 3.2-.8 6.5-2.2 9z" fill="'+f+'"/><path d="M25.5 9.5l5 7.5-1.5 10.5 2.5 5.5" fill="none" stroke="'+t+'" stroke-width="1.15"/>',
            b:'<path d="M9.5 39.5l3-4.5h20l3 4.5zM14.5 35l2-6.2C13 24.5 15 16 22.5 9.5c7.5 6.5 9.5 15 6 19.3l2 6.2z" fill="'+f+'"/><path d="M22.5 4.8l2 2.7-2 2.4-2-2.4z" fill="'+t+'"/><path d="M22.5 15.5v11M18.5 20.5h8" stroke="'+t+'" stroke-width="1.3"/>',
            q:'<path d="M9 39.5l2.8-4.5h21.4l2.8 4.5zM12.5 35l-1-6L5.5 13l8.5 9 3.5-12 5 11.2 5-11.2 3.5 12 8.5-9-6 16-1 6z" fill="'+f+'"/><path d="M22.5 5.2l2.1 3-2.1 3-2.1-3z" fill="'+t+'"/><path d="M12.2 29.2h20.6M13.5 32.2h18" stroke="'+t+'" stroke-width="1.05"/>',
            k:'<path d="M9.5 39.5l2.8-4.5h20.4l2.8 4.5zM13 35l-1-7c-4-2.5-6-8-2.8-11.8 3.2-3.8 8.8-3 13.3 2.5 4.5-5.5 10.1-6.3 13.3-2.5 3.2 3.8 1.2 9.3-2.8 11.8l-1 7z" fill="'+f+'"/><path d="M22.5 14V4.5M18 8.2h9" stroke="'+t+'" stroke-width="2.1"/><path d="M22.5 20l2.6 3.5-2.6 3.5-2.6-3.5z" fill="'+inn+'" stroke="'+t+'"/>'
          };
          return '<svg viewBox="0 0 45 45" class="w-full h-full" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,0.52))" data-piece-preset="gothic"><g stroke="'+s+'" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">'+bodies[type]+'</g></svg>';
        }
        if (pid === 'minimal') {
          const f = isW ? '#F1F5F9' : '#1E2430', s = isW ? '#0F172A' : '#E2E8F0', c = isW ? '#0F172A' : '#94A3B8';
          const bodies = {
            p:'<polygon points="12,38 33,38 29,22 16,22" fill="'+f+'"/><rect x="17" y="10" width="11" height="10" rx="5" fill="'+f+'"/>',
            r:'<rect x="10" y="34" width="25" height="5" fill="'+f+'"/><rect x="14" y="17" width="17" height="17" fill="'+f+'"/><polygon points="10,17 10,8 15,8 15,12 20,12 20,8 25,8 25,12 30,12 30,8 35,8 35,17" fill="'+f+'"/>',
            n:'<rect x="10" y="34" width="25" height="5" fill="'+f+'"/><polygon points="14,34 19,20 10,23 8,16 17,9 26,9 35,18 35,34" fill="'+f+'"/><rect x="16" y="14" width="3" height="3" fill="'+c+'" stroke="none"/>',
            b:'<rect x="10" y="34" width="25" height="5" fill="'+f+'"/><polygon points="14,34 17,22 22.5,10 28,22 31,34" fill="'+f+'"/><circle cx="22.5" cy="7.5" r="2.5" fill="'+f+'"/><line x1="19" y1="22" x2="26" y2="22" stroke="'+c+'" stroke-width="2"/><line x1="22.5" y1="18.5" x2="22.5" y2="25.5" stroke="'+c+'" stroke-width="2"/>',
            q:'<rect x="10" y="34" width="25" height="5" fill="'+f+'"/><polygon points="12,34 7,14 16,22 22.5,9 29,22 38,14 33,34" fill="'+f+'"/><rect x="5" y="11" width="4" height="4" fill="'+f+'"/><rect x="20.5" y="6" width="4" height="4" fill="'+f+'"/><rect x="36" y="11" width="4" height="4" fill="'+f+'"/>',
            k:'<rect x="10" y="34" width="25" height="5" fill="'+f+'"/><polygon points="12,34 9,19 22.5,15 36,19 33,34" fill="'+f+'"/><line x1="22.5" y1="14" x2="22.5" y2="5" stroke-width="3.2"/><line x1="17.5" y1="9" x2="27.5" y2="9" stroke-width="3.2"/>'
          };
          return '<svg viewBox="0 0 45 45" class="w-full h-full" data-piece-preset="minimal"><g stroke="'+s+'" stroke-width="2" stroke-linejoin="miter" stroke-linecap="square">'+bodies[type]+'</g></svg>';
        }
        const isBI = pid === 'brass_ivory', isGL = pid === 'glass';
        const defs = isBI
          ? '<defs><linearGradient id="'+gid+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+(isW?'#FFF7E4':'#9B6B38')+'"/><stop offset="60%" stop-color="'+(isW?'#E6CFA0':'#4E2E14')+'"/><stop offset="100%" stop-color="'+(isW?'#C9A86A':'#2C1709')+'"/></linearGradient></defs>'
          : isGL
            ? '<defs><linearGradient id="'+gid+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+(isW?(sqIsLight?'rgba(255,255,255,0.82)':'rgba(241,245,249,0.52)'):(sqIsLight?'rgba(15,23,42,0.68)':'rgba(15,23,42,0.74)'))+'"/><stop offset="100%" stop-color="'+(isW?(sqIsLight?'rgba(203,213,225,0.56)':'rgba(148,163,184,0.22)'):(sqIsLight?'rgba(51,65,85,0.58)':'rgba(99,102,241,0.26)'))+'"/></linearGradient></defs>'
            : '';
        const f = (isBI || isGL) ? ('url(#'+gid+')') : (isW ? '#F7F5FC' : '#1E2433');
        const s = isBI ? (isW ? '#5C4326' : '#E7C582') : isGL ? (isW ? (sqIsLight ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.94)') : (sqIsLight ? 'rgba(15,23,42,0.95)' : 'rgba(196,181,253,0.92)')) : (isW ? '#1D2230' : '#0E121C');
        const d = isBI ? (isW ? '#B88B44' : '#F3D89A') : isGL ? (isW ? 'rgba(255,255,255,0.92)' : 'rgba(196,181,253,0.8)') : (isW ? '#1D2230' : '#C9D2E8');
        const classic = {
          p:'<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/><path d="M14.5 36.2h16" fill="none" stroke="'+d+'" stroke-width="1.4"/>',
          r:'<path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke="'+d+'" stroke-width="1.2"/>',
          n:'<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="14.5" r="0.95" fill="'+d+'" stroke="none"/>',
          b:'<path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke="'+d+'" stroke-width="1.4"/>',
          q:'<circle cx="6" cy="12" r="2.4"/><circle cx="14" cy="9" r="2.4"/><circle cx="22.5" cy="8" r="2.4"/><circle cx="31" cy="9" r="2.4"/><circle cx="39" cy="12" r="2.4"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="'+d+'" stroke-width="1.1"/>',
          k:'<path d="M22.5 11.63V6M20 8h5" fill="none" stroke="'+(isBI?d:s)+'" stroke-width="2.1"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" fill="none" stroke="'+d+'" stroke-width="1.3"/>'
        };
        return '<svg viewBox="0 0 45 45" class="w-full h-full" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,0.48))" data-piece-preset="'+(isBI?'brass_ivory':isGL?'glass':'classic')+'">'+defs+'<g fill="'+f+'" stroke="'+s+'" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+classic[type]+'</g></svg>';
      }
      const SQUARE_PRESETS = [
        { id:'twilight', name:'Cẩm thạch tím', lightSquare:'#ded9e8', darkSquare:'#4e597c', squareTexture:'flat', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'walnut', name:'Gỗ óc chó', lightSquare:'#edd9b8', darkSquare:'#8c5a3c', squareTexture:'wood', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'tournament', name:'Xanh đấu trường', lightSquare:'#ebecd0', darkSquare:'#648653', squareTexture:'flat', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'obsidian', name:'Đêm obsidian', lightSquare:'#cfd6e3', darkSquare:'#2c3448', squareTexture:'flat', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'black_gold_marble', name:'Đá cẩm thạch đen-vàng', lightSquare:'#e6d8b8', darkSquare:'#232028', lastMoveLightColor:'#e2bd64', lastMoveDarkColor:'#9c782a', checkSquareColor:'#ef4444', legalHintColor:'#e2bd64', squareTexture:'marble', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'mahogany', name:'Gỗ gụ cổ điển', lightSquare:'#e4c7a3', darkSquare:'#5e2c22', lastMoveLightColor:'#dfb462', lastMoveDarkColor:'#a67b33', checkSquareColor:'#dc2626', legalHintColor:'#e8c47a', squareTexture:'wood', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'ice_slate', name:'Băng tuyết', lightSquare:'#e3f1f8', darkSquare:'#4b6b84', lastMoveLightColor:'#7dd3fc', lastMoveDarkColor:'#0284c7', selectedSquareColor:'#38bdf8', checkSquareColor:'#f43f5e', legalHintColor:'#38bdf8', squareTexture:'gloss', squareOpacity:0.94, squareRadius:2, squareGap:1 },
        { id:'vintage_parchment', name:'Giấy da / Vintage', lightSquare:'#f2e6cf', darkSquare:'#9c8364', lastMoveLightColor:'#d9aa59', lastMoveDarkColor:'#a37b3b', selectedSquareColor:'#92400e', checkSquareColor:'#b91c1c', legalHintColor:'#b45309', squareTexture:'dots', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'cyber_slate', name:'Cyberpunk xám-xanh lạnh', lightSquare:'#8ea3b8', darkSquare:'#16202e', lastMoveLightColor:'#22d3ee', lastMoveDarkColor:'#0e7490', selectedSquareColor:'#a78bfa', checkSquareColor:'#f43f5e', legalHintColor:'#22d3ee', squareTexture:'dots', squareOpacity:0.96, squareRadius:3, squareGap:1 },
        { id:'monochrome', name:'Tối giản Monochrome', lightSquare:'#d8d9df', darkSquare:'#343640', lastMoveLightColor:'#a1a1aa', lastMoveDarkColor:'#52525b', selectedSquareColor:'#f4f4f5', checkSquareColor:'#ef4444', legalHintColor:'#e4e4e7', squareTexture:'flat', squareOpacity:1, squareRadius:0, squareGap:0 },
        { id:'frosted_glass', name:'Kính mờ', lightSquare:'#e6ebf5', darkSquare:'#28324a', lastMoveLightColor:'#a78bfa', lastMoveDarkColor:'#d8bc85', selectedSquareColor:'#c8a96e', checkSquareColor:'#fb7185', legalHintColor:'#c4b5fd', squareTexture:'gloss', squareOpacity:0.56, squareRadius:4, squareGap:2 }
      ];
      const PAGE_BG_PRESETS = [
        { id:'obsidian', name:'Obsidian', color:'#111317', gradient:'radial-gradient(ellipse 65% 50% at 15% 10%, rgba(200, 169, 110, 0.06), transparent 65%), radial-gradient(ellipse 55% 45% at 88% 85%, rgba(216,179,106,0.10), transparent 65%)', overlayTone:'dark', overlayOpacity:0.25 },
        { id:'charcoal', name:'Than chì', color:'#131418', gradient:'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(148,163,184,0.12), transparent 62%), linear-gradient(180deg, #17181d 0%, #0d0e12 100%)', overlayTone:'dark', overlayOpacity:0.28 },
        { id:'rainy_night', name:'Đêm mưa', color:'#09111c', gradient:'radial-gradient(ellipse 60% 55% at 22% 18%, rgba(56,189,248,0.14), transparent 62%), radial-gradient(ellipse 65% 50% at 82% 82%, rgba(99,102,241,0.14), transparent 65%), linear-gradient(180deg, #0b1625 0%, #070b12 100%)', overlayTone:'dark', overlayOpacity:0.3 },
        { id:'muted_sunset', name:'Hoàng hôn trầm', color:'#181018', gradient:'radial-gradient(ellipse 65% 55% at 18% 12%, rgba(244,114,182,0.14), transparent 64%), radial-gradient(ellipse 60% 48% at 85% 24%, rgba(245,158,11,0.12), transparent 65%), linear-gradient(180deg, #1f121b 0%, #0d0b12 100%)', overlayTone:'dark', overlayOpacity:0.28 },
        { id:'mist', name:'Sương khói', color:'#12171d', gradient:'radial-gradient(ellipse 75% 55% at 50% 10%, rgba(203,213,225,0.14), transparent 65%), linear-gradient(160deg, #1a222b 0%, #0d1117 100%)', overlayTone:'dark', overlayOpacity:0.24 },
        { id:'night_forest', name:'Rừng đêm', color:'#0a1412', gradient:'radial-gradient(ellipse 62% 52% at 20% 20%, rgba(52,211,153,0.12), transparent 64%), radial-gradient(ellipse 55% 48% at 85% 80%, rgba(20,184,166,0.09), transparent 64%), linear-gradient(180deg, #0d1a17 0%, #070d0c 100%)', overlayTone:'dark', overlayOpacity:0.3 }
      ];
      const DEFAULT_PAGE_BG = { presetId:'obsidian', color:'#111317', gradient:PAGE_BG_PRESETS[0].gradient, image:'', opacity:0.85, blur:0, overlayOpacity:0.25, overlayTone:'dark', autoByWaifu:false, lockedManual:false };
      const PACE_CFG = {
        slow: { label:'Chậm', base:1450, min:900, max:3600, slide:380 },
        normal: { label:'Vừa', base:980, min:700, max:2600, slide:320 },
        fast: { label:'Nhanh', base:720, min:520, max:1550, slide:260 }
      };
      function sqTexImg(tex, isL) {
        if (tex === 'wood') return isL
          ? 'repeating-linear-gradient(12deg, rgba(120,76,34,0.06) 0px, rgba(120,76,34,0.06) 2px, transparent 2px, transparent 9px), repeating-linear-gradient(-4deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 1px, transparent 1px, transparent 14px)'
          : 'repeating-linear-gradient(12deg, rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 2px, transparent 2px, transparent 8px), repeating-linear-gradient(-3deg, rgba(255,230,190,0.06) 0px, rgba(255,230,190,0.06) 1px, transparent 1px, transparent 13px)';
        if (tex === 'marble') return isL
          ? 'linear-gradient(132deg, transparent 20%, rgba(255,255,255,0.28) 38%, transparent 50%, rgba(180,150,90,0.14) 72%, transparent 86%), radial-gradient(circle at 22% 76%, rgba(160,130,80,0.12), transparent 55%)'
          : 'linear-gradient(128deg, transparent 18%, rgba(226,189,100,0.16) 36%, transparent 48%, rgba(255,255,255,0.09) 70%, transparent 84%), radial-gradient(circle at 75% 24%, rgba(216,179,106,0.12), transparent 58%)';
        if (tex === 'dots') return isL ? 'radial-gradient(rgba(15,23,42,0.11) 1px, transparent 1.2px)' : 'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1.2px)';
        if (tex === 'gloss') return 'linear-gradient(145deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 38%, transparent 52%, rgba(0,0,0,0.10) 100%)';
        return '';
      }
      function hexRgba(col, a) {
        const sa = Math.max(0, Math.min(1, a));
        const m = String(col || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (!m) return col || 'rgba(222,217,232,' + sa + ')';
        let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join('');
        return 'rgba(' + parseInt(h.slice(0,2),16) + ',' + parseInt(h.slice(2,4),16) + ',' + parseInt(h.slice(4,6),16) + ',' + sa + ')';
      }
      function autoContrast(col, lightTxt, darkTxt) {
        const m = String(col || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (!m) return darkTxt || '#f1f5f9';
        let h = m[1]; if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const lum = (0.299 * parseInt(h.slice(0,2),16) + 0.587 * parseInt(h.slice(2,4),16) + 0.114 * parseInt(h.slice(4,6),16)) / 255;
        return lum > 0.58 ? (lightTxt || '#1e2433') : (darkTxt || '#f1f5f9');
      }
      function computeThinkDelay(opts) {
        const cfg = PACE_CFG[opts.paceMode] || PACE_CFG.normal;
        let mf = 1.0;
        if (opts.mood === 'hyped') mf = 0.75;
        else if (opts.mood === 'hurt') mf = 0.7 + Math.random() * 0.55;
        else if (opts.mood === 'annoyed') mf = 0.65 + Math.random() * 0.7;
        else if (opts.mood === 'flustered') mf = 1.45;
        if (opts.fractured) mf = Math.max(mf, 1.3);
        let pf = 1.0, lbl = 'Đang cân nhắc...';
        if (opts.isInCheck) { pf = 1.55; lbl = 'Đang tìm đường hóa giải chiếu...'; }
        else if (opts.isTense) { pf = 1.42 + Math.random() * 0.24; lbl = 'Đang tính đòn phản công...'; }
        else if (opts.isMajorCap) { pf = 1.15; lbl = 'Đang cân nhắc trao đổi quân...'; }
        else if (opts.isBook) { pf = 0.8; lbl = 'Đang vào nhịp khai cuộc...'; }
        else if (opts.isEndgame) { pf = 0.92 + Math.random() * 0.28; lbl = 'Đang tính tàn cuộc...'; }
        if (opts.isBluff) { pf += 0.28; lbl = 'Đang ấp ủ một nước đánh...'; }
        else if (opts.fractured) lbl = 'Đang lặng lẽ quan sát bàn cờ...';
        else if (opts.mood === 'flustered') lbl = 'Hơi bối rối... đang định thần lại';
        else if (opts.mood === 'hyped') lbl = 'Đang tăng tốc tính toán...';
        const raw = cfg.base * mf * pf + (Math.random() - 0.5) * 180;
        return { totalMs: Math.round(Math.max(cfg.min, Math.min(cfg.max, raw))), slideMs: cfg.slide, label: lbl };
      }
      const DEFAULT_LEVELS = [
        { level:1, name:'Xa lạ', threshold:0 }, { level:2, name:'Quen biết', threshold:30 },
        { level:3, name:'Thân thiết', threshold:80 }, { level:4, name:'Thấu hiểu', threshold:150 },
        { level:5, name:'Gắn kết', threshold:250 }
      ];
      const DEFAULT_EVENTS = [
        { id:'tea', title:'Nghỉ trà giữa ván', description:'Ổn định tâm lý · +3 Thân mật', dialogue:'Nghỉ một nhịp nhấp trà ấm nhé.', eloDelta:0, durationTurns:1, affectionDelta:3, mood:'calm' },
        { id:'boost', title:'Tăng hưng phấn', description:'Tăng 150 ELO trong 2 lượt', dialogue:'Thế trận bỗng sáng rực lên rồi!', eloDelta:150, durationTurns:2, mood:'hyped' },
        { id:'drop', title:'Mất tập trung', description:'Giảm 150 ELO trong 2 lượt', dialogue:'Khoan đã… tôi vừa phân tâm một nhịp.', eloDelta:-150, durationTurns:2, mood:'flustered' }
      ];

      // Stockfish Web Worker (Blob-wrapped CDN with JS Fallback)
      const sfState = { source:'fallback', detail:'Đang dùng JS Fallback', worker:null, ready:false, pending:null };
      function mapEloToSf(elo) {
        const e = Math.max(400, Math.min(3000, Math.round(elo)));
        const t = (e - 400) / 2600;
        return {
          skillLevel: Math.round(t * 20),
          depth: Math.max(3, Math.min(14, Math.round(3 + t * 11))),
          movetimeMs: Math.round(250 + t * 1600),
          multiPv: e < 2200 ? 3 : 2,
          secondaryPickChance: e < 900 ? 0.36 : e < 1400 ? 0.2 : e < 2000 ? 0.1 : e < 2600 ? 0.03 : 0
        };
      }
      function initStockfish() {
        try {
          const cdnUrl = 'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.js';
          const blob = new Blob(['try{importScripts("' + cdnUrl + '");}catch(e){postMessage("SF_ERR");}'], { type:'application/javascript' });
          const worker = new Worker(URL.createObjectURL(blob));
          const timer = setTimeout(() => {
            if (!sfState.ready) { try { worker.terminate(); } catch {} sfState.worker = null; sfState.source = 'fallback'; updateEngineBadge(); }
          }, 3200);
          worker.onmessage = (ev) => {
            const line = String(ev.data || '');
            if (line === 'SF_ERR') { clearTimeout(timer); sfState.worker = null; sfState.source = 'fallback'; updateEngineBadge(); return; }
            if (line.includes('uciok')) {
              clearTimeout(timer); sfState.ready = true; sfState.worker = worker; sfState.source = 'stockfish'; sfState.detail = 'Stockfish Worker';
              updateEngineBadge();
            } else if (line.startsWith('bestmove ') && sfState.pending) {
              const p = sfState.pending; sfState.pending = null;
              clearTimeout(p.timeoutId);
              const uci = line.split(' ')[1];
              p.resolve(uci && uci !== '(none)' ? uci : null);
            }
          };
          worker.onerror = () => { clearTimeout(timer); sfState.worker = null; sfState.source = 'fallback'; updateEngineBadge(); };
          worker.postMessage('uci');
        } catch { sfState.source = 'fallback'; updateEngineBadge(); }
      }
      function cancelSf() {
        if (sfState.worker) { try { sfState.worker.postMessage('stop'); } catch {} }
        if (sfState.pending) { clearTimeout(sfState.pending.timeoutId); sfState.pending.resolve(null); sfState.pending = null; }
      }
      function queryStockfishBestMove(fen, elo) {
        if (!sfState.worker || !sfState.ready) return Promise.resolve(null);
        const cfg = mapEloToSf(elo);
        return new Promise((resolve) => {
          cancelSf();
          const timeoutId = setTimeout(() => { cancelSf(); resolve(null); }, Math.max(4500, cfg.movetimeMs + 3200));
          sfState.pending = { resolve, timeoutId };
          try {
            sfState.worker.postMessage('setoption name Skill Level value ' + cfg.skillLevel);
            sfState.worker.postMessage('position fen ' + fen);
            sfState.worker.postMessage('go depth ' + cfg.depth + ' movetime ' + cfg.movetimeMs);
          } catch { clearTimeout(timeoutId); sfState.pending = null; resolve(null); }
        });
      }

      // IndexedDB v2: media + presets + orphan cleanup
      const idb = {
        db: null,
        open() {
          if (this.db) return Promise.resolve(this.db);
          return new Promise((res) => {
            if (!('indexedDB' in window)) return res(null);
            const r = indexedDB.open('waifu_chess_standalone_media', 2);
            r.onupgradeneeded = () => {
              const db = r.result;
              if (!db.objectStoreNames.contains('media')) db.createObjectStore('media');
              if (!db.objectStoreNames.contains('presets')) db.createObjectStore('presets');
            };
            r.onsuccess = () => { this.db = r.result; res(this.db); };
            r.onerror = () => res(null);
          });
        },
        async putMedia(k, v) {
          const db = await this.open(); if (!db) return v;
          return new Promise((res) => {
            const tx = db.transaction('media', 'readwrite');
            tx.objectStore('media').put(v, k);
            tx.oncomplete = () => { mediaCache['idb:' + k] = v; res('idb:' + k); };
            tx.onerror = () => res(v);
          });
        },
        async deleteMedia(k) {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => {
            const tx = db.transaction('media', 'readwrite');
            tx.objectStore('media').delete(k);
            tx.oncomplete = () => { delete mediaCache['idb:' + k]; res(true); };
            tx.onerror = () => res(false);
          });
        },
        async getLib(k, fallback) {
          const db = await this.open(); if (!db) return fallback;
          return new Promise((res) => {
            const req = db.transaction('presets', 'readonly').objectStore('presets').get(k);
            req.onsuccess = () => res(req.result !== undefined ? req.result : fallback);
            req.onerror = () => res(fallback);
          });
        },
        async putLib(k, v) {
          const db = await this.open(); if (!db) return;
          return new Promise((res) => {
            const tx = db.transaction('presets', 'readwrite');
            tx.objectStore('presets').put(v, k);
            tx.oncomplete = () => res(true);
            tx.onerror = () => res(false);
          });
        },
        async dumpMedia() {
          const db = await this.open(); if (!db) return {};
          return new Promise((res) => {
            const out = {}; const req = db.transaction('media', 'readonly').objectStore('media').openCursor();
            req.onsuccess = () => { const c = req.result; if (c) { out[String(c.key)] = c.value; c.continue(); } else res(out); };
            req.onerror = () => res(out);
          });
        },
        async hydrateMedia() {
          const map = await this.dumpMedia();
          Object.keys(map).forEach(k => { mediaCache['idb:' + k] = map[k]; });
        },
        async loadAllMedia(map) {
          for (const [k, v] of Object.entries(map || {})) {
            if (typeof v === 'string' && v.startsWith('data:')) await this.putMedia(k, v);
          }
        },
        async cleanupOrphans(refSet) {
          const map = await this.dumpMedia();
          const keys = Object.keys(map);
          let orphanCount = 0, freedBytes = 0;
          for (const k of keys) {
            if (!refSet.has('idb:' + k)) {
              freedBytes += (typeof map[k] === 'string' ? map[k].length : 0);
              await this.deleteMedia(k);
              orphanCount++;
            }
          }
          return { totalKeys: keys.length, orphanCount, freedBytes };
        }
      };

      const mediaCache = {};
      function loadStore(k, def) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : def; } catch { return def; } }
      function saveStore(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

      let waifus = loadStore('wc_sa_waifus', ${safeJson});
      if (!Array.isArray(waifus) || !waifus.length) waifus = ${safeJson};
      let activeId = localStorage.getItem('wc_sa_active') || waifus[0].id;
      let stats = loadStore('wc_sa_stats', {});
      let sessionStats = loadStore('wc_sa_session_stats', {});
      let progress = loadStore('wc_sa_progress', {});
      let skin = Object.assign({}, DEFAULT_SKIN, loadStore('wc_sa_skin', {}));
      let pageBg = Object.assign({}, DEFAULT_PAGE_BG, loadStore('wc_sa_page_bg', {}));
      let aiPaceMode = localStorage.getItem('wc_sa_pace') || 'normal';
      if (!PACE_CFG[aiPaceMode]) aiPaceMode = 'normal';
      let borderByWaifu = {};
      let borderPresets = [];
      let skinPresets = [];
      let squarePresets = [];
      let piecePresets = [];
      let singlePieceTarget = null;
      let pageBgPreviewObjUrl = null;
      let analysisEnabled = loadStore('wc_sa_analysis', true);
      let hintEnabled = loadStore('wc_sa_hint', true);
      let analysisDepth = Number(loadStore('wc_sa_an_depth', 2)) || 2;
      let difficulty = localStorage.getItem('wc_sa_diff') || 'standard';
      let sidePref = 'w';
      let setupSide = 'w';
      let setupDiff = difficulty;
      let setupWaifuId = activeId;
      let muted = loadStore('wc_sa_muted', false);

      let chess = new Chess();
      let playerColor = 'w';
      let flipped = false;
      let selected = null;
      let legal = [];
      let lastMove = null;
      let pendingPromo = null;
      let thinking = false;
      let thinkingLabel = 'Đang cân nhắc...';
      let waitTimer = null;
      let skipWaitResolve = null;
      let slidingMove = null;
      let lastSlideKey = 0;
      let slideClearTimer = null;
      let aiReqToken = 0;
      let gameOver = false;
      let lastAnalysis = null;
      let moveReviewEntries = [];
      let bestHint = null;
      let mood = Object.assign({ turns:0 }, MOOD_PRESETS.calm);
      let activeEvent = null;
      let cooldown = 0;
      let chatLog = [];
      let undoStack = [];
      let bonusAff = 0;
      let bluffCooldown = 0;
      let playerBlunderCount = 0;
      let lastOutcomeKey = 'draw';
      let currentDialogue = { label:'Tự tin', text:'' };
      let revFilter = 'all';
      let revIdx = 0;
      let resetConfirmId = null;
      let lastValReport = '';
      let lastValFilename = '';

      const BLUFF_ZONE_LABEL = { kingside:'Cánh Vua', queenside:'Cánh Hậu', center:'Trung tâm', trap:'Cạm bẫy' };
      const DEFAULT_BLUFFS = [
        { zone:'kingside', line:'Hừm… cánh vua của anh trông mong manh rồi đấy, tôi sắp mở đòn ở đó!' },
        { zone:'queenside', line:'Tôi đang chuẩn bị tràn quân bên cánh hậu, anh đã kịp che chắn chưa?' },
        { zone:'center', line:'Trung tâm sắp nổ tung rồi — nước này tôi ép thẳng trục giữa.' },
        { zone:'trap', line:'Anh tưởng mình đang lời thế à? Cẩn thận đấy, tôi vừa giăng xong cái bẫy rồi!' }
      ];
      const DEFAULT_FRAC_LINES = {
        sulking: ['Hừ… anh cứ nói kiểu đó nữa đi, tôi đang dỗi đấy.', 'Không muốn nói nhiều lúc này đâu… đi cờ đi.'],
        tense: ['Anh đi kiểu thiếu tập trung thế này làm tôi tụt hứng lắm đấy.', 'Bớt mắc lỗi ngớ ngẩn lại nhé, không khí căng rồi đấy.'],
        distant: ['Tôi nghĩ chúng ta nên giữ khoảng cách một chút trong vài ván tới.', '…Tôi sẽ chỉ đánh đúng luật thôi.']
      };
      const DEFAULT_REMATCH = {
        revenge: { win:['Vừa thua tôi mà đã đòi trả thù ngay à? Nhận kèo!'], loss:['Ván trước tôi lơ là thôi! Ván này trả thù nhé.'], draw:['Bất phân thắng bại nên muốn quyết ăn thua ngay sao? Nhận kèo!'] },
        swap: { win:['Đổi phe kiểm chứng thực lực à? Cầm Trắng thử xem nhé.'], loss:['Đổi màu quân để chứng minh ván trước không do lợi thế đi trước chứ gì? Chiều anh!'], draw:['Cùng thế trận đổi bên xem ai khai thác sâu hơn.'] },
        yield: { win:['Nhường tôi cầm Trắng dò bài sao? Tôi không khách sáo đâu.'], loss:['Dám nhường tôi đi trước sau khi vừa thắng tôi à… tự tin gớm!'], draw:['Nhường nhịp khai cuộc để thăm dò ý đồ của tôi à?'] }
      };
      const FRAC_THEME = {
        sulking: { label:'Dỗi', border:'rgba(244,114,182,0.58)', cls:'bg-pink-500/20 border-pink-400/45 text-pink-200', bar:'from-pink-700 to-rose-400' },
        tense: { label:'Căng thẳng', border:'rgba(244,63,94,0.62)', cls:'bg-rose-500/20 border-rose-400/50 text-rose-200', bar:'from-rose-700 to-amber-500' },
        distant: { label:'Giữ khoảng cách', border:'rgba(56,189,248,0.5)', cls:'bg-cyan-500/18 border-cyan-400/40 text-cyan-200', bar:'from-slate-600 to-cyan-500' }
      };

      const getActive = () => waifus.find(w => w.id === activeId) || waifus[0];
      const getProg = (id) => progress[id] || { affection:0, unlockedLevels:[1], unlockedEvents:[], eventLog:[], lockedRouteLevel:null, fracturedState:null, tauntStreak:0, blunderStreak:0 };
      const getStat = (id) => stats[id] || { wins:0, draws:0, losses:0 };
      const getSessStat = (id) => sessionStats[id] || { wins:0, draws:0, losses:0 };
      const resolveUrl = (ref) => (!ref ? '' : ref.startsWith('idb:') ? (mediaCache[ref] || '') : ref);
      const getBorderForElo = (elo) => ELO_BORDERS.find(p => elo >= p.min && elo <= p.max) || ELO_BORDERS[1];
      const getBorderCfg = (w) => Object.assign({}, getBorderForElo(w.elo).cfg, borderByWaifu[w.id] || {});
      const computeElo = (w) => {
        const md = mood.turns > 0 ? mood.elo : 0;
        const ed = activeEvent ? activeEvent.eloDelta : 0;
        const delta = md + ed;
        return { base:w.elo, delta, eff:Math.max(400, Math.min(3000, w.elo + delta)) };
      };
      const showNotice = (elId, msg, warn) => {
        const el = document.getElementById(elId);
        if (!el) return;
        el.textContent = msg;
        el.className = 'rounded-[6px] px-3 py-2 border text-[11px] ' + (warn ? 'bg-amber-500/15 border-amber-400/40 text-amber-200' : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200');
        el.classList.remove('hidden');
      };
      const readDataFile = (file, noticeId) => new Promise((res) => {
        const mb = file.size / (1024 * 1024);
        if (mb >= 6) showNotice(noticeId, 'File rất lớn (' + mb.toFixed(1) + ' MB) — GIF nặng có thể làm chậm trình duyệt.', true);
        else if (mb >= 2.5) showNotice(noticeId, 'Lưu ý file lớn (' + mb.toFixed(1) + ' MB). Đã lưu vào IndexedDB.', true);
        const r = new FileReader(); r.onload = () => res(String(r.result || '')); r.readAsDataURL(file);
      });

      // Enhanced Web Audio cues
      function playTone(freq, dur, type, delay, vol) {
        if (muted) return;
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = type || 'sine'; o.frequency.value = freq;
          o.connect(g); g.connect(ctx.destination);
          const t0 = ctx.currentTime + (delay || 0);
          g.gain.setValueAtTime(vol || 0.06, t0);
          g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
          o.start(t0); o.stop(t0 + dur);
        } catch {}
      }
      function playMoveAudio(mv, inCheck) {
        if (!mv) return;
        if (mv.flags && (mv.flags.includes('k') || mv.flags.includes('q'))) { playTone(380, 0.09, 'triangle', 0, 0.06); playTone(520, 0.11, 'triangle', 0.08, 0.06); }
        else if (mv.flags && mv.flags.includes('e')) { playTone(620, 0.07, 'sine', 0, 0.06); playTone(440, 0.08, 'triangle', 0.06, 0.05); }
        else if (mv.promotion) { playTone(523, 0.09, 'triangle', 0, 0.06); playTone(659, 0.09, 'triangle', 0.08, 0.06); playTone(784, 0.16, 'sine', 0.16, 0.07); }
        else if (mv.captured) playTone(300, 0.1, 'triangle', 0, 0.07);
        else playTone(480, 0.07, 'sine', 0, 0.05);
        if (inCheck) { playTone(740, 0.09, 'sawtooth', 0.06, 0.045); playTone(880, 0.12, 'sawtooth', 0.14, 0.045); }
      }

      // JS Fallback Minimax + Alpha-Beta + PST + Opening Book
      function evalBoard(c) {
        if (c.in_checkmate()) return c.turn() === 'w' ? -99000 : 99000;
        if (c.in_draw()) return 0;
        let s = 0; const b = c.board();
        for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) {
          const p = b[r][col]; if (!p) continue;
          const idx = p.color === 'w' ? (r * 8 + col) : ((7 - r) * 8 + col);
          let pos = (r >= 2 && r <= 5 && col >= 2 && col <= 5) ? 14 : 0;
          if (p.type === 'p') pos += PST_PAWN[idx] * 0.6;
          else if (p.type === 'n') pos += PST_KNIGHT[idx] * 0.6;
          s += (p.color === 'w' ? 1 : -1) * (PIECE_VAL[p.type] + pos);
        }
        return Math.round(s);
      }
      function negamax(c, depth, alpha, beta) {
        if (depth === 0 || c.game_over()) return c.turn() === 'w' ? evalBoard(c) : -evalBoard(c);
        const moves = c.moves({ verbose:true });
        moves.sort((a, b) => (b.captured ? 10 : 0) - (a.captured ? 10 : 0));
        let best = -1e9;
        for (const m of moves) {
          c.move(m);
          const sc = -negamax(c, depth - 1, -beta, -alpha);
          c.undo();
          if (sc > best) best = sc;
          if (sc > alpha) alpha = sc;
          if (alpha >= beta) break;
        }
        return best;
      }
      function isBookPos(c) {
        const h = c.history();
        if (h.length > 6) return false;
        const key = h.join(' ') || 'start';
        return Boolean(OPENING_BOOK[key]);
      }
      function detectSacrifice(beforeChess, mv) {
        if (!mv) return false;
        const moverVal = PIECE_VAL[mv.piece] || 0;
        const capVal = mv.captured ? (PIECE_VAL[mv.captured] || 0) : 0;
        if (moverVal < 300 || capVal >= moverVal) return false;
        const test = new Chess(beforeChess.fen());
        const res = test.move({ from:mv.from, to:mv.to, promotion:mv.promotion });
        if (!res) return false;
        const replies = test.moves({ verbose:true });
        return replies.some(r => r.to === mv.to && (PIECE_VAL[r.piece] || 0) <= moverVal);
      }
      function findBestWithDepth(c, depth) {
        const moves = c.moves({ verbose:true });
        if (!moves.length) return { best:null, secondGap:0, bestWhiteCp:evalBoard(c) };
        const maxW = c.turn() === 'w';
        const d = Math.max(1, Math.min(3, depth));
        const scored = [];
        for (const m of moves) {
          c.move(m);
          const scWhite = d <= 1 ? evalBoard(c) : (maxW ? -negamax(c, d - 1, -1e9, 1e9) : negamax(c, d - 1, -1e9, 1e9));
          c.undo();
          scored.push({ m, scWhite, scSide: maxW ? scWhite : -scWhite });
        }
        scored.sort((a, b) => b.scSide - a.scSide);
        const top = scored[0];
        const second = scored[1];
        return {
          best: { from:top.m.from, to:top.m.to, san:top.m.san },
          secondGap: second ? (top.scSide - second.scSide) : 0,
          bestWhiteCp: top.scWhite
        };
      }
      function gradeMove(san, color, evalBeforeW, evalAfterW, bestMove, opts) {
        const persp = color === 'w' ? 1 : -1;
        const delta = (evalAfterW - evalBeforeW) * persp;
        const o = opts || {};
        const matched = Boolean(bestMove && bestMove.san === san);
        if (o.isBookMove && delta >= -45) return Object.assign({ grade:'book', delta }, GRADE_META.book);
        if (o.isSacrifice && !o.isBookMove && (o.searchDepth || 1) >= 2 && delta >= -20 && evalAfterW * persp >= -40) {
          return Object.assign({ grade:'brilliant', delta }, GRADE_META.brilliant);
        }
        if ((matched && (o.secondBestGapCp || 0) >= 110 && (o.searchDepth || 1) >= 2) || delta >= 140) {
          return Object.assign({ grade:'great', delta }, GRADE_META.great);
        }
        if (matched) return Object.assign({ grade:'best', delta }, GRADE_META.best);
        if (delta <= -240) return Object.assign({ grade:'blunder', delta }, GRADE_META.blunder);
        if (delta <= -120) return Object.assign({ grade:'mistake', delta }, GRADE_META.mistake);
        if (delta <= -50) return Object.assign({ grade:'inaccuracy', delta }, GRADE_META.inaccuracy);
        if (delta >= -20) return Object.assign({ grade:'excellent', delta }, GRADE_META.excellent);
        return Object.assign({ grade:'good', delta }, GRADE_META.good);
      }
      function computeAccuracy(entries, color) {
        const list = entries.filter(e => e.color === color);
        if (!list.length) return 100;
        const total = list.reduce((acc, e) => {
          const loss = Math.max(0, -e.deltaCp);
          const sc = 103.1668 * Math.exp(-0.04354 * (loss / 10)) - 3.1669;
          return acc + Math.max(0, Math.min(100, sc));
        }, 0);
        return Math.round((total / list.length) * 10) / 10;
      }

      function chooseFallbackMove(c, elo, mods) {
        const moves = c.moves({ verbose:true });
        if (!moves.length) return null;
        const eff = Math.max(400, Math.min(3000, elo + (mods.elo || 0)));
        const mate = moves.find(m => m.san.includes('#'));
        if (eff >= 800 && mate) return mate;
        const hKey = c.history().join(' ') || 'start';
        if (eff >= 1500 && OPENING_BOOK[hKey]) {
          const picks = OPENING_BOOK[hKey].filter(s => moves.some(m => m.san === s));
          if (picks.length) return moves.find(m => m.san === picks[Math.floor(Math.random() * picks.length)]);
        }
        const blunder = Math.max(0, Math.min(0.55, (eff < 850 ? 0.3 : eff < 1250 ? 0.14 : eff < 2000 ? 0.04 : 0) + (mods.blunder || 0)));
        if (Math.random() < blunder) return moves[Math.floor(Math.random() * moves.length)];
        const depth = eff >= 2200 ? 2 : 1;
        const maxW = c.turn() === 'w';
        let best = moves[0], bestS = maxW ? -1e9 : 1e9;
        for (const m of moves) {
          c.move(m);
          let val = depth >= 2 ? (maxW ? -negamax(c, 1, -1e9, 1e9) : negamax(c, 1, -1e9, 1e9)) : evalBoard(c);
          c.undo();
          if (mods.attack && (m.captured || m.san.includes('+'))) val += maxW ? mods.attack : -mods.attack;
          val += (Math.random() - 0.5) * (eff < 1100 ? 85 : eff < 2000 ? 22 : 4);
          if ((maxW && val > bestS) || (!maxW && val < bestS)) { bestS = val; best = m; }
        }
        return best;
      }

      function computeHint() {
        if (gameOver || thinking || chess.turn() !== playerColor) { bestHint = null; return; }
        const res = findBestWithDepth(chess, analysisDepth >= 3 ? 2 : 1);
        bestHint = res.best;
      }

      function updateEngineBadge() {
        const badge = document.getElementById('engine-badge');
        const warn = document.getElementById('engine-fallback-warn');
        const isSf = sfState.source === 'stockfish';
        badge.textContent = isSf ? 'Stockfish Worker' : 'JS Fallback';
        badge.className = 'px-1.5 py-0.5 rounded border text-[9.5px] font-mono whitespace-nowrap ' + (isSf ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200' : 'border-amber-400/35 bg-amber-500/15 text-amber-200');
        const w = getActive();
        const eff = computeElo(w).eff;
        warn.classList.toggle('hidden', isSf || eff < 2800);
      }

      function pickLine(w, cat) {
        const pool = (w.dialogues && w.dialogues[cat] && w.dialogues[cat].length) ? w.dialogues[cat] : ['…'];
        return pool[Math.floor(Math.random() * pool.length)];
      }
      // === Turn 10: Lobby, Player Profile & 100 Achievements ===
      const SA_ACHIEVEMENTS = ${safeAchJson};
      const SA_ACH_CATS = ${safeAchCatsJson};
      const SA_DEFAULT_PROFILE = ${safeDefProfileJson};
      const SA_PROFILE_BORDERS = ${safeProfileBordersJson};
      const SA_DEFAULT_ACH_STATS = ${safeDefAchStatsJson};
      const SA_SAMPLE_TXT = ${safeSampleTxtJson};
      const SA_PLAYER_CLASSES = ${safeClassesJson};
      const SA_SPEECH_MENU = ${safeSpeechMenuJson};
      const SA_ACTION_MENU = ${safeActionMenuJson};
      const SA_SPEECH_LABELS = ${safeSpeechLabelsJson};
      const SA_ACTION_LABELS = ${safeActionLabelsJson};
      const SA_RARITY = { common:{ l:'Thường', c:'text-[#9a958b]' }, rare:{ l:'Hiếm', c:'text-[#7ea88c]' }, epic:{ l:'Sử thi', c:'text-[#c8a96e]' }, legendary:{ l:'Huyền thoại', c:'text-[#e0a29e]' } };

      let viewMode = 'lobby';
      let lobbyTab = 'play';
      let detailWaifuId = null;
      let detailTab = 'overview';
      let openMenuKind = null;
      let menuToneFilter = 'all';
      let menuSearchQuery = '';
      let pendingMenuItem = null;
      let menuBluffMod = 0;
      let menuEventBoost = 0;
      let achStatusFilter = 'all';
      let achCatFilter = 'all';
      let achQuery = '';
      let achPage = 1;
      let lcDeleteConfirmId = null;
      let lcResetConfirmId = null;
      let playerProfile = Object.assign({}, SA_DEFAULT_PROFILE);
      let achState = { unlocked:{}, stats:Object.assign({}, SA_DEFAULT_ACH_STATS, { uniqueOpponentsBeatenIds:[] }) };
      let gameFlags = { usedUndo:false, usedHint:false, usedAnalysis:false, minEval:0, hadBluff:false, moodBoosted:false, isRematch:false, prevOutcome:null };

      function saAchVal(id, s) {
        const m = {
          tac_01:s.totalMovesPlayed, tac_02:s.castlings, tac_03:s.totalCaptures, tac_04:s.totalChecks,
          tac_05:s.enPassants, tac_06:s.promotions, tac_07:s.promotions, tac_08:s.underpromotions,
          tac_09:s.bookMoves, tac_10:s.bestMoves, tac_11:s.greatMoves, tac_12:s.brilliantMoves,
          tac_13:s.brilliantMoves, tac_16:s.longestWinMoves, tac_17:s.zeroBlunderWins,
          tac_18:s.zeroBlunderWins, tac_19:s.comebackWins, tac_20:s.stalemates,
          elo_01:s.wins, elo_02:s.winsVs1500, elo_03:s.winsVs1800, elo_04:s.winsVs2000,
          elo_05:s.winsVs2200, elo_06:s.winsVs2400, elo_07:s.winsVs2600, elo_08:s.winsVs2800,
          elo_09:s.winsVs3000, elo_11:s.winsHardDifficulty, elo_12:s.winsDeadlyDifficulty,
          elo_13:s.winsDeadlyDifficulty, elo_14:s.winsVsMoodBoosted, elo_15:s.winsAsWhite, elo_16:s.winsAsBlack,
          mg_01:s.chatMessages, mg_02:s.chatMessages, mg_03:s.chatMessages, mg_04:s.tauntsSent,
          mg_05:s.tauntsSent, mg_06:s.pleadsSent, mg_07:s.complimentsSent, mg_08:s.actionsSent,
          mg_09:s.moodChangesTriggered, mg_10:s.moodChangesTriggered, mg_11:s.bluffsEncountered,
          mg_12:s.bluffsEncountered, mg_13:s.genuineBluffsSeen, mg_14:s.truthfulBluffsSeen,
          mg_15:s.winsAfterBluff, mg_16:s.winsAfterBluff,
          rel_01:s.maxLevelReached, rel_02:s.maxLevelReached, rel_03:s.maxLevelReached, rel_04:s.maxLevelReached,
          rel_05:s.maxAffectionReached, rel_06:s.maxAffectionReached, rel_07:s.unlockedMilestonesTotal,
          rel_08:s.unlockedMilestonesTotal, rel_09:s.fracturedTriggered, rel_10:s.fracturedTriggered,
          rel_11:s.fracturedHealed, rel_12:s.fracturedHealed, rel_13:s.lockedRouteUsed, rel_14:s.affectionResets,
          rel_15:(s.uniqueOpponentsBeatenIds||[]).length, rel_16:(s.uniqueOpponentsBeatenIds||[]).length,
          ev_01:s.midGameEventsTriggered, ev_02:s.midGameEventsTriggered, ev_03:s.midGameEventsTriggered,
          ev_04:s.endEventsUnlocked, ev_05:s.endEventsUnlocked, ev_06:s.rematchesPlayed, ev_07:s.rematchesPlayed,
          ev_08:s.revengeWins, ev_09:s.revengeWins, ev_10:s.swapRematches, ev_11:s.yieldRematches,
          ev_12:s.reviewsOpened, ev_13:s.reviewsOpened, ev_14:s.customWaifusCreated, ev_15:s.txtImported, ev_16:s.bordersCustomized,
          dis_01:s.totalGames, dis_02:s.totalGames, dis_03:s.totalGames, dis_04:s.wins, dis_05:s.wins,
          dis_06:s.bestWinStreak, dis_07:s.bestWinStreak, dis_08:s.totalMovesPlayed, dis_09:s.totalMovesPlayed,
          dis_10:s.noUndoWins, dis_11:s.noHintWins, dis_12:s.noAnalysisWins, dis_13:s.skinsChanged,
          dis_14:s.piecePresetsUsed, dis_15:s.wallpapersUploaded, dis_16:s.backupsExported
        };
        return m[id] || 0;
      }
      function saAchPass(a, s) {
        if (a.id === 'tac_14') return s.fastestWinMoves > 0 && s.fastestWinMoves <= 25;
        if (a.id === 'tac_15') return s.fastestWinMoves > 0 && s.fastestWinMoves <= 15;
        if (a.id === 'elo_10') return s.maxEloDrawn >= 2200;
        return saAchVal(a.id, s) >= (a.t || 1);
      }
      function recordAch(fn) {
        fn(achState.stats);
        const newly = [];
        SA_ACHIEVEMENTS.forEach(a => {
          if (!achState.unlocked[a.id] && saAchPass(a, achState.stats)) {
            achState.unlocked[a.id] = Date.now();
            newly.push(a);
          }
        });
        idb.putLib('achievements', achState).catch(() => {});
        try { localStorage.setItem('wc_sa_achievements', JSON.stringify(achState)); } catch {}
        if (newly.length) {
          showToast('Thành tựu: ' + newly[0].n + (newly.length > 1 ? (' (+' + (newly.length - 1) + ')') : ''), newly[0].d);
        }
        if (viewMode === 'lobby') renderLobbySummaryAndAch();
      }
      function getTotalWdl() {
        let w = 0, d = 0, l = 0;
        Object.values(stats || {}).forEach(s => { w += (s.wins||0); d += (s.draws||0); l += (s.losses||0); });
        return { w, d, l };
      }
      function getPlayerClassDef(id) {
        return SA_PLAYER_CLASSES.find(c => c.id === (id || playerProfile.playerClass)) || SA_PLAYER_CLASSES[0];
      }
      function getCurrentLevel(w) {
        const p = getProg(w.id);
        const lvls = (w.relationshipLevels && w.relationshipLevels.length >= 5) ? w.relationshipLevels : DEFAULT_LEVELS;
        let cur = 1;
        lvls.forEach(lv => { if ((p.affection || 0) >= lv.threshold) cur = lv.level; });
        return cur;
      }
      function getEffectiveWaifuVisuals(w) {
        const skins = Array.isArray(w.skins) && w.skins.length ? w.skins : [{ id:'default', name:'Mặc định', isDefault:true, artworkImage:w.artworkImage||'', artworkPosX:w.artworkPosX!=null?w.artworkPosX:50, artworkPosY:w.artworkPosY!=null?w.artworkPosY:20, artworkScale:w.artworkScale!=null?w.artworkScale:1, avatarImage:w.avatar||'', accentColor:w.accentColor||'#c8a96e' }];
        const active = (w.activeSkinId && skins.find(s => s.id === w.activeSkinId)) || skins[0];
        const isCustom = active && !active.isDefault && active.id !== 'default';
        return {
          skins, active,
          avatarRef: (isCustom && active.avatarImage) ? active.avatarImage : (w.avatar || ''),
          artworkRef: (isCustom && active.artworkImage) ? active.artworkImage : (active.artworkImage || w.artworkImage || ''),
          posX: active.artworkPosX != null ? active.artworkPosX : (w.artworkPosX != null ? w.artworkPosX : 50),
          posY: active.artworkPosY != null ? active.artworkPosY : (w.artworkPosY != null ? w.artworkPosY : 20),
          scale: active.artworkScale != null ? active.artworkScale : (w.artworkScale != null ? w.artworkScale : 1),
          cgWin: (active.cgImages && active.cgImages.WIN) || (w.cgImages && w.cgImages.WIN),
          cgLose: (active.cgImages && active.cgImages.LOSE) || (w.cgImages && w.cgImages.LOSE),
          cgDraw: (active.cgImages && active.cgImages.DRAW) || (w.cgImages && w.cgImages.DRAW)
        };
      }
      function syncViewMode() {
        const isL = viewMode === 'lobby';
        const isC = viewMode === 'character';
        const isG = viewMode === 'game';
        document.getElementById('lobby-screen').classList.toggle('hidden', !isL);
        document.getElementById('character-detail-view').classList.toggle('hidden', !isC);
        document.getElementById('game-header').classList.toggle('hidden', !isG);
        document.getElementById('game-main').classList.toggle('hidden', !isG);
        if (isL) renderLobby();
        if (isC) renderCharacterDetail();
      }
      function renderLobbySummaryAndAch() {
        const wdl = getTotalWdl();
        const unCount = Object.keys(achState.unlocked || {}).length;
        const cls = getPlayerClassDef();
        document.getElementById('lobby-summary').textContent = cls.badgeLabel + ' · ' + wdl.w + 'T / ' + wdl.d + 'H / ' + wdl.l + 'B · ' + unCount + '/100 thành tựu';
        document.getElementById('lobby-ach-count').textContent = unCount + '/100';
        document.getElementById('lp-wdl').textContent = wdl.w + ' / ' + wdl.d + ' / ' + wdl.l;
        document.getElementById('lp-ach').textContent = unCount + ' / 100';
        const pct = Math.round((unCount / SA_ACHIEVEMENTS.length) * 100);
        document.getElementById('ach-progress-label').textContent = unCount + ' / ' + SA_ACHIEVEMENTS.length + ' (' + pct + '%)';
        document.getElementById('ach-progress-bar').style.width = pct + '%';
        if (lobbyTab === 'achievements') renderLobbyAchievements();
      }
      function renderLobby() {
        renderLobbySummaryAndAch();
        // Quick bg presets
        const bgBox = document.getElementById('lobby-bg-presets'); bgBox.textContent = '';
        PAGE_BG_PRESETS.slice(0, 5).forEach(pr => {
          const b = document.createElement('button'); b.type = 'button';
          b.title = pr.name;
          b.className = 'w-6 h-6 rounded-[4px] border cursor-pointer ' + ((pageBg.presetId === pr.id && !pageBg.image) ? 'border-[#c8a96e]' : 'border-[#ebe4d6]/20');
          b.style.backgroundColor = pr.color;
          if (pr.gradient) b.style.backgroundImage = pr.gradient;
          b.onclick = () => {
            pageBg = Object.assign({}, pageBg, { presetId:pr.id, color:pr.color, gradient:pr.gradient || '', overlayTone:pr.overlayTone || 'dark', overlayOpacity:pr.overlayOpacity != null ? pr.overlayOpacity : 0.25, image:'', autoByWaifu:false, lockedManual:true });
            saveStore('wc_sa_page_bg', pageBg); renderAll(); renderLobby();
          };
          bgBox.appendChild(b);
        });
        // Tabs
        document.querySelectorAll('[data-lobby-tab]').forEach(btn => {
          btn.classList.toggle('is-active', btn.dataset.lobbyTab === lobbyTab);
        });
        ['play','profile','characters','achievements'].forEach(t => {
          document.getElementById('lobby-pane-' + t).classList.toggle('hidden', t !== lobbyTab);
        });
        if (lobbyTab === 'play') renderLobbyPlay();
        else if (lobbyTab === 'profile') renderLobbyProfile();
        else if (lobbyTab === 'characters') renderLobbyCharacters();
        else if (lobbyTab === 'achievements') renderLobbyAchievements();
      }
      function renderLobbyPlay() {
        const box = document.getElementById('lobby-opponents'); box.textContent = '';
        waifus.forEach(w => {
          const isSel = w.id === activeId;
          const st = getStat(w.id);
          const btn = document.createElement('button'); btn.type = 'button';
          btn.className = 'text-left flex items-center gap-2.5 p-2 rounded-[6px] border cursor-pointer ' + (isSel ? 'bg-[#1d2128] border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/12 hover:border-[#ebe4d6]/30');
          const img = document.createElement('img'); img.src = resolveUrl(w.avatar) || ''; img.alt = ''; img.className = 'w-10 h-10 rounded-[4px] object-cover bg-[#171a20] shrink-0';
          const info = document.createElement('div'); info.className = 'min-w-0 flex-1';
          const nm = document.createElement('div'); nm.className = 'text-xs font-semibold text-[#ede8de] truncate'; nm.textContent = w.name;
          const meta = document.createElement('div'); meta.className = 'font-mono text-[10px] text-[#9a958b] truncate'; meta.textContent = 'ELO ' + w.elo + ' · ' + st.wins + 'T/' + st.draws + 'H/' + st.losses + 'B';
          info.appendChild(nm); info.appendChild(meta); btn.appendChild(img); btn.appendChild(info);
          btn.onclick = () => { activeId = w.id; localStorage.setItem('wc_sa_active', activeId); renderLobbyPlay(); };
          box.appendChild(btn);
        });
        const cur = getActive();
        const selCard = document.getElementById('lobby-selected-card'); selCard.textContent = '';
        const simg = document.createElement('img'); simg.src = resolveUrl(cur.avatar) || ''; simg.alt = ''; simg.className = 'w-12 h-12 rounded-[6px] object-cover border border-[#c8a96e]/50 shrink-0';
        const sinfo = document.createElement('div'); sinfo.className = 'min-w-0';
        const snm = document.createElement('div'); snm.className = 'font-display text-sm font-semibold text-[#ede8de] truncate'; snm.textContent = cur.name;
        const srole = document.createElement('div'); srole.className = 'text-[11px] text-[#c8a96e] font-mono'; srole.textContent = 'ELO ' + cur.elo + ' · ' + (cur.role || 'Đối thủ');
        sinfo.appendChild(snm); sinfo.appendChild(srole); selCard.appendChild(simg); selCard.appendChild(sinfo);
        document.querySelectorAll('.lobby-side-btn').forEach(b => {
          const on = b.dataset.lobbySide === sidePref;
          b.className = 'lobby-side-btn py-1.5 rounded-[6px] border text-xs cursor-pointer ' + (on ? 'bg-[#c8a96e] text-[#111317] border-[#c8a96e] font-semibold' : 'bg-[#111317] text-[#ede8de] border-[#ebe4d6]/14');
        });
        document.querySelectorAll('.lobby-diff-btn').forEach(b => {
          const on = b.dataset.lobbyDiff === difficulty;
          b.className = 'lobby-diff-btn py-1.5 px-2 rounded-[6px] border text-[11px] cursor-pointer ' + (on ? 'bg-[#c8a96e] text-[#111317] border-[#c8a96e] font-semibold' : 'bg-[#111317] text-[#ede8de] border-[#ebe4d6]/14');
        });
      }
      function renderLobbyProfile() {
        const avUrl = resolveUrl(playerProfile.avatar);
        const img = document.getElementById('lp-avatar-img'), fb = document.getElementById('lp-avatar-fallback');
        if (avUrl) { img.src = avUrl; img.classList.remove('hidden'); fb.classList.add('hidden'); }
        else { img.classList.add('hidden'); fb.classList.remove('hidden'); fb.textContent = (playerProfile.name || 'K').trim().charAt(0).toUpperCase(); }
        const bp = SA_PROFILE_BORDERS.find(x => x.id === playerProfile.borderPresetId) || SA_PROFILE_BORDERS[0];
        const wrap = document.getElementById('lp-avatar-wrap');
        wrap.style.border = bp.width + 'px ' + bp.style + ' ' + bp.color;
        document.getElementById('lp-card-name').textContent = playerProfile.name + (playerProfile.age ? (' (' + playerProfile.age + ')') : '');
        document.getElementById('lp-card-title').textContent = playerProfile.title || 'Kỳ thủ';
        document.getElementById('lp-card-bio').textContent = playerProfile.bio || '';
        document.getElementById('lp-name').value = playerProfile.name || '';
        document.getElementById('lp-age').value = playerProfile.age || '';
        document.getElementById('lp-title').value = playerProfile.title || '';
        document.getElementById('lp-bio').value = playerProfile.bio || '';
        const clsBox = document.getElementById('lp-classes');
        if (clsBox) {
          clsBox.textContent = '';
          const curCls = (playerProfile.playerClass || 'tactician');
          SA_PLAYER_CLASSES.forEach(c => {
            const btn = document.createElement('button'); btn.type = 'button';
            btn.className = 'text-left p-2 rounded-[6px] border cursor-pointer ' + (curCls === c.id ? 'bg-[#1d2128] border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/12 hover:border-[#ebe4d6]/30');
            const nm = document.createElement('div'); nm.className = 'text-[11px] font-semibold text-[#ede8de]'; nm.textContent = c.name;
            const ds = document.createElement('div'); ds.className = 'text-[9.5px] text-[#9a958b] mt-0.5 leading-snug'; ds.textContent = c.passiveLine;
            btn.appendChild(nm); btn.appendChild(ds);
            btn.onclick = () => {
              playerProfile.playerClass = c.id;
              idb.putLib('playerProfile', playerProfile).catch(()=>{});
              try { localStorage.setItem('wc_sa_profile', JSON.stringify(playerProfile)); } catch {}
              renderLobbySummaryAndAch();
              renderLobbyProfile();
              showToast('Chức nghiệp: ' + c.name, c.shortDesc);
            };
            clsBox.appendChild(btn);
          });
        }
        const bBox = document.getElementById('lp-borders'); bBox.textContent = '';
        SA_PROFILE_BORDERS.forEach(pr => {
          const btn = document.createElement('button'); btn.type = 'button';
          btn.textContent = pr.label;
          btn.className = 'py-1.5 px-1 rounded-[4px] border text-[10px] cursor-pointer ' + (playerProfile.borderPresetId === pr.id ? 'bg-[#1d2128] border-[#c8a96e] text-[#ede8de]' : 'bg-[#111317] border-[#ebe4d6]/12 text-[#9a958b]');
          btn.onclick = () => { playerProfile.borderPresetId = pr.id; idb.putLib('playerProfile', playerProfile).catch(()=>{}); renderLobbyProfile(); };
          bBox.appendChild(btn);
        });
      }
      function renderLobbyCharacters() {
        const box = document.getElementById('lc-list'); box.textContent = '';
        waifus.forEach(w => {
          const st = getStat(w.id), p = getProg(w.id);
          const vis = getEffectiveWaifuVisuals(w);
          const card = document.createElement('div'); card.className = 'p-3 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 flex flex-col gap-2';
          const top = document.createElement('div'); top.className = 'flex items-center gap-2.5 cursor-pointer';
          top.onclick = () => { detailWaifuId = w.id; detailTab = 'overview'; viewMode = 'character'; syncViewMode(); };
          const img = document.createElement('img'); img.src = resolveUrl(vis.avatarRef) || ''; img.alt = ''; img.className = 'w-11 h-11 rounded-[4px] object-cover border border-[#ebe4d6]/16 shrink-0';
          const info = document.createElement('div'); info.className = 'min-w-0 flex-1';
          const nm = document.createElement('div'); nm.className = 'text-xs font-semibold text-[#ede8de] truncate'; nm.textContent = w.name;
          const meta = document.createElement('div'); meta.className = 'font-mono text-[10px] text-[#9a958b] truncate'; meta.textContent = 'ELO ' + w.elo + ' · ' + st.wins + 'T/' + st.draws + 'H/' + st.losses + 'B · ♥ ' + (p.affection||0);
          info.appendChild(nm); info.appendChild(meta); top.appendChild(img); top.appendChild(info); card.appendChild(top);
          const acts = document.createElement('div'); acts.className = 'flex flex-wrap gap-1.5';
          const mkBtn = (txt, cls, fn) => { const b = document.createElement('button'); b.type='button'; b.textContent=txt; b.className='py-1 px-2 rounded-[4px] text-[10px] border cursor-pointer ' + cls; b.onclick=fn; return b; };
          acts.appendChild(mkBtn('Chơi ngay', 'bg-[#c8a96e] text-[#111317] border-[#c8a96e] font-semibold', () => {
            activeId = w.id; localStorage.setItem('wc_sa_active', activeId); viewMode = 'game'; syncViewMode(); startNewGame(sidePref);
          }));
          acts.appendChild(mkBtn('Chi tiết / Sửa', 'bg-[#1d2128] text-[#ede8de] border-[#ebe4d6]/16', () => {
            detailWaifuId = w.id; detailTab = 'overview'; viewMode = 'character'; syncViewMode();
          }));
          acts.appendChild(mkBtn('Viền', 'bg-[#171a20] text-[#ede8de] border-[#ebe4d6]/14', () => { activeId = w.id; openBorder(); }));
          acts.appendChild(mkBtn(lcResetConfirmId === w.id ? 'Xác nhận reset?' : 'Reset tình cảm', lcResetConfirmId === w.id ? 'bg-amber-700/40 text-amber-100 border-amber-400/50' : 'bg-[#171a20] text-[#9a958b] border-[#ebe4d6]/14', () => {
            if (lcResetConfirmId !== w.id) { lcResetConfirmId = w.id; renderLobbyCharacters(); return; }
            lcResetConfirmId = null;
            const cur = getProg(w.id); cur.affection = 0; cur.unlockedLevels = [1]; cur.fracturedState = null; cur.tauntStreak = 0; cur.blunderStreak = 0;
            progress[w.id] = cur; saveStore('wc_sa_progress', progress);
            recordAch(s => { s.affectionResets++; });
            showToast('Đã reset tình cảm', w.name); renderLobbyCharacters();
          }));
          if (waifus.length > 1) {
            acts.appendChild(mkBtn(lcDeleteConfirmId === w.id ? 'Xóa thật?' : 'Xóa', lcDeleteConfirmId === w.id ? 'bg-rose-800/50 text-rose-100 border-rose-400/60' : 'bg-[#171a20] text-rose-300 border-rose-500/25', () => {
              if (lcDeleteConfirmId !== w.id) { lcDeleteConfirmId = w.id; renderLobbyCharacters(); return; }
              lcDeleteConfirmId = null;
              waifus = waifus.filter(x => x.id !== w.id);
              if (activeId === w.id) activeId = waifus[0].id;
              saveStore('wc_sa_waifus', waifus); localStorage.setItem('wc_sa_active', activeId); renderLobbyCharacters();
            }));
          }
          card.appendChild(acts); box.appendChild(card);
        });
      }
      function renderLobbyAchievements() {
        const catSel = document.getElementById('ach-cat-select');
        if (!catSel.options.length) {
          SA_ACH_CATS.forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = c.label; catSel.appendChild(o); });
        }
        catSel.value = achCatFilter;
        document.querySelectorAll('.ach-status-btn').forEach(b => {
          const on = b.dataset.achStatus === achStatusFilter;
          b.className = 'ach-status-btn py-1 px-2.5 rounded-[6px] border text-[11px] cursor-pointer ' + (on ? 'bg-[#c8a96e] text-[#111317] border-[#c8a96e] font-semibold' : 'bg-[#111317] text-[#9a958b] border-[#ebe4d6]/14');
        });
        const q = achQuery.trim().toLowerCase();
        const filtered = SA_ACHIEVEMENTS.filter(a => {
          const isUn = Boolean(achState.unlocked[a.id]);
          if (achStatusFilter === 'unlocked' && !isUn) return false;
          if (achStatusFilter === 'locked' && isUn) return false;
          if (achCatFilter !== 'all' && a.c !== achCatFilter) return false;
          if (q && !(a.n.toLowerCase().includes(q) || a.d.toLowerCase().includes(q))) return false;
          return true;
        });
        const totalPages = Math.max(1, Math.ceil(filtered.length / 20));
        if (achPage > totalPages) achPage = totalPages;
        const slice = filtered.slice((achPage - 1) * 20, achPage * 20);
        const grid = document.getElementById('ach-grid'); grid.textContent = '';
        slice.forEach(a => {
          const isUn = Boolean(achState.unlocked[a.id]);
          const rm = SA_RARITY[a.r] || SA_RARITY.common;
          const card = document.createElement('div');
          card.className = 'p-2.5 rounded-[6px] border flex flex-col gap-1 ' + (isUn ? 'bg-[#1d2128] border-[#c8a96e]/60' : 'bg-[#111317] border-[#ebe4d6]/10 opacity-80');
          const top = document.createElement('div'); top.className = 'flex items-center justify-between gap-2';
          const nm = document.createElement('div'); nm.className = 'text-xs font-semibold truncate ' + (isUn ? 'text-[#ede8de]' : 'text-[#9a958b]'); nm.textContent = (isUn ? '★ ' : '○ ') + a.n;
          const rar = document.createElement('span'); rar.className = 'font-mono text-[10px] shrink-0 ' + rm.c; rar.textContent = rm.l;
          top.appendChild(nm); top.appendChild(rar); card.appendChild(top);
          const desc = document.createElement('div'); desc.className = 'text-[11px] text-[#9a958b]'; desc.textContent = a.d; card.appendChild(desc);
          if (a.t > 0) {
            const val = Math.min(a.t, saAchVal(a.id, achState.stats));
            const barWrap = document.createElement('div'); barWrap.className = 'flex items-center gap-2 mt-0.5';
            const bar = document.createElement('div'); bar.className = 'flex-1 h-1 rounded-[2px] bg-[#171a20] overflow-hidden';
            const fill = document.createElement('div'); fill.className = 'h-full ' + (isUn ? 'bg-[#c8a96e]' : 'bg-[#9a958b]/60'); fill.style.width = Math.round((val / a.t) * 100) + '%';
            bar.appendChild(fill);
            const num = document.createElement('span'); num.className = 'font-mono text-[10px] text-[#9a958b] shrink-0'; num.textContent = val + '/' + a.t;
            barWrap.appendChild(bar); barWrap.appendChild(num); card.appendChild(barWrap);
          }
          grid.appendChild(card);
        });
        document.getElementById('ach-page-info').textContent = 'Trang ' + achPage + '/' + totalPages + ' (' + filtered.length + ' mục)';
      }

      function showToast(title, detail) {
        const el = document.getElementById('event-toast');
        document.getElementById('toast-title').textContent = title;
        document.getElementById('toast-detail').textContent = detail;
        el.classList.remove('hidden');
        setTimeout(() => el.classList.add('hidden'), 3600);
      }
      function pushLog(id, title, detail) {
        const p = getProg(id);
        p.eventLog = [...(p.eventLog || []), { title, detail, t:Date.now() }].slice(-60);
        progress[id] = p; saveStore('wc_sa_progress', progress);
      }
      function applyAvatarBorder(wrapEl, imgEl, frameEl, cfg, baseRadius) {
        wrapEl.style.border = cfg.width > 0 ? (cfg.width + 'px ' + (cfg.style || 'solid') + ' ' + cfg.color) : 'none';
        wrapEl.style.borderRadius = baseRadius || (cfg.radius + 'px');
        wrapEl.style.boxShadow = cfg.glowSize > 0 ? ('0 0 ' + cfg.glowSize + 'px ' + cfg.glowColor) : 'none';
        imgEl.style.borderRadius = baseRadius || (cfg.radius + 'px');
        const fUrl = resolveUrl(cfg.frameImage);
        if (fUrl) {
          frameEl.src = fUrl;
          frameEl.style.transform = 'translate(' + (cfg.frameOffsetX || 0) + '%, ' + (cfg.frameOffsetY || 0) + '%) scale(' + (cfg.frameScale || 1.24) + ')';
          frameEl.classList.remove('hidden');
        } else frameEl.classList.add('hidden');
      }

      function renderAll() {
        const w = getActive(), p = getProg(w.id), st = getStat(w.id), sst = getSessStat(w.id), dCfg = DIFF_CFG[difficulty] || DIFF_CFG.standard;
        const eloInfo = computeElo(w), bCfg = getBorderCfg(w);
        const levels = (w.relationshipLevels && w.relationshipLevels.length >= 5) ? w.relationshipLevels : DEFAULT_LEVELS;
        let curLv = levels[0], nextLv = levels[1] || null;
        if (p.lockedRouteLevel) {
          const found = levels.find(lv => lv.level === Number(p.lockedRouteLevel));
          if (found) { curLv = found; nextLv = null; }
        } else {
          levels.forEach((lv, i) => { if (p.affection >= lv.threshold) { curLv = lv; nextLv = levels[i+1] || null; } });
        }
        const pct = nextLv ? Math.max(0, Math.min(100, ((p.affection - curLv.threshold) / Math.max(1, nextLv.threshold - curLv.threshold)) * 100)) : 100;

        document.getElementById('hdr-sub').textContent = (playerColor === 'w' ? 'Trắng' : 'Đen') + ' · ' + dCfg.label + ' · ' + chess.history().length + ' nước';
        document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊';
        updateEngineBadge();
        document.getElementById('thinking-bar').classList.toggle('hidden', !thinking);
        document.getElementById('thinking-label').textContent = thinkingLabel || 'Đang cân nhắc...';
        document.querySelectorAll('.pace-btn').forEach(b => {
          const on = b.dataset.pace === aiPaceMode;
          b.className = 'pace-btn px-1.5 py-0.5 rounded border ' + (on ? 'border-[#c8a96e]/60 bg-[#c8a96e]/20 text-[#F2D99B]' : 'border-[#ebe4d6]/14 bg-white/5 text-slate-300');
        });

        // Page Backdrop (fixed z-index 0 layer + always-active z-index 1 tint overlay)
        let effPg = pageBg;
        if (pageBg.autoByWaifu && !pageBg.lockedManual && w.pageBgPreset) {
          const foundPg = PAGE_BG_PRESETS.find(pr => pr.id === w.pageBgPreset);
          if (foundPg) effPg = Object.assign({}, pageBg, { presetId:foundPg.id, color:foundPg.color, gradient:foundPg.gradient, overlayTone:foundPg.overlayTone, overlayOpacity:foundPg.overlayOpacity, image:'' });
        }
        const pgLayer = document.getElementById('page-bg-layer');
        pgLayer.style.zIndex = '0';
        pgLayer.style.backgroundColor = effPg.color || '#111317';
        pgLayer.style.backgroundImage = effPg.gradient || 'none';
        const pgUrl = pageBgPreviewObjUrl || resolveUrl(effPg.image);
        const pgImg = document.getElementById('page-bg-img');
        const pgOv = document.getElementById('page-bg-overlay');
        if (pgUrl) {
          if (pgImg.getAttribute('src') !== pgUrl) pgImg.src = pgUrl;
          pgImg.style.opacity = String(effPg.opacity != null ? effPg.opacity : 0.85);
          pgImg.style.filter = (effPg.blur || 0) > 0 ? ('blur(' + effPg.blur + 'px)') : 'none';
          pgImg.style.transform = (effPg.blur || 0) > 0 ? 'scale(1.06)' : 'none';
          pgImg.classList.remove('hidden');
        } else {
          pgImg.classList.add('hidden');
          pgImg.removeAttribute('src');
        }
        pgOv.style.zIndex = '1';
        pgOv.style.backgroundColor = (effPg.overlayTone === 'light' ? 'rgba(241,245,249,' : 'rgba(6,8,15,') + (effPg.overlayOpacity != null ? effPg.overlayOpacity : 0.25) + ')';

        const arenaBg = resolveUrl(skin.frameBgImage), arenaEl = document.getElementById('arena-bg-img');
        if (arenaBg) { if (arenaEl.getAttribute('src') !== arenaBg) arenaEl.src = arenaBg; arenaEl.style.opacity = String(skin.frameBgOpacity != null ? skin.frameBgOpacity : 0.28); arenaEl.classList.remove('hidden'); }
        else arenaEl.classList.add('hidden');
        const rp = document.getElementById('right-panel');
        const pBg = skin.frameBgColor || '#171a20';
        const frac = p.fracturedState || null;
        const fTheme = frac ? (FRAC_THEME[frac.type] || FRAC_THEME.sulking) : null;
        rp.style.backgroundColor = /^#[0-9a-fA-F]{6}$/.test(pBg) ? (pBg + 'eb') : pBg;
        rp.style.border = fTheme ? ('2px solid ' + fTheme.border) : ((skin.frameBorderWidth || 1) > 0 ? ((skin.frameBorderWidth || 1) + 'px solid ' + (skin.frameBorderColor || 'rgba(255,255,255,0.10)')) : 'none');

        const avUrl = resolveUrl(w.avatar) || '';
        document.getElementById('d-avatar').src = avUrl; document.getElementById('m-avatar').src = avUrl;
        applyAvatarBorder(document.getElementById('d-avatar-wrap'), document.getElementById('d-avatar'), document.getElementById('d-avatar-frame'), bCfg, bCfg.radius + 'px');
        applyAvatarBorder(document.getElementById('m-avatar-wrap'), document.getElementById('m-avatar'), document.getElementById('m-avatar-frame'), bCfg, '9999px');

        const eloTxt = eloInfo.delta === 0 ? ('ELO ' + eloInfo.base) : ('ELO ' + eloInfo.base + ' → ' + eloInfo.eff + ' (' + (eloInfo.delta > 0 ? '+' : '') + eloInfo.delta + ')');
        document.getElementById('d-name').textContent = w.name; document.getElementById('m-name').textContent = w.name;
        document.getElementById('d-elo').textContent = eloTxt;
        document.getElementById('m-elo').textContent = eloInfo.delta === 0 ? ('ELO ' + eloInfo.base) : (eloInfo.base + '→' + eloInfo.eff);
        document.getElementById('d-role').textContent = w.role;
        document.getElementById('d-stats').textContent = 'Phiên ' + sst.wins + '/' + sst.draws + '/' + sst.losses + ' · Tổng ' + st.wins + '/' + st.draws + '/' + st.losses;
        document.getElementById('m-stats').textContent = (p.lockedRouteLevel ? '🔒 ' : '') + curLv.name + ' · ' + sst.wins + '/' + sst.draws + '/' + sst.losses;

        const moodText = mood.label + (mood.turns > 0 ? ' (' + mood.turns + ' lượt)' : '');
        document.getElementById('d-mood').textContent = moodText;
        document.getElementById('m-mood').textContent = currentDialogue.label.startsWith(mood.label) ? moodText : (currentDialogue.label + ' · ' + moodText);
        document.getElementById('chat-mood-badge').textContent = moodText + (activeEvent ? ' · ' + activeEvent.title + ' (' + activeEvent.turns + ')' : '');
        document.getElementById('chat-elo-badge').textContent = eloTxt;

        document.getElementById('d-rel-name').textContent = (p.lockedRouteLevel ? '🔒 ' : '') + 'Mốc ' + curLv.level + ': ' + curLv.name;
        document.getElementById('d-rel-pts').textContent = p.lockedRouteLevel ? ('Khóa Mốc ' + p.lockedRouteLevel) : (nextLv ? (p.affection + '/' + nextLv.threshold) : (p.affection + ' (Max)'));
        const relBar = document.getElementById('d-rel-bar');
        relBar.style.width = pct + '%';
        relBar.className = 'h-full bg-gradient-to-r transition-all ' + (fTheme ? fTheme.bar : 'from-[#c8a96e] to-pink-400');

        const dFracEl = document.getElementById('d-frac-banner'), mFracEl = document.getElementById('m-frac-banner');
        if (frac && fTheme) {
          dFracEl.className = 'rounded-[6px] border px-2.5 py-1.5 text-[10.5px] leading-snug ' + fTheme.cls;
          dFracEl.textContent = '🔒 Rạn nứt: ' + frac.label + ' (khóa +thân mật · Dỗ ' + (frac.healProgress || 0) + '/2) — ' + frac.reliefGoal;
          mFracEl.className = 'rounded-[6px] border px-2 py-1 text-[10px] font-medium ' + fTheme.cls;
          mFracEl.textContent = '🔒 ' + frac.label + ' (khóa +thân mật · Dỗ ' + (frac.healProgress || 0) + '/2)';
        } else {
          dFracEl.className = 'hidden'; mFracEl.className = 'hidden';
        }

        document.getElementById('d-dlg-label').textContent = currentDialogue.label;
        document.getElementById('d-dialogue').textContent = currentDialogue.text ? ('“' + currentDialogue.text + '”') : '';
        document.getElementById('m-dialogue').textContent = currentDialogue.text ? ('“' + currentDialogue.text + '”') : '';
        document.getElementById('d-turn-state').textContent = thinking ? thinkingLabel : slidingMove ? 'Đang đi quân...' : gameOver ? 'Kết thúc' : 'Lượt bạn';

        const topColor = flipped ? 'w' : 'b', botColor = flipped ? 'b' : 'w';
        const pBadge = (playerProfile.name || 'Bạn') + ' · ' + getPlayerClassDef().badgeLabel;
        document.getElementById('top-player-name').textContent = topColor === playerColor ? pBadge : w.name;
        document.getElementById('top-player-color').textContent = topColor === 'w' ? 'Trắng' : 'Đen';
        document.getElementById('bot-player-name').textContent = botColor === playerColor ? pBadge : w.name;
        document.getElementById('bot-player-color').textContent = botColor === 'w' ? 'Trắng' : 'Đen';

        const ev = evalBoard(chess);
        const evTxt = Math.abs(ev) > 90000 ? (ev > 0 ? '+M' : '-M') : ((ev >= 0 ? '+' : '') + (ev/100).toFixed(1));
        const evPct = Math.max(4, Math.min(96, 50 + Math.tanh(ev / 420) * 46));
        document.getElementById('d-eval-fill').style.height = (flipped ? 100 - evPct : evPct) + '%';
        document.getElementById('d-eval-label').textContent = evTxt;
        document.getElementById('m-eval-fill').style.width = evPct + '%';
        document.getElementById('m-eval-label').textContent = evTxt;
        document.getElementById('an-eval').textContent = analysisEnabled ? evTxt : '';

        // Board skin
        const bw = document.getElementById('board-wrap');
        bw.style.borderRadius = (skin.boardRadius != null ? skin.boardRadius : 12) + 'px';
        bw.style.border = (skin.boardBorderWidth != null ? skin.boardBorderWidth : 1) > 0 ? ((skin.boardBorderWidth != null ? skin.boardBorderWidth : 1) + 'px solid ' + (skin.boardBorderColor || 'rgba(255,255,255,0.15)')) : 'none';
        const bgUrl = resolveUrl(skin.boardImage), bgEl = document.getElementById('board-bg-img');
        if (bgUrl) { bgEl.src = bgUrl; bgEl.classList.remove('hidden'); } else bgEl.classList.add('hidden');
        const bbUrl = resolveUrl(skin.boardBorderImage), bbEl = document.getElementById('board-border-img');
        if (bbUrl) { bbEl.src = bbUrl; bbEl.classList.remove('hidden'); } else bbEl.classList.add('hidden');

        // 64 squares with Turn 7 textures, opacity, gap, radius, coords & WAAPI slide animation
        const grid = document.getElementById('board-grid'); grid.textContent = '';
        const files = ['a','b','c','d','e','f','g','h'], ranks = ['8','7','6','5','4','3','2','1'];
        const rows = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
        const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
        const board = chess.board();
        const sqGap = Math.max(0, Math.min(4, Number(skin.squareGap || 0)));
        const sqRad = Math.max(0, Math.min(10, Number(skin.squareRadius || 0)));
        const sqOp = skin.squareOpacity != null ? Math.max(0, Math.min(1, Number(skin.squareOpacity))) : 1;
        const sqTex = skin.squareTexture || 'flat';
        const cMode = skin.coordMode || 'inside';
        const customCoord = skin.coordColor || '';
        const lightSqImg = resolveUrl(skin.lightSquareImage);
        const darkSqImg = resolveUrl(skin.darkSquareImage);
        const sqTint = skin.squareImageTint != null ? Math.max(0, Math.min(1, Number(skin.squareImageTint))) : 0.25;
        const inChk = chess.in_check();
        const turnCol = chess.turn();
        const ranksOut = document.getElementById('board-ranks-out');
        const filesOut = document.getElementById('board-files-out');
        grid.style.gap = sqGap > 0 ? (sqGap + 'px') : '0px';
        grid.style.padding = sqGap > 0 ? (sqGap + 'px') : '0px';
        if (cMode === 'outside') {
          const outCol = customCoord || '#cbd5e1';
          ranksOut.textContent = ''; filesOut.textContent = '';
          ranksOut.classList.remove('hidden'); filesOut.classList.remove('hidden');
          ranksOut.style.color = outCol; filesOut.style.color = outCol;
          rows.forEach(r => { const s = document.createElement('span'); s.textContent = ranks[r]; ranksOut.appendChild(s); });
          cols.forEach(c => { const s = document.createElement('span'); s.textContent = files[c]; filesOut.appendChild(s); });
        } else { ranksOut.classList.add('hidden'); filesOut.classList.add('hidden'); }

        const toDispRC = (sqName) => {
          const f = files.indexOf(sqName[0]), r = ranks.indexOf(sqName[1]);
          return { dr: flipped ? 7 - r : r, dc: flipped ? 7 - f : f };
        };
        let slideAnimEl = null, slideDX = 0, slideDY = 0, slideDur = 320;
        const shouldSlideNow = slidingMove && slidingMove.key !== lastSlideKey;

        for (let ri = 0; ri < 8; ri++) for (let ci = 0; ci < 8; ci++) {
          const r = rows[ri], c = cols[ci];
          const sq = files[c] + ranks[r], piece = board[r][c];
          const isLight = (r + c) % 2 === 0;
          const isLastSq = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const isChkKing = inChk && piece && piece.type === 'k' && piece.color === turnCol;
          const isSlideDest = shouldSlideNow && slidingMove.to === sq;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'relative flex items-center justify-center w-full h-full focus:outline-none overflow-visible';
          btn.style.borderRadius = sqRad > 0 ? (sqRad + 'px') : '0px';
          btn.style.zIndex = isSlideDest ? '35' : '1';
          const baseCol = isLastSq
            ? (isLight ? (skin.lastMoveLightColor || '#c8a96e') : (skin.lastMoveDarkColor || '#b89448'))
            : (isLight ? skin.lightSquare : skin.darkSquare);
          btn.style.backgroundColor = sqOp < 1 ? hexRgba(baseCol, sqOp) : baseCol;
          if (sqOp < 0.88) btn.style.backdropFilter = 'blur(8px)';
          const texBg = sqTexImg(sqTex, isLight);
          if (texBg) { btn.style.backgroundImage = texBg; if (sqTex === 'dots') btn.style.backgroundSize = '8px 8px'; }
          const sqImgUrl = isLight ? lightSqImg : darkSqImg;
          if (sqImgUrl) {
            const simg = document.createElement('img'); simg.src = sqImgUrl; simg.alt = '';
            simg.className = 'absolute inset-0 w-full h-full object-cover pointer-events-none';
            simg.style.borderRadius = sqRad > 0 ? (sqRad + 'px') : '0px';
            btn.appendChild(simg);
            if (sqTint > 0) {
              const tint = document.createElement('div');
              tint.className = 'absolute inset-0 pointer-events-none';
              tint.style.backgroundColor = hexRgba(baseCol, sqTint);
              tint.style.borderRadius = sqRad > 0 ? (sqRad + 'px') : '0px';
              btn.appendChild(tint);
            }
          }
          if (isChkKing) btn.style.boxShadow = 'inset 0 0 0 3px ' + (skin.checkSquareColor || '#e11d48') + ', inset 0 0 18px ' + hexRgba(skin.checkSquareColor || '#e11d48', 0.45);
          else if (selected === sq) btn.style.boxShadow = 'inset 0 0 0 3px ' + (skin.selectedSquareColor || '#c8a96e');

          if (cMode === 'inside') {
            const oppCol = isLight ? skin.darkSquare : skin.lightSquare;
            const cColor = customCoord || autoContrast(baseCol, oppCol, '#f1f5f9');
            if (ci === 0) {
              const rl = document.createElement('span'); rl.textContent = ranks[r];
              rl.className = 'absolute top-0.5 left-1 text-[9px] font-mono leading-none pointer-events-none z-10';
              rl.style.color = cColor; rl.style.opacity = '0.82'; btn.appendChild(rl);
            }
            if (ri === 7) {
              const fl = document.createElement('span'); fl.textContent = files[c];
              fl.className = 'absolute bottom-0.5 right-1 text-[9px] font-mono leading-none pointer-events-none z-10';
              fl.style.color = cColor; fl.style.opacity = '0.82'; btn.appendChild(fl);
            }
          }

          if (piece) {
            const code = piece.color + piece.type.toUpperCase();
            const customUrl = resolveUrl(skin.customPieces && skin.customPieces[code]);
            const pw = document.createElement('div');
            pw.className = 'relative z-20 w-full h-full flex items-center justify-center p-[6%] pointer-events-none';
            if (customUrl) {
              const img = document.createElement('img'); img.src = customUrl; img.alt = code;
              img.className = 'w-[90%] h-[90%] object-contain pointer-events-none';
              pw.appendChild(img);
            } else {
              pw.innerHTML = buildPieceSvgMarkup(piece.type, piece.color === 'w', skin.piecePreset || 'classic', isLight);
            }
            if (isSlideDest) {
              const fPos = toDispRC(slidingMove.from), tPos = toDispRC(slidingMove.to);
              slideAnimEl = pw; slideDX = (fPos.dc - tPos.dc) * 100; slideDY = (fPos.dr - tPos.dr) * 100; slideDur = slidingMove.durationMs || 320;
            }
            btn.appendChild(pw);
          }
          if (legal.includes(sq)) {
            const hc = skin.legalHintColor || '#c8a96e';
            const dot = document.createElement('span');
            if (piece) {
              dot.className = 'absolute inset-1 rounded-full border-4 pointer-events-none z-20';
              dot.style.borderColor = hexRgba(hc, 0.85);
            } else {
              dot.className = 'w-3 h-3 rounded-full pointer-events-none z-20';
              dot.style.backgroundColor = hexRgba(hc, 0.72);
            }
            btn.appendChild(dot);
          }
          btn.onclick = () => onSquareClick(sq);
          grid.appendChild(btn);
        }
        if (slideAnimEl && typeof slideAnimEl.animate === 'function') {
          lastSlideKey = slidingMove.key;
          try {
            slideAnimEl.animate(
              [{ transform:'translate3d(' + slideDX + '%, ' + slideDY + '%, 0)' }, { transform:'translate3d(0,0,0)' }],
              { duration: slideDur, easing:'cubic-bezier(0.22, 1, 0.36, 1)', fill:'none' }
            );
          } catch {}
        }

        // Hint arrow
        const hSvg = document.getElementById('hint-svg');
        if (hintEnabled && bestHint && !thinking && !gameOver) {
          const toXY = (s) => { const f = files.indexOf(s[0]), r = 8 - Number(s[1]); return { x:(flipped ? 7-f : f) + 0.5, y:(flipped ? 7-r : r) + 0.5 }; };
          const a = toXY(bestHint.from), b = toXY(bestHint.to);
          const line = document.getElementById('hint-line');
          line.setAttribute('x1', a.x); line.setAttribute('y1', a.y); line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
          hSvg.classList.remove('hidden');
        } else hSvg.classList.add('hidden');

        // Analysis Controls & Independent Toggles
        document.getElementById('toggle-analysis').textContent = 'Phân tích: ' + (analysisEnabled ? 'Bật' : 'Tắt');
        document.getElementById('toggle-analysis').className = 'px-2 py-0.5 rounded ' + (analysisEnabled ? 'bg-[#c8a96e] text-[#111317]' : 'bg-white/10 text-slate-300');
        document.getElementById('toggle-hint').textContent = 'Gợi ý: ' + (hintEnabled ? 'Bật' : 'Tắt');
        document.getElementById('toggle-hint').className = 'px-2 py-0.5 rounded ' + (hintEnabled ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300');
        document.querySelectorAll('.an-depth-btn').forEach(b => {
          const on = Number(b.dataset.anDepth) === analysisDepth;
          b.className = 'an-depth-btn px-1.5 py-0.5 rounded border ' + (on ? 'border-[#c8a96e] bg-[#c8a96e]/30 text-white' : 'border-[#ebe4d6]/14 bg-white/5 text-slate-300');
        });
        document.getElementById('btn-open-review').classList.toggle('hidden', moveReviewEntries.length === 0);
        document.getElementById('an-grade-row').classList.toggle('hidden', !analysisEnabled);
        document.getElementById('an-hint-row').classList.toggle('hidden', !hintEnabled);
        document.getElementById('an-readout').classList.toggle('hidden', !analysisEnabled && !hintEnabled);
        if (lastAnalysis) document.getElementById('an-grade-row').textContent = lastAnalysis.icon + ' ' + lastAnalysis.label + ' · ' + lastAnalysis.san + ' (' + (lastAnalysis.delta >= 0 ? '+' : '') + (lastAnalysis.delta/100).toFixed(2) + ')';
        document.getElementById('an-hint-row').textContent = bestHint ? ('Gợi ý tốt nhất: ' + bestHint.san + ' (' + bestHint.from + '→' + bestHint.to + ')') : 'Gợi ý tốt nhất: —';

        // Summary counts strip
        const strip = document.getElementById('an-summary-strip'); strip.textContent = '';
        if (analysisEnabled && moveReviewEntries.length) {
          const counts = {};
          moveReviewEntries.forEach(e => { counts[e.grade] = (counts[e.grade] || 0) + 1; });
          GRADE_ORDER.forEach(g => {
            if (!counts[g]) return;
            const meta = GRADE_META[g];
            const sp = document.createElement('span');
            sp.className = 'px-1.5 py-0.5 rounded border ' + meta.cls;
            sp.textContent = meta.icon + ' ' + counts[g];
            strip.appendChild(sp);
          });
          strip.classList.remove('hidden');
        } else strip.classList.add('hidden');

        // PGN table with Chess.com badges
        const hist = chess.history(); const tbody = document.getElementById('pgn-body'); tbody.textContent = '';
        const byPly = {};
        moveReviewEntries.forEach(e => { byPly[e.ply] = e; });
        const makeMoveCell = (san, ply) => {
          const td = document.createElement('td'); td.className = 'py-1.5 px-2';
          if (!san) return td;
          const wrap = document.createElement('span'); wrap.className = 'inline-flex items-center gap-1';
          const txt = document.createElement('span'); txt.textContent = san; wrap.appendChild(txt);
          const entry = byPly[ply];
          if (analysisEnabled && entry && GRADE_META[entry.grade]) {
            const meta = GRADE_META[entry.grade];
            const bd = document.createElement('span');
            bd.className = 'px-1 rounded border text-[9px] leading-tight ' + meta.cls;
            bd.textContent = meta.icon;
            bd.title = meta.label;
            wrap.appendChild(bd);
          }
          td.appendChild(wrap);
          return td;
        };
        for (let i = 0; i < hist.length; i += 2) {
          const tr = document.createElement('tr');
          const c1 = document.createElement('td'); c1.className = 'py-1.5 pl-3 text-[#9a958b]'; c1.textContent = (i/2+1) + '.';
          tr.appendChild(c1); tr.appendChild(makeMoveCell(hist[i], i + 1)); tr.appendChild(makeMoveCell(hist[i+1], i + 2));
          tbody.appendChild(tr);
        }

        // Chat & Event Log
        const cs = document.getElementById('chat-stream'); cs.textContent = '';
        chatLog.forEach(m => {
          const d = document.createElement('div');
          d.className = m.sender === 'event' ? 'rounded-[6px] bg-[#c8a96e]/15 border border-[#c8a96e]/30 px-2.5 py-1.5 text-[#F2D99B]' : (m.sender === 'player' ? 'ml-auto max-w-[85%] rounded-[6px] bg-[#c8a96e]/30 border border-[#c8a96e]/40 px-3 py-1.5' : 'mr-auto max-w-[85%] rounded-[6px] bg-white/10 px-3 py-1.5');
          d.textContent = m.text; cs.appendChild(d);
        });
        cs.scrollTop = cs.scrollHeight;

        const el = document.getElementById('event-log-stream'); el.textContent = '';
        [...(p.eventLog || [])].reverse().forEach(item => {
          const d = document.createElement('div'); d.className = 'rounded-[6px] bg-white/5 border border-[#ebe4d6]/14 px-3 py-2';
          const t = document.createElement('div'); t.className = 'font-semibold text-[#c8a96e]'; t.textContent = item.title;
          const desc = document.createElement('div'); desc.className = 'text-[11px] text-slate-300'; desc.textContent = item.detail;
          d.appendChild(t); d.appendChild(desc); el.appendChild(d);
        });
      }

      function renderGameReviewModal() {
        const list = moveReviewEntries;
        document.getElementById('rev-acc-w').textContent = computeAccuracy(list, 'w') + '%';
        document.getElementById('rev-acc-b').textContent = computeAccuracy(list, 'b') + '%';
        if (revIdx >= list.length) revIdx = Math.max(0, list.length - 1);
        const cur = list[revIdx];
        document.getElementById('rev-step-label').textContent = list.length ? ((revIdx + 1) + '/' + list.length) : '0/0';
        const info = document.getElementById('rev-selected-info');
        if (cur) {
          let txt = '#' + Math.ceil(cur.ply / 2) + (cur.color === 'w' ? ' Trắng ' : ' Đen ') + cur.san + ' · ' + cur.icon + ' ' + cur.label + ' (' + (cur.deltaCp >= 0 ? '+' : '') + (cur.deltaCp/100).toFixed(2) + ')';
          if (cur.bluffInfo) {
            txt += ' · ' + (cur.bluffInfo.truthful ? '🎯 Nói thật' : '🎭 Bluff thật') + ' (' + cur.bluffInfo.announcedLabel + ': “' + cur.bluffInfo.line + '”)';
          }
          info.textContent = txt;
        } else info.textContent = 'Chưa có nước đi nào.';

        // Mini board with Turn 7 square visuals & WAAPI slide replay
        const mb = document.getElementById('rev-mini-board'); mb.textContent = '';
        const rc = cur ? new Chess(cur.fenAfter) : new Chess();
        const b = rc.board();
        const files = ['a','b','c','d','e','f','g','h'], ranks = ['8','7','6','5','4','3','2','1'];
        const sqGap = Math.max(0, Math.min(3, Number(skin.squareGap || 0)));
        const sqRad = Math.max(0, Math.min(8, Number(skin.squareRadius || 0)));
        const sqOp = skin.squareOpacity != null ? Math.max(0.25, Math.min(1, Number(skin.squareOpacity))) : 1;
        mb.style.gap = sqGap > 0 ? (sqGap + 'px') : '0px';
        mb.style.padding = sqGap > 0 ? (sqGap + 'px') : '0px';
        let revAnimEl = null, revDX = 0, revDY = 0;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
          const sq = files[c] + ranks[r], p = b[r][c];
          const div = document.createElement('div');
          const isL = (r + c) % 2 === 0;
          const isDest = Boolean(cur && cur.to === sq);
          div.className = 'relative flex items-center justify-center text-lg leading-none overflow-visible';
          div.style.borderRadius = sqRad > 0 ? (sqRad + 'px') : '0px';
          div.style.zIndex = isDest ? '20' : '1';
          const bgc = (cur && (cur.from === sq || cur.to === sq))
            ? (isL ? (skin.lastMoveLightColor || '#c8a96e') : (skin.lastMoveDarkColor || '#b89448'))
            : (isL ? skin.lightSquare : skin.darkSquare);
          div.style.backgroundColor = sqOp < 1 ? hexRgba(bgc, sqOp) : bgc;
          const tex = sqTexImg(skin.squareTexture || 'flat', isL);
          if (tex) { div.style.backgroundImage = tex; if (skin.squareTexture === 'dots') div.style.backgroundSize = '6px 6px'; }
          if (p) {
            const code = p.color + p.type.toUpperCase();
            const customUrl = resolveUrl(skin.customPieces && skin.customPieces[code]);
            const pw = document.createElement('div');
            pw.className = 'w-[82%] h-[82%] flex items-center justify-center pointer-events-none';
            if (customUrl) {
              const img = document.createElement('img'); img.src = customUrl; img.alt = code; img.className = 'w-full h-full object-contain'; pw.appendChild(img);
            } else {
              pw.innerHTML = buildPieceSvgMarkup(p.type, p.color === 'w', skin.piecePreset || 'classic', isL);
            }
            div.appendChild(pw);
            if (isDest && cur && cur.from) {
              const ff = files.indexOf(cur.from[0]), fr = ranks.indexOf(cur.from[1]);
              revAnimEl = pw; revDX = (ff - c) * 100; revDY = (fr - r) * 100;
            }
          }
          mb.appendChild(div);
        }
        if (revAnimEl && typeof revAnimEl.animate === 'function') {
          try { revAnimEl.animate([{ transform:'translate3d(' + revDX + '%, ' + revDY + '%, 0)' }, { transform:'translate3d(0,0,0)' }], { duration:260, easing:'cubic-bezier(0.22,1,0.36,1)', fill:'none' }); } catch {}
        }
        const arrowSvg = document.getElementById('rev-arrow-svg');
        if (cur) {
          const toXY = (s) => ({ x:files.indexOf(s[0]) + 0.5, y:(8 - Number(s[1])) + 0.5 });
          const a = toXY(cur.from), z = toXY(cur.to);
          const ln = document.getElementById('rev-arrow-line');
          ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', z.x); ln.setAttribute('y2', z.y);
          arrowSvg.classList.remove('hidden');
        } else arrowSvg.classList.add('hidden');

        // Eval SVG graph
        const svg = document.getElementById('rev-eval-svg'); svg.textContent = '';
        const ns = 'http://www.w3.org/2000/svg';
        const mid = document.createElementNS(ns, 'line');
        mid.setAttribute('x1','0'); mid.setAttribute('y1','50'); mid.setAttribute('x2','400'); mid.setAttribute('y2','50');
        mid.setAttribute('stroke','rgba(255,255,255,0.2)'); mid.setAttribute('stroke-dasharray','4 4');
        svg.appendChild(mid);
        if (list.length) {
          const pts = list.map((e, i) => {
            const x = list.length === 1 ? 200 : (i / (list.length - 1)) * 390 + 5;
            const y = 50 - Math.tanh((e.evalWhiteCp || 0) / 420) * 44;
            return x.toFixed(1) + ',' + y.toFixed(1);
          }).join(' ');
          const poly = document.createElementNS(ns, 'polyline');
          poly.setAttribute('points', pts); poly.setAttribute('fill','none'); poly.setAttribute('stroke','#c8a96e'); poly.setAttribute('stroke-width','2.2');
          svg.appendChild(poly);
          if (cur) {
            const cx = list.length === 1 ? 200 : (revIdx / (list.length - 1)) * 390 + 5;
            const cy = 50 - Math.tanh((cur.evalWhiteCp || 0) / 420) * 44;
            const dot = document.createElementNS(ns, 'circle');
            dot.setAttribute('cx', String(cx)); dot.setAttribute('cy', String(cy)); dot.setAttribute('r','4.5'); dot.setAttribute('fill','#c8a96e');
            svg.appendChild(dot);
          }
          svg.onclick = (ev) => {
            const rect = svg.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
            revIdx = Math.round(ratio * (list.length - 1));
            renderGameReviewModal();
          };
        }

        // Filter buttons + list
        document.querySelectorAll('.rev-filter-btn').forEach(b => {
          const on = b.dataset.revFilter === revFilter;
          b.classList.toggle('bg-[#c8a96e]', on); b.classList.toggle('text-[#111317]', on);
        });
        const ml = document.getElementById('rev-move-list'); ml.textContent = '';
        list.forEach((e, i) => {
          if (revFilter === 'bluff' && !e.bluffInfo) return;
          if (revFilter !== 'all' && revFilter !== 'bluff' && e.grade !== revFilter) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] border text-left ' + (i === revIdx ? 'bg-[#c8a96e]/25 border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/14');
          const left = document.createElement('span'); left.className = 'font-mono';
          left.textContent = Math.ceil(e.ply / 2) + (e.color === 'w' ? '. ' : '... ') + e.san;
          const rightWrap = document.createElement('span'); rightWrap.className = 'flex items-center gap-1 flex-wrap justify-end';
          const meta = GRADE_META[e.grade] || GRADE_META.good;
          const right = document.createElement('span'); right.className = 'px-1.5 py-0.5 rounded border text-[10px] ' + meta.cls;
          right.textContent = meta.icon + ' ' + meta.label;
          rightWrap.appendChild(right);
          if (e.bluffInfo) {
            const bf = document.createElement('span');
            bf.className = 'px-1.5 py-0.5 rounded border text-[10px] ' + (e.bluffInfo.truthful ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200' : 'bg-stone-500/25 border-amber-400/50 text-amber-200');
            bf.textContent = e.bluffInfo.truthful ? '🎯 Nói thật' : '🎭 Bluff thật';
            rightWrap.appendChild(bf);
          }
          btn.appendChild(left); btn.appendChild(rightWrap);
          btn.onclick = () => { revIdx = i; renderGameReviewModal(); };
          ml.appendChild(btn);
        });
      }

      function finishGame(outcome, reason) {
        gameOver = true; thinking = false; cancelSf();
        lastOutcomeKey = outcome === 'win' ? 'win' : outcome === 'draw' ? 'draw' : 'loss';
        const w = getActive(), st = getStat(w.id), sst = getSessStat(w.id), p = getProg(w.id), dCfg = DIFF_CFG[difficulty] || DIFF_CFG.standard;
        if (outcome === 'win') { st.wins++; sst.wins++; } else if (outcome === 'draw') { st.draws++; sst.draws++; } else { st.losses++; sst.losses++; }
        stats[w.id] = st; saveStore('wc_sa_stats', stats);
        sessionStats[w.id] = sst; saveStore('wc_sa_session_stats', sessionStats);

        let fracHealed = false;
        if (p.fracturedState && outcome === 'win' && playerBlunderCount === 0) {
          fracHealed = true;
          pushLog(w.id, 'Hóa giải rạn nứt', 'Chiến thắng 0 blunder đã làm dịu trạng thái ' + p.fracturedState.label);
          p.fracturedState = null; p.tauntStreak = 0; p.blunderStreak = 0;
        }
        const fracBlocked = Boolean(p.fracturedState);
        const base = outcome === 'win' ? 24 : outcome === 'draw' ? 14 : 8;
        const rawDelta = Math.round(base * dCfg.mult) + bonusAff;
        const delta = (p.lockedRouteLevel || fracBlocked) ? 0 : rawDelta;
        if (!p.lockedRouteLevel && !fracBlocked) p.affection = Math.max(0, p.affection + delta);

        const lvls = (w.relationshipLevels && w.relationshipLevels.length >= 5) ? w.relationshipLevels : DEFAULT_LEVELS;
        const newMs = [];
        if (!p.lockedRouteLevel && !fracBlocked) {
          lvls.forEach(lv => { if (p.affection >= lv.threshold && !(p.unlockedLevels || [1]).includes(lv.level)) { (p.unlockedLevels = p.unlockedLevels || [1]).push(lv.level); newMs.push(lv); } });
        }
        progress[w.id] = p; saveStore('wc_sa_progress', progress);

        const bluffMoves = moveReviewEntries.filter(e => Boolean(e.bluffInfo));
        const genuineBluffs = bluffMoves.filter(e => e.bluffInfo && !e.bluffInfo.truthful).length;
        const truthfulCount = bluffMoves.length - genuineBluffs;
        if (bluffMoves.length > 0) {
          pushLog(w.id, 'Tổng kết tâm lý chiến', genuineBluffs + ' bluff thật · ' + truthfulCount + ' nói thật. Mở Game Review để xem.');
        }

        // Player Class end-game affection passive
        const activeCls = playerProfile.playerClass || 'tactician';
        let classBonusNote = '';
        if (!p.lockedRouteLevel && !fracBlocked) {
          let extra = 0;
          if (activeCls === 'tactician' && outcome === 'win' && playerBlunderCount === 0) { extra = 6; classBonusNote = 'Học giả cờ: +6 (0 blunder)'; }
          else if (activeCls === 'mindgamer' && outcome === 'win' && bluffMoves.length > 0) { extra = 5; classBonusNote = 'Kẻ thao túng: +5 (phá Bluff)'; }
          else if (activeCls === 'charmer' && (outcome === 'win' || outcome === 'draw' || gameFlags.isRematch)) { extra = Math.max(1, Math.round(delta * 0.2)); classBonusNote = 'Lãng khách: +' + extra + ' (+20%)'; }
          if (extra > 0) { delta += extra; p.affection = Math.max(0, p.affection + extra); progress[w.id] = p; saveStore('wc_sa_progress', progress); }
        }

        const wKey = outcome === 'win' ? 'LOSE' : outcome === 'loss' ? 'WIN' : 'DRAW';
        const line = pickLine(w, wKey);
        currentDialogue = { label: outcome === 'win' ? 'Bối rối' : outcome === 'draw' ? 'Bất phân' : 'Chiến thắng', text: line };
        pushLog(w.id, 'Kết thúc ván (' + (outcome === 'win' ? 'Thắng' : outcome === 'draw' ? 'Hòa' : 'Thua') + ')', (fracBlocked ? ('Tạm khóa +thân mật (' + p.fracturedState.label + ')') : p.lockedRouteLevel ? ('Đang khóa Mốc ' + p.lockedRouteLevel) : ('+' + delta + ' Thân mật')) + ' · ' + reason);

        const endVis = getEffectiveWaifuVisuals(w);
        document.getElementById('go-avatar').src = resolveUrl(endVis.avatarRef) || '';
        const cgEl = document.getElementById('go-cg');
        const skinCg = wKey === 'WIN' ? endVis.cgWin : wKey === 'LOSE' ? endVis.cgLose : endVis.cgDraw;
        const cgUrl = resolveUrl(skinCg || (w.cgImages && w.cgImages[wKey]));
        if (cgUrl) { cgEl.src = cgUrl; cgEl.classList.remove('hidden'); } else cgEl.classList.add('hidden');
        document.getElementById('go-event-title').textContent = (w.endEvents && w.endEvents[wKey] && w.endEvents[wKey].title) || w.name;
        document.getElementById('go-title').textContent = outcome === 'win' ? 'Chiến thắng!' : outcome === 'draw' ? 'Hòa cờ' : 'Bạn đã thua';
        document.getElementById('go-reason').textContent = reason;
        document.getElementById('go-dialogue').textContent = '“' + line + '”';
        document.getElementById('go-affection').textContent = fracBlocked
          ? ('🔒 Đang rạn nứt (' + p.fracturedState.label + ') — tạm khóa +thân mật')
          : p.lockedRouteLevel
            ? ('Đang khóa Route Mốc ' + p.lockedRouteLevel)
            : ('+' + delta + ' Thân mật (' + dCfg.label + ')' + (newMs.length ? ' · Mở khóa Mốc ' + newMs[newMs.length-1].level + ': ' + newMs[newMs.length-1].name : ''));

        const extraEl = document.getElementById('go-extra-note');
        const notes = [];
        if (fracHealed) notes.push('✨ Ván thắng 0 blunder đã hóa giải trạng thái rạn nứt!');
        if (bluffMoves.length > 0) notes.push('🎭 Tâm lý chiến: ' + genuineBluffs + ' bluff thật / ' + truthfulCount + ' nói thật.');
        if (classBonusNote) notes.push('Chức nghiệp · ' + classBonusNote);
        if (notes.length) { extraEl.textContent = notes.join(' · '); extraEl.classList.remove('hidden'); }
        else extraEl.classList.add('hidden');

        document.getElementById('gameover-modal').classList.remove('hidden');
        playTone(outcome === 'win' ? 660 : 280, 0.28, 'triangle', 0, 0.08);
        const effEloEnd = computeElo(w).eff;
        const fullMv = Math.max(1, Math.ceil(chess.history().length / 2));
        recordAch(s => {
          s.totalGames++;
          if (outcome === 'win') {
            s.wins++; s.winStreak++; s.bestWinStreak = Math.max(s.bestWinStreak, s.winStreak);
            if (playerColor === 'w') s.winsAsWhite++; else s.winsAsBlack++;
            s.fastestWinMoves = s.fastestWinMoves === 0 ? fullMv : Math.min(s.fastestWinMoves, fullMv);
            s.longestWinMoves = Math.max(s.longestWinMoves, fullMv);
            if (playerBlunderCount === 0) s.zeroBlunderWins++;
            if (gameFlags.minEval <= -300) s.comebackWins++;
            s.maxEloBeaten = Math.max(s.maxEloBeaten, effEloEnd);
            if (effEloEnd >= 1500) s.winsVs1500++; if (effEloEnd >= 1800) s.winsVs1800++; if (effEloEnd >= 2000) s.winsVs2000++;
            if (effEloEnd >= 2200) s.winsVs2200++; if (effEloEnd >= 2400) s.winsVs2400++; if (effEloEnd >= 2600) s.winsVs2600++;
            if (effEloEnd >= 2800) s.winsVs2800++; if (effEloEnd >= 3000) s.winsVs3000++;
            if (difficulty === 'pressure' || difficulty === 'deadly') s.winsHardDifficulty++;
            if (difficulty === 'deadly') s.winsDeadlyDifficulty++;
            if (gameFlags.moodBoosted || (mood.turns > 0 && mood.elo > 0)) s.winsVsMoodBoosted++;
            if (gameFlags.hadBluff || bluffMoves.length > 0) s.winsAfterBluff++;
            if (gameFlags.isRematch && gameFlags.prevOutcome === 'loss') s.revengeWins++;
            if (!gameFlags.usedUndo) s.noUndoWins++;
            if (!gameFlags.usedHint) s.noHintWins++;
            if (!gameFlags.usedAnalysis) s.noAnalysisWins++;
            if (!s.uniqueOpponentsBeatenIds.includes(w.id)) s.uniqueOpponentsBeatenIds.push(w.id);
          } else if (outcome === 'draw') {
            s.draws++; s.winStreak = 0; s.maxEloDrawn = Math.max(s.maxEloDrawn, effEloEnd);
          } else { s.losses++; s.winStreak = 0; }
          if (fracHealed) s.fracturedHealed++;
          if (reason && reason.includes('hết nước')) s.stalemates++;
          if (reason && reason.includes('đầu hàng')) s.resignations++;
          s.maxAffectionReached = Math.max(s.maxAffectionReached, p.affection || 0);
          (p.unlockedLevels || [1]).forEach(lv => { if (lv > s.maxLevelReached) s.maxLevelReached = lv; });
        });
        renderAll();
      }

      function checkOver() {
        if (!chess.game_over()) return false;
        if (chess.in_checkmate()) finishGame(chess.turn() === playerColor ? 'loss' : 'win', 'Chiếu hết!');
        else if (chess.in_stalemate()) finishGame('draw', 'Hòa do hết nước đi.');
        else if (chess.in_threefold_repetition()) finishGame('draw', 'Hòa lặp thế cờ 3 lần.');
        else if (chess.insufficient_material()) finishGame('draw', 'Hòa thiếu lực lượng.');
        else finishGame('draw', 'Hòa luật 50 nước.');
        return true;
      }

      function clearWaitTimer() {
        if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; }
        if (skipWaitResolve) { const r = skipWaitResolve; skipWaitResolve = null; r(); }
      }
      function skipAiWait() {
        if (!thinking) return;
        clearWaitTimer();
      }
      function triggerSlide(from, to, durationMs) {
        if (slideClearTimer) clearTimeout(slideClearTimer);
        slidingMove = { from, to, durationMs: durationMs || 320, key: Date.now() + Math.random() };
        slideClearTimer = setTimeout(() => { slidingMove = null; renderAll(); }, (durationMs || 320) + 40);
      }

      function aiTurn() {
        if (gameOver) return;
        clearWaitTimer();
        thinking = true; const myToken = ++aiReqToken;
        const w = getActive(), prog = getProg(w.id);
        const eloInfo = computeElo(w);
        const mods = {
          elo: eloInfo.delta,
          blunder: mood.turns > 0 ? mood.blunder : 0,
          attack: (mood.turns > 0 ? mood.attack : 0) + (activeEvent && activeEvent.attackBias ? activeEvent.attackBias : 0)
        };
        const fenAtStart = chess.fen();
        const beforeEvStart = evalBoard(chess);
        const aiCol = playerColor === 'w' ? 'b' : 'w';
        const evalFromAi = aiCol === 'w' ? beforeEvStart : -beforeEvStart;
        const pieceCount = chess.board().flat().filter(Boolean).length;
        const lastHist = chess.history({ verbose:true }).slice(-1)[0];
        const isMajorCap = Boolean(lastHist && lastHist.captured && (lastHist.captured === 'q' || lastHist.captured === 'r' || lastHist.captured === 'b' || lastHist.captured === 'n'));
        let bluffPrompt = null;
        if (chess.history().length >= 6 && bluffCooldown <= 0 && evalFromAi <= -150 && Math.random() < (evalFromAi <= -350 ? 0.45 : 0.32)) {
          const customB = Array.isArray(w.bluffLines) && w.bluffLines.length
            ? w.bluffLines.map((ln, idx) => {
                const parts = String(ln).split('|').map(x => x.trim());
                const zs = ['kingside','queenside','center','trap'];
                if (parts.length >= 2 && zs.includes(parts[0].toLowerCase())) return { zone: parts[0].toLowerCase(), line: parts.slice(1).join(' | ') };
                return { zone: zs[idx % 4], line: String(ln).trim() };
              })
            : DEFAULT_BLUFFS;
          bluffPrompt = customB[Math.floor(Math.random() * customB.length)];
          bluffCooldown = 3;
          currentDialogue = { label:'Đòn tâm lý', text:bluffPrompt.line };
        } else if (bluffCooldown > 0) bluffCooldown--;

        const pacing = computeThinkDelay({
          paceMode: aiPaceMode,
          mood: mood.turns > 0 ? mood.type : 'calm',
          fractured: Boolean(prog.fracturedState),
          isBook: isBookPos(chess),
          isMajorCap,
          isInCheck: chess.in_check(),
          isTense: Math.abs(evalFromAi) >= 240,
          isEndgame: pieceCount <= 12,
          isBluff: Boolean(bluffPrompt)
        });
        thinkingLabel = pacing.label;
        const tStart = Date.now();
        renderAll();

        (async () => {
          let chosen = null;
          if (sfState.source === 'stockfish' && sfState.ready) {
            const uci = await queryStockfishBestMove(fenAtStart, eloInfo.eff);
            if (myToken !== aiReqToken || gameOver) return;
            if (uci && uci.length >= 4) {
              const legalM = chess.moves({ verbose:true });
              chosen = legalM.find(m => m.from === uci.slice(0,2) && m.to === uci.slice(2,4) && (!uci[4] || m.promotion === uci[4])) || null;
            }
          }
          if (!chosen) chosen = chooseFallbackMove(chess, w.elo, mods);
          const rem = Math.max(0, pacing.totalMs - (Date.now() - tStart));
          if (rem > 20) {
            await new Promise((resolve) => {
              skipWaitResolve = resolve;
              waitTimer = setTimeout(() => { waitTimer = null; skipWaitResolve = null; resolve(); }, rem);
            });
          }
          if (myToken !== aiReqToken || gameOver) return;
          if (chosen) {
            const beforeChess = new Chess(chess.fen());
            const beforeEv = evalBoard(chess);
            const isBk = isBookPos(chess);
            const isSac = detectSacrifice(beforeChess, chosen);
            const res = chess.move(chosen);
            const afterEv = evalBoard(chess);
            const g = gradeMove(res.san, res.color, beforeEv, afterEv, { san:res.san }, { isBookMove:isBk, isSacrifice:isSac, searchDepth:2 });
            let bluffInfo = null;
            if (bluffPrompt) {
              const f = res.to[0];
              const isChk = Boolean(res.in_check || chess.in_check());
              const truthful = bluffPrompt.zone === 'kingside' ? (f==='f'||f==='g'||f==='h')
                : bluffPrompt.zone === 'queenside' ? (f==='a'||f==='b'||f==='c')
                : bluffPrompt.zone === 'center' ? (f==='d'||f==='e')
                : (isChk || isSac || Boolean(res.captured));
              bluffInfo = { announcedZone:bluffPrompt.zone, announcedLabel:BLUFF_ZONE_LABEL[bluffPrompt.zone] || bluffPrompt.zone, line:bluffPrompt.line, actualMoveSan:res.san, truthful };
              gameFlags.hadBluff = true;
              recordAch(s => { s.bluffsEncountered++; if (truthful) s.truthfulBluffsSeen++; else s.genuineBluffsSeen++; });
            }
            if (mood.turns > 0 && mood.elo > 0) gameFlags.moodBoosted = true;
            moveReviewEntries.push({ ply:chess.history().length, san:res.san, from:res.from, to:res.to, color:res.color, fenAfter:chess.fen(), evalWhiteCp:afterEv, deltaCp:g.delta, grade:g.grade, icon:g.icon, label:g.label, bluffInfo });
            lastMove = { from:res.from, to:res.to };
            triggerSlide(res.from, res.to, pacing.slideMs);
            playMoveAudio(res, Boolean(res.in_check || chess.in_check()));
            if (!bluffPrompt) {
              if (res.in_check || chess.in_check()) currentDialogue = { label:'Áp đảo', text:pickLine(w, 'CHECK') };
              else if (res.captured) currentDialogue = { label:'Sắc sảo', text:pickLine(w, 'CAPTURE') };
            }
          }
          if (mood.turns > 1) mood.turns--; else mood = Object.assign({ turns:0 }, MOOD_PRESETS.calm);
          if (activeEvent && activeEvent.turns > 1) activeEvent.turns--; else activeEvent = null;
          cooldown = Math.max(0, cooldown - 1);
          thinking = false;
          if (!checkOver()) computeHint();
          renderAll();
        })();
      }

      function cancelAiSearch() {
        clearWaitTimer();
        if (!thinking) return;
        aiReqToken++;
        cancelSf();
        thinking = false;
        showToast('Đã hủy lượt AI', 'Bạn có thể đi lại hoặc bắt đầu ván mới.');
        renderAll();
      }

      function maybeMidEvent() {
        const w = getActive(), dCfg = DIFF_CFG[difficulty] || DIFF_CFG.standard;
        if (chess.history().length < 4 || cooldown > 0) return;
        const chance = Math.min(0.75, (w.eventChance || 0.16) + dCfg.ev + (mood.evBonus || 0));
        if (Math.random() > chance) return;
        const pool = (w.midGameEvents && w.midGameEvents.length) ? w.midGameEvents : DEFAULT_EVENTS;
        const ev = pool[Math.floor(Math.random() * pool.length)];
        activeEvent = { id:ev.id, title:ev.title, eloDelta:ev.eloDelta || 0, attackBias:ev.attackBias || 0, turns:ev.durationTurns || 2 };
        cooldown = w.eventCooldown || 4;
        if (ev.affectionDelta) bonusAff += ev.affectionDelta;
        if (ev.moodOverride && MOOD_PRESETS[ev.moodOverride]) mood = Object.assign({ turns:ev.durationTurns || 2 }, MOOD_PRESETS[ev.moodOverride]);
        currentDialogue = { label:ev.title, text:ev.dialogue };
        chatLog.push({ sender:'event', text:ev.title + ' — ' + ev.description });
        pushLog(w.id, ev.title, ev.description);
        showToast(ev.title, ev.description);
        recordAch(s => { s.midGameEventsTriggered++; });
      }

      function executePlayerMove(from, to, promotion) {
        const beforeChess = new Chess(chess.fen());
        const before = evalBoard(chess);
        const isBk = isBookPos(chess);
        const bestInfo = findBestWithDepth(chess, analysisDepth >= 3 ? 2 : 1);
        const rawMv = chess.moves({ verbose:true }).find(m => m.from === from && m.to === to && (!promotion || m.promotion === promotion));
        const isSac = detectSacrifice(beforeChess, rawMv);
        undoStack.push({ fen:chess.fen(), reviewLen:moveReviewEntries.length });
        const mv = chess.move({ from, to, promotion });
        if (!mv) { undoStack.pop(); return false; }
        const after = evalBoard(chess);
        const g = gradeMove(mv.san, playerColor, before, after, bestInfo.best, { isBookMove:isBk, isSacrifice:isSac, searchDepth:Math.max(1, analysisDepth), secondBestGapCp:bestInfo.secondGap });
        lastAnalysis = { san:mv.san, delta:g.delta, label:g.label, icon:g.icon };
        moveReviewEntries.push({ ply:chess.history().length, san:mv.san, from:mv.from, to:mv.to, color:mv.color, fenAfter:chess.fen(), evalWhiteCp:after, deltaCp:g.delta, grade:g.grade, icon:g.icon, label:g.label });
        lastMove = { from:mv.from, to:mv.to };
        selected = null; legal = [];
        playMoveAudio(mv, Boolean(mv.in_check || chess.in_check()));
        const w = getActive();
        const p = getProg(w.id);
        let triggeredFrac = false;
        if (g.grade === 'blunder') {
          playerBlunderCount++;
          p.blunderStreak = (p.blunderStreak || 0) + 1;
          if (!p.fracturedState && p.blunderStreak >= 3) {
            p.fracturedState = { type:'tense', label:'Căng thẳng', reason:'Mắc chuỗi 3 blunder liên tiếp', reliefGoal:'Thắng sạch 0 blunder hoặc dỗ 2 câu thiện chí', healProgress:0 };
            const fLines = (Array.isArray(w.fracturedLines) && w.fracturedLines.length) ? w.fracturedLines : DEFAULT_FRAC_LINES.tense;
            currentDialogue = { label:'Rạn nứt · Căng thẳng', text:fLines[Math.floor(Math.random() * fLines.length)] };
            pushLog(w.id, 'Rạn nứt: Căng thẳng', 'Mắc chuỗi 3 blunder · tạm khóa +thân mật.');
            triggeredFrac = true;
          }
        } else { p.blunderStreak = 0; }
        progress[w.id] = p; saveStore('wc_sa_progress', progress);
        if (!triggeredFrac) {
          if (g.delta < -160) currentDialogue = { label:'Bắt lỗi', text:pickLine(w, 'PLAYER_BLUNDER') };
          else if (g.delta > 80) currentDialogue = { label:'Ngạc nhiên', text:pickLine(w, 'PLAYER_GOOD_MOVE') };
        }
        const evFromPl = playerColor === 'w' ? after : -after;
        if (evFromPl < gameFlags.minEval) gameFlags.minEval = evFromPl;
        recordAch(s => {
          s.totalMovesPlayed++;
          if (mv.captured) s.totalCaptures++;
          if (mv.in_check || chess.in_check()) s.totalChecks++;
          if (mv.flags && (mv.flags.includes('k') || mv.flags.includes('q'))) s.castlings++;
          if (mv.flags && mv.flags.includes('e')) s.enPassants++;
          if (mv.promotion) { s.promotions++; if (mv.promotion !== 'q') s.underpromotions++; }
          if (g.grade === 'brilliant') s.brilliantMoves++;
          else if (g.grade === 'great') s.greatMoves++;
          else if (g.grade === 'best') s.bestMoves++;
          else if (g.grade === 'book') s.bookMoves++;
          if (triggeredFrac) s.fracturedTriggered++;
        });
        if (!checkOver()) { if (!triggeredFrac) maybeMidEvent(); aiTurn(); } else renderAll();
        return true;
      }

      function onSquareClick(sq) {
        if (thinking || slidingMove || gameOver || chess.turn() !== playerColor) return;
        const p = chess.get(sq);
        if (selected && legal.includes(sq)) {
          const piece = chess.get(selected);
          const isPromo = piece && piece.type === 'p' && ((piece.color === 'w' && sq[1] === '8') || (piece.color === 'b' && sq[1] === '1'));
          if (isPromo) { pendingPromo = { from:selected, to:sq }; document.getElementById('promo-modal').classList.remove('hidden'); return; }
          executePlayerMove(selected, sq); return;
        }
        if (p && p.color === playerColor) { selected = sq; legal = chess.moves({ square:sq, verbose:true }).map(m => m.to); }
        else { selected = null; legal = []; }
        renderAll();
      }

      function startNewGame(overrideSide, rematchMode) {
        cancelAiSearch();
        const pref = overrideSide || sidePref;
        playerColor = pref === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : pref;
        flipped = playerColor === 'b';
        chess = new Chess(); selected = null; legal = []; lastMove = null; undoStack = [];
        moveReviewEntries = []; gameOver = false; thinking = false; lastAnalysis = null; bestHint = null;
        mood = rematchMode === 'revenge' ? Object.assign({ turns:2 }, MOOD_PRESETS.hyped) : Object.assign({ turns:0 }, MOOD_PRESETS.calm);
        activeEvent = null; cooldown = 0; bonusAff = 0; bluffCooldown = 0; playerBlunderCount = 0;
        gameFlags = { usedUndo:false, usedHint:hintEnabled, usedAnalysis:analysisEnabled, minEval:0, hadBluff:false, moodBoosted:false, isRematch:Boolean(rematchMode), prevOutcome:rematchMode ? lastOutcomeKey : null };
        const w = getActive();
        if (rematchMode) {
          recordAch(s => { s.rematchesPlayed++; if (rematchMode === 'swap') s.swapRematches++; if (rematchMode === 'yield') s.yieldRematches++; });
          const pool = (DEFAULT_REMATCH[rematchMode] && DEFAULT_REMATCH[rematchMode][lastOutcomeKey]) || ['Tái đấu nhé!'];
          currentDialogue = { label:'Tái đấu · ' + (rematchMode === 'revenge' ? 'Trả thù' : rematchMode === 'swap' ? 'Đổi vai' : 'Nhường lượt'), text:pool[0] };
          pushLog(w.id, 'Tái đấu: ' + rematchMode, 'Cầm ' + (playerColor === 'w' ? 'Trắng' : 'Đen'));
        } else {
          currentDialogue = { label:'Khai cuộc', text:pickLine(w, 'START') };
        }
        chatLog = [{ sender:'bot', text:currentDialogue.text }];
        document.getElementById('gameover-modal').classList.add('hidden');
        if (playerColor === 'b') aiTurn(); else { computeHint(); renderAll(); }
      }

      // Chat intent parser (double-escaped regexes)
      function normVN(s) {
        return s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/đ/g, 'd').trim();
      }
      function hasKw(padded, list) { return list.some(k => padded.includes(' ' + normVN(k) + ' ')); }
      function handleChat(text, menuItem) {
        const t = text.trim(); if (!t) return;
        const w = getActive(), p = getProg(w.id);
        const activeCls = playerProfile.playerClass || 'tactician';
        const healGoal = activeCls === 'empath' ? 1 : 2;
        const resistChance = activeCls === 'stoic' ? 0.4 : 0;
        const isAct = menuItem ? (menuItem.kind === 'action') : (/^\\*[^*]+\\*$/.test(t) || /^\\[[^\\]]+\\]$/.test(t));
        const low = ' ' + t.toLowerCase().replace(/[.,!?;:"'()\\[\\]{}*~]/g, ' ').replace(/\\s+/g, ' ').trim() + ' ';
        const norm = ' ' + normVN(t).replace(/[^a-z0-9\\s]/g, ' ').replace(/\\s+/g, ' ').trim() + ' ';
        let cat = 'CHAT_CASUAL', nextMood = MOOD_PRESETS.calm, aff = 1;
        if (menuItem) {
          if (menuItem.tone === 'taunt') cat = 'CHAT_TAUNT';
          else if (menuItem.tone === 'plead') cat = 'CHAT_PLEAD';
          else if (menuItem.tone === 'compliment' || menuItem.tone === 'soothe' || menuItem.tone === 'intimate') cat = 'CHAT_COMPLIMENT';
          else if (isAct) cat = 'CHAT_ACTION';
          if (menuItem.moodEffect && MOOD_PRESETS[menuItem.moodEffect]) nextMood = MOOD_PRESETS[menuItem.moodEffect];
          if (typeof menuItem.affectionDelta === 'number') aff = menuItem.affectionDelta;
          if (menuItem.bluffChanceMod) menuBluffMod = Math.max(-0.25, Math.min(0.45, menuBluffMod + menuItem.bluffChanceMod));
          if (menuItem.eventTriggerBoost) menuEventBoost = Math.max(0, Math.min(0.35, menuEventBoost + menuItem.eventTriggerBoost));
        } else if (low.includes(' yếu ') || hasKw(norm, ['ga','non','noob','ez','de ot','de qua','kem','khinh','chan qua','danh yeu','qua yeu'])) {
          cat = 'CHAT_TAUNT'; nextMood = Math.random() < 0.55 ? MOOD_PRESETS.hurt : MOOD_PRESETS.annoyed; aff = -1;
        } else if (hasKw(norm, ['nan ni','xin','tha','nhuong','nhe tay','thuong','dung ep','please'])) {
          cat = 'CHAT_PLEAD'; nextMood = MOOD_PRESETS.flustered; aff = 1;
        } else if (low.includes(' yêu ') || hasKw(norm, ['gioi','dep','xinh','de thuong','dinh','tuyet','khen','sac sao','cute','pro'])) {
          cat = 'CHAT_COMPLIMENT'; nextMood = Math.random() < 0.55 ? MOOD_PRESETS.hyped : MOOD_PRESETS.flustered; aff = 2;
        } else if (isAct) {
          cat = 'CHAT_ACTION'; nextMood = MOOD_PRESETS.flustered; aff = 1;
        }
        // Class chat affection modifiers
        if (activeCls === 'empath' && aff > 0) {
          aff = Math.max(aff + 1, Math.round(aff * 1.25));
        } else if (activeCls === 'mindgamer' && (cat === 'CHAT_TAUNT' || (menuItem && menuItem.tone === 'mindgame')) && aff < 0) {
          aff = 0;
        }
        const pool = (w.chatDialogues && w.chatDialogues[cat] && w.chatDialogues[cat].length) ? w.chatDialogues[cat] : ['Ừm… tôi nghe rồi đây!'];
        let reply = pool[Math.floor(Math.random() * pool.length)];
        let moodTurns = nextMood.type === 'calm' ? 0 : 2;
        if (moodTurns > 0) {
          if (activeCls === 'stoic' && (nextMood.type === 'annoyed' || nextMood.type === 'hurt')) moodTurns = Math.max(1, moodTurns - 1);
          if (activeCls === 'charmer' && (nextMood.type === 'hyped' || nextMood.type === 'flustered')) moodTurns += 1;
        }
        let lbl = nextMood.label + (moodTurns === 0 ? '' : (' (' + moodTurns + ')'));
        const isSoothing = cat === 'CHAT_COMPLIMENT' || cat === 'CHAT_PLEAD' || cat === 'CHAT_ACTION';
        if (cat === 'CHAT_TAUNT') {
          p.tauntStreak = (p.tauntStreak || 0) + 1;
          if (!p.fracturedState && p.tauntStreak >= 3) {
            if (resistChance > 0 && Math.random() < resistChance) {
              p.tauntStreak = Math.max(0, p.tauntStreak - 1);
              showToast('Kiên nhẫn', 'Đã kháng trạng thái rạn nứt!');
            } else {
              const ft = p.tauntStreak >= 4 ? 'distant' : 'sulking';
              p.fracturedState = { type:ft, label:FRAC_THEME[ft].label, reason:'Bị khiêu khích liên tục ' + p.tauntStreak + ' lần', reliefGoal:'Dỗ ' + healGoal + ' câu thiện chí hoặc thắng 0 blunder', healProgress:0 };
              const fPool = DEFAULT_FRAC_LINES[ft];
              reply = fPool[Math.floor(Math.random() * fPool.length)];
              lbl = 'Rạn nứt · ' + p.fracturedState.label;
              pushLog(w.id, 'Rạn nứt: ' + p.fracturedState.label, p.fracturedState.reason);
            }
          }
        } else if (isSoothing) {
          p.tauntStreak = 0;
          if (p.fracturedState) {
            p.fracturedState.healProgress = (p.fracturedState.healProgress || 0) + 1;
            if (p.fracturedState.healProgress >= healGoal) {
              pushLog(w.id, 'Hóa giải rạn nứt', 'Đã làm dịu ' + p.fracturedState.label);
              p.fracturedState = null; p.blunderStreak = 0; lbl = 'Đã nguôi giận';
            } else {
              lbl = p.fracturedState.label + ' · Dỗ ' + p.fracturedState.healProgress + '/' + healGoal;
            }
          }
        }
        mood = Object.assign({ turns: moodTurns }, nextMood);
        const effAff = (p.fracturedState && aff > 0) ? 0 : aff;
        if (!p.lockedRouteLevel) { p.affection = Math.max(0, p.affection + effAff); }
        progress[w.id] = p; saveStore('wc_sa_progress', progress);
        chatLog.push({ sender:'player', text:t }, { sender:'bot', text:reply });
        currentDialogue = { label: lbl, text: reply };
        pushLog(w.id, 'Trò chuyện: ' + nextMood.label, t);
        recordAch(s => {
          s.chatMessages++;
          if (cat === 'CHAT_TAUNT') s.tauntsSent++;
          else if (cat === 'CHAT_PLEAD') s.pleadsSent++;
          else if (cat === 'CHAT_COMPLIMENT') s.complimentsSent++;
          if (isAct) s.actionsSent++;
          if (nextMood.type !== 'calm') s.moodChangesTriggered++;
          if (lbl.startsWith('Rạn nứt')) s.fracturedTriggered++;
          if (lbl === 'Đã nguôi giận') s.fracturedHealed++;
          s.maxAffectionReached = Math.max(s.maxAffectionReached, p.affection || 0);
        });
        pendingMenuItem = null;
        renderAll();
      }

      // === 2 Separated Chat Choice Menus (Lời nói & Hành động) ===
      function getMenuPool(kind, w) {
        const custom = kind === 'speech' ? w.speechMenu : w.actionMenu;
        return (Array.isArray(custom) && custom.length) ? custom : (kind === 'speech' ? SA_SPEECH_MENU : SA_ACTION_MENU);
      }
      function isMenuUnlocked(item, lvl, frac) {
        if (item.fracturedOnly) return Boolean(frac);
        return lvl >= (item.unlockLevel || 1);
      }
      function renderChatMenuPopover() {
        const pop = document.getElementById('chat-menu-popover');
        if (!openMenuKind) { pop.classList.add('hidden'); return; }
        pop.classList.remove('hidden');
        const w = getActive(), p = getProg(w.id);
        const lvl = getCurrentLevel(w), frac = p.fracturedState || null;
        const labels = openMenuKind === 'speech' ? SA_SPEECH_LABELS : SA_ACTION_LABELS;
        document.getElementById('cmp-title').textContent = openMenuKind === 'speech' ? 'Menu Lời nói' : 'Menu Hành động';
        const tonesBox = document.getElementById('cmp-tones'); tonesBox.textContent = '';
        ['all', ...Object.keys(labels)].forEach(tk => {
          const b = document.createElement('button'); b.type = 'button';
          b.textContent = tk === 'all' ? 'Tất cả' : labels[tk];
          b.className = 'px-1.5 py-0.5 rounded-[4px] border text-[10px] cursor-pointer ' + (menuToneFilter === tk ? 'bg-[#c8a96e] text-[#111317] border-[#c8a96e] font-semibold' : 'bg-[#111317] text-[#9a958b] border-[#ebe4d6]/14');
          b.onclick = () => { menuToneFilter = tk; renderChatMenuPopover(); };
          tonesBox.appendChild(b);
        });
        const list = document.getElementById('cmp-list'); list.textContent = '';
        const q = (menuSearchQuery || '').trim().toLowerCase();
        const items = getMenuPool(openMenuKind, w).filter(it => {
          if (menuToneFilter !== 'all' && it.tone !== menuToneFilter) return false;
          if (q && !((it.label + ' ' + it.text + ' ' + (it.effectHint||'')).toLowerCase().includes(q))) return false;
          return true;
        });
        const seen = new Set(p.seenUnlockedMenuIds || []);
        items.forEach(it => {
          const unlocked = isMenuUnlocked(it, lvl, frac);
          const isNew = unlocked && !seen.has(it.id) && ((it.unlockLevel || 1) >= 2 || it.fracturedOnly);
          const row = document.createElement('div');
          row.className = 'flex items-center gap-1.5 p-1.5 rounded-[4px] border ' + (unlocked ? 'bg-[#111317] border-[#ebe4d6]/12 hover:border-[#c8a96e]/50' : 'bg-[#111317]/50 border-[#ebe4d6]/8 opacity-60');
          const mainBtn = document.createElement('button'); mainBtn.type = 'button'; mainBtn.disabled = !unlocked;
          mainBtn.className = 'flex-1 min-w-0 text-left cursor-pointer disabled:cursor-not-allowed';
          const top = document.createElement('div'); top.className = 'flex items-center gap-1.5 text-[11px] font-medium text-[#ede8de]';
          top.textContent = (unlocked ? '' : '🔒 ') + it.label + (isNew ? ' · Mới' : '');
          const sub = document.createElement('div'); sub.className = 'text-[10px] text-[#9a958b] truncate';
          sub.textContent = unlocked ? it.text : (it.fracturedOnly ? 'Chỉ mở khi đang rạn nứt' : ('Cần Mốc ' + it.unlockLevel));
          mainBtn.appendChild(top); mainBtn.appendChild(sub);
          mainBtn.onclick = () => {
            if (!unlocked) return;
            document.getElementById('chat-input').value = it.text;
            pendingMenuItem = it;
            if (!seen.has(it.id)) { (p.seenUnlockedMenuIds = p.seenUnlockedMenuIds || []).push(it.id); progress[w.id] = p; saveStore('wc_sa_progress', progress); }
            openMenuKind = null; renderChatMenuPopover();
            document.getElementById('chat-input').focus();
          };
          row.appendChild(mainBtn);
          if (unlocked) {
            const qBtn = document.createElement('button'); qBtn.type = 'button'; qBtn.textContent = 'Gửi';
            qBtn.className = 'px-2 py-1 rounded-[4px] bg-[#c8a96e] text-[#111317] text-[10px] font-semibold shrink-0 cursor-pointer';
            qBtn.onclick = () => {
              if (!seen.has(it.id)) { (p.seenUnlockedMenuIds = p.seenUnlockedMenuIds || []).push(it.id); progress[w.id] = p; saveStore('wc_sa_progress', progress); }
              openMenuKind = null; renderChatMenuPopover();
              handleChat(it.text, it);
            };
            row.appendChild(qBtn);
          }
          list.appendChild(row);
        });
        if (!items.length) {
          const empty = document.createElement('div'); empty.className = 'text-[11px] text-[#9a958b] text-center py-4'; empty.textContent = 'Không tìm thấy mục phù hợp.';
          list.appendChild(empty);
        }
      }

      // === Full-screen Character Detail View & Skins Wardrobe ===
      function getDetailWaifu() {
        return (detailWaifuId && waifus.find(x => x.id === detailWaifuId)) || getActive();
      }
      function renderCharacterDetail() {
        const w = getDetailWaifu();
        const vis = getEffectiveWaifuVisuals(w);
        document.getElementById('cd-header-name').textContent = w.name;
        document.getElementById('cd-header-meta').textContent = 'ELO ' + w.elo + ' · ' + (w.role || '') + ' · ' + vis.skins.length + ' skin';
        document.getElementById('cd-skin-badge').textContent = vis.active.name || 'Mặc định';
        document.getElementById('cd-artwork-initial').textContent = (w.name || 'W').charAt(0).toUpperCase();
        const artUrl = resolveUrl(vis.artworkRef);
        const artImg = document.getElementById('cd-artwork-img'), artEmp = document.getElementById('cd-artwork-empty'), lbBtn = document.getElementById('cd-lightbox-btn');
        if (artUrl) {
          artImg.src = artUrl; artImg.classList.remove('hidden'); artEmp.classList.add('hidden'); lbBtn.classList.remove('hidden');
          artImg.style.objectPosition = vis.posX + '% ' + vis.posY + '%';
          artImg.style.transform = 'scale(' + vis.scale + ')';
        } else {
          artImg.classList.add('hidden'); artEmp.classList.remove('hidden'); lbBtn.classList.add('hidden');
        }
        document.getElementById('cd-pos-x').value = vis.posX; document.getElementById('cd-pos-x-val').textContent = vis.posX + '%';
        document.getElementById('cd-pos-y').value = vis.posY; document.getElementById('cd-pos-y-val').textContent = vis.posY + '%';
        document.getElementById('cd-scale').value = vis.scale; document.getElementById('cd-scale-val').textContent = Number(vis.scale).toFixed(1) + '×';
        document.querySelectorAll('[data-cd-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.cdTab === detailTab));
        ['overview','skins','txt','cg'].forEach(t => document.getElementById('cd-pane-' + t).classList.toggle('hidden', t !== detailTab));
        document.getElementById('cd-avatar-preview').src = resolveUrl(vis.avatarRef) || '';
        document.getElementById('cd-name').value = w.name || '';
        document.getElementById('cd-role').value = w.role || '';
        document.getElementById('cd-elo').value = w.elo || 1400;
        document.getElementById('cd-accent').value = w.accentColor || '#c8a96e';
        document.getElementById('cd-desc').value = w.description || '';
        const skinList = document.getElementById('cd-skin-list'); skinList.textContent = '';
        vis.skins.forEach(sk => {
          const isAct = sk.id === vis.active.id;
          const card = document.createElement('div');
          card.className = 'p-2.5 rounded-[6px] border flex flex-col gap-1.5 ' + (isAct ? 'bg-[#1d2128] border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/12');
          const row = document.createElement('div'); row.className = 'flex items-center justify-between gap-2';
          const nm = document.createElement('div'); nm.className = 'text-xs font-semibold text-[#ede8de] truncate'; nm.textContent = sk.name + (isAct ? ' (Đang dùng)' : '');
          row.appendChild(nm); card.appendChild(row);
          const acts = document.createElement('div'); acts.className = 'flex flex-wrap gap-1';
          const mk = (txt, fn) => { const b = document.createElement('button'); b.type='button'; b.textContent=txt; b.className='px-2 py-0.5 rounded-[4px] bg-[#171a20] border border-[#ebe4d6]/16 text-[10px] cursor-pointer'; b.onclick=fn; return b; };
          if (!isAct) acts.appendChild(mk('Dùng Artwork', () => { w.activeSkinId = sk.id; saveStore('wc_sa_waifus', waifus); renderCharacterDetail(); renderAll(); }));
          acts.appendChild(mk('Nhân bản', () => {
            const copy = Object.assign({}, sk, { id:'skin-'+Date.now(), name:sk.name+' (Bản sao)', isDefault:false });
            w.skins = vis.skins.concat([copy]); saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
          }));
          if (!sk.isDefault && vis.skins.length > 1) {
            acts.appendChild(mk('Xóa', () => {
              w.skins = vis.skins.filter(x => x.id !== sk.id);
              if (w.activeSkinId === sk.id) w.activeSkinId = w.skins[0].id;
              saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
            }));
          }
          card.appendChild(acts); skinList.appendChild(card);
        });
        document.getElementById('cd-raw-txt').value = formatSimpleWaifuTxt(w);
        const cgGrid = document.getElementById('cd-cg-grid'); cgGrid.textContent = '';
        [['WIN','Bot thắng'],['LOSE','Bot thua'],['DRAW','Hòa cờ']].forEach(pair => {
          const k = pair[0], lblTxt = pair[1];
          const box = document.createElement('div'); box.className = 'p-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/12 space-y-1.5';
          const t = document.createElement('div'); t.className = 'text-[11px] font-medium text-[#ede8de]'; t.textContent = lblTxt;
          const img = document.createElement('img'); img.className = 'w-full h-24 object-cover rounded-[4px] bg-[#171a20] ' + ((w.cgImages && w.cgImages[k]) ? '' : 'hidden');
          img.src = resolveUrl(w.cgImages && w.cgImages[k]) || '';
          const lab = document.createElement('label'); lab.className = 'block text-center py-1 rounded-[4px] bg-[#1d2128] border border-[#ebe4d6]/14 text-[10px] cursor-pointer'; lab.textContent = 'Tải CG';
          const inp = document.createElement('input'); inp.type='file'; inp.accept='.png,.jpg,.jpeg,.webp,.svg,.gif,image/*'; inp.className='hidden';
          inp.onchange = async (e) => {
            const f = e.target.files[0]; if (!f) return;
            const r = new FileReader();
            r.onload = async () => {
              const ref = await idb.putMedia('cg-' + w.id + '-' + k + '-' + Date.now(), String(r.result || ''));
              w.cgImages = w.cgImages || {}; w.cgImages[k] = ref; saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
            };
            r.readAsDataURL(f);
          };
          lab.appendChild(inp); box.appendChild(t); box.appendChild(img); box.appendChild(lab); cgGrid.appendChild(box);
        });
      }
      function formatSimpleWaifuTxt(w) {
        const lines = ['NAME: ' + (w.name || ''), 'ELO: ' + (w.elo || 1400), 'ROLE: ' + (w.role || ''), 'DESCRIPTION: ' + (w.description || ''), ''];
        const dMap = [['START','DIALOGUE_START'],['PLAYER_GOOD_MOVE','DIALOGUE_PLAYER_GOOD_MOVE'],['PLAYER_BLUNDER','DIALOGUE_PLAYER_BLUNDER'],['CHECK','DIALOGUE_CHECK'],['CAPTURE','DIALOGUE_CAPTURE'],['WIN','DIALOGUE_WIN'],['LOSE','DIALOGUE_LOSE'],['DRAW','DIALOGUE_DRAW']];
        dMap.forEach(p => {
          const arr = (w.dialogues && w.dialogues[p[0]]) || [];
          if (arr.length) { lines.push('[' + p[1] + ']'); arr.forEach(ln => lines.push(ln)); lines.push(''); }
        });
        if (Array.isArray(w.skins)) {
          w.skins.filter(s => !s.isDefault).forEach(s => {
            lines.push('[SKIN: ' + s.name + ']');
            if (s.accentColor) lines.push('ACCENT: ' + s.accentColor);
            if (s.artworkImage) lines.push('ARTWORK: ' + s.artworkImage);
            if (s.avatarImage) lines.push('AVATAR: ' + s.avatarImage);
            lines.push('');
          });
        }
        return lines.join('\\n');
      }

      // Line-by-line .txt validator
      function validateTxtDetailed(rawText) {
        const issues = [];
        const lines = String(rawText || '').split(/\\r?\\n/);
        let hasName = false, hasRole = false, eloVal = null, sec = '';
        const knownSecs = new Set(['DIALOGUE_START','DIALOGUE_PLAYER_GOOD_MOVE','DIALOGUE_PLAYER_BLUNDER','DIALOGUE_CHECK','DIALOGUE_CAPTURE','DIALOGUE_WIN','DIALOGUE_LOSE','DIALOGUE_DRAW','RELATIONSHIP_LEVELS','MID_GAME_EVENTS','EVENT_WIN','EVENT_LOSE','EVENT_DRAW','CHAT_TAUNT','CHAT_PLEAD','CHAT_COMPLIMENT','CHAT_CASUAL','CHAT_ACTION','BLUFF_LINES','MINDGAME_LINES','FRACTURED_LINES','RIFT_LINES','REMATCH_LINES']);
        let relCount = 0;
        lines.forEach((raw, idx) => {
          const lineNo = idx + 1;
          const t = raw.trim();
          if (!t || t.startsWith('#')) return;
          if (/^\\[.+\\]$/.test(t)) {
            sec = t.slice(1, -1).trim().toUpperCase();
            if (!knownSecs.has(sec)) issues.push({ line:lineNo, severity:'warning', message:'Thẻ không quen [' + sec + '] (có thể bị bỏ qua)' });
            return;
          }
          if (!sec) {
            const cIdx = t.indexOf(':');
            if (cIdx <= 0) { issues.push({ line:lineNo, severity:'warning', message:'Dòng thông tin thiếu dấu ":"' }); return; }
            const k = t.slice(0, cIdx).trim().toUpperCase(), v = t.slice(cIdx + 1).trim();
            if (k === 'NAME' && v) hasName = true;
            if (k === 'ROLE' && v) hasRole = true;
            if (k === 'ELO') {
              eloVal = Number(v);
              if (Number.isNaN(eloVal)) issues.push({ line:lineNo, severity:'error', message:'ELO không phải số hợp lệ: "' + v + '"' });
              else if (eloVal < 400 || eloVal > 3000) issues.push({ line:lineNo, severity:'warning', message:'ELO ' + eloVal + ' ngoài dải 400–3000 (sẽ tự kẹp về 400–3000).' });
            }
          } else if (sec === 'RELATIONSHIP_LEVELS') {
            relCount++;
            if (t.split('|').length < 3) issues.push({ line:lineNo, severity:'error', message:'[RELATIONSHIP_LEVELS] cần ít nhất 3 cột cách nhau bằng "|".' });
          } else if (sec === 'MID_GAME_EVENTS') {
            if (t.split('|').length < 4) issues.push({ line:lineNo, severity:'error', message:'[MID_GAME_EVENTS] cần ít nhất 4 cột cách nhau bằng "|".' });
          } else if (sec.startsWith('EVENT_')) {
            if (t.split('|').length < 2) issues.push({ line:lineNo, severity:'warning', message:'[' + sec + '] nên có định dạng "Tiêu đề | Mô tả".' });
          }
        });
        if (!hasName) issues.push({ line:0, severity:'error', message:'Thiếu trường bắt buộc NAME.' });
        if (!hasRole) issues.push({ line:0, severity:'error', message:'Thiếu trường bắt buộc ROLE.' });
        if (relCount > 0 && relCount < 5) issues.push({ line:0, severity:'warning', message:'Chỉ có ' + relCount + ' mốc quan hệ (khuyến nghị đủ 5 mốc).' });
        const errorCount = issues.filter(i => i.severity === 'error').length;
        return { valid: errorCount === 0, errorCount, warnCount: issues.length - errorCount, issues };
      }
      function parseWaifuRaw(raw, fallbackName) {
        const w = { id:'custom-' + Date.now(), name:fallbackName || 'Đối thủ mới', elo:1400, role:'Đối thủ mới', borderStyle:'', relationshipLevels:[], bluffLines:[], fracturedLines:[], rematchLines:[], speechMenu:[], actionMenu:[], skins:[], dialogues:{ START:['Xin chào!'], PLAYER_GOOD_MOVE:['Hay lắm!'], PLAYER_BLUNDER:['Sơ hở rồi!'], CHECK:['Chiếu!'], CAPTURE:['Tôi ăn quân nhé!'], WIN:['Tôi thắng rồi!'], LOSE:['Bạn đánh giỏi quá!'], DRAW:['Ván hòa đẹp!'] } };
        let sec = '', curSkin = null;
        String(raw || '').split(/\\r?\\n/).forEach(line => {
          const t = line.trim(); if (!t || t.startsWith('#')) return;
          if (/^\\[.+\\]$/.test(t)) {
            const inner = t.slice(1, -1).trim();
            if (/^SKIN\\s*:/i.test(inner)) {
              const sName = inner.replace(/^SKIN\\s*:/i, '').trim() || 'Ngoại trang mới';
              curSkin = { id:'skin-' + Date.now() + '-' + w.skins.length, name:sName, isDefault:false };
              w.skins.push(curSkin);
              sec = 'SKIN_BLOCK';
            } else {
              curSkin = null;
              sec = inner.toUpperCase();
            }
            return;
          }
          if (!sec) {
            const idx = t.indexOf(':');
            if (idx > 0) {
              const k = t.slice(0,idx).trim().toUpperCase(), v = t.slice(idx+1).trim();
              if (k === 'NAME' && v) w.name = v;
              if (k === 'ELO') w.elo = Math.max(400, Math.min(3000, Number(v) || 1400));
              if (k === 'ROLE' && v) w.role = v;
              if (k === 'DESCRIPTION' && v) w.description = v;
              if (k === 'BORDER_STYLE' || k === 'AVATAR_BORDER') w.borderStyle = v;
              if (k === 'PAGE_BG' || k === 'WALLPAPER_PRESET') w.pageBgPreset = v;
            }
          } else if (sec === 'SKIN_BLOCK' && curSkin) {
            const idx = t.indexOf(':');
            if (idx > 0) {
              const k = t.slice(0,idx).trim().toUpperCase(), v = t.slice(idx+1).trim();
              if (k === 'ACCENT' || k === 'SKIN_ACCENT') curSkin.accentColor = v;
              if (k === 'ARTWORK' || k === 'SKIN_ARTWORK') curSkin.artworkImage = v;
              if (k === 'AVATAR' || k === 'SKIN_AVATAR') curSkin.avatarImage = v;
            }
          } else if (sec === 'SPEECH_MENU' || sec === 'ACTION_MENU') {
            const parts = t.replace(/^-\\s*/, '').split('|').map(x => x.trim());
            if (parts.length >= 2) {
              const target = sec === 'SPEECH_MENU' ? w.speechMenu : w.actionMenu;
              target.push({ id:(sec==='SPEECH_MENU'?'sp-':'ac-')+Date.now()+'-'+target.length, kind:sec==='SPEECH_MENU'?'speech':'action', label:parts[0], text:parts[1], tone:(parts[2]||'probe'), unlockLevel:Math.max(1, Number(parts[3]||1)||1), moodEffect:parts[4]||undefined, affectionDelta:parts[5]!=null?Number(parts[5]):undefined });
            }
          } else {
            const map = { DIALOGUE_START:'START', DIALOGUE_PLAYER_GOOD_MOVE:'PLAYER_GOOD_MOVE', DIALOGUE_PLAYER_BLUNDER:'PLAYER_BLUNDER', DIALOGUE_CHECK:'CHECK', DIALOGUE_CAPTURE:'CAPTURE', DIALOGUE_WIN:'WIN', DIALOGUE_LOSE:'LOSE', DIALOGUE_DRAW:'DRAW' };
            if (map[sec]) { (w.dialogues[map[sec]] = w.dialogues[map[sec]] || []).push(t.replace(/^-\\s*/, '')); }
            else if (sec === 'BLUFF_LINES' || sec === 'MINDGAME_LINES') w.bluffLines.push(t.replace(/^-\\s*/, ''));
            else if (sec === 'FRACTURED_LINES' || sec === 'RIFT_LINES') w.fracturedLines.push(t.replace(/^-\\s*/, ''));
            else if (sec === 'REMATCH_LINES') w.rematchLines.push(t.replace(/^-\\s*/, ''));
          }
        });
        return w;
      }

      function renderSetupModal() {
        document.querySelectorAll('.setup-side-btn').forEach(b => {
          const on = b.dataset.setupSide === setupSide;
          b.className = 'setup-side-btn py-2 rounded-[6px] border text-xs font-medium ' + (on ? 'bg-[#c8a96e]/30 border-[#c8a96e] text-white' : 'bg-[#111317] border-[#ebe4d6]/14 text-slate-300');
        });
        document.querySelectorAll('.setup-diff-btn').forEach(b => {
          const on = b.dataset.setupDiff === setupDiff;
          b.className = 'setup-diff-btn p-2.5 rounded-[6px] border text-left ' + (on ? 'bg-[#c8a96e]/20 border-[#c8a96e] text-[#F2D99B]' : 'bg-[#111317] border-[#ebe4d6]/14 text-slate-200');
        });
        const list = document.getElementById('setup-waifu-list'); list.textContent = '';
        waifus.forEach(w => {
          const on = w.id === setupWaifuId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'flex items-center gap-2.5 p-2 rounded-[6px] border text-left ' + (on ? 'bg-[#c8a96e]/25 border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/14');
          const img = document.createElement('img'); img.src = resolveUrl(w.avatar) || ''; img.className = 'w-10 h-10 rounded-[6px] object-cover bg-[#171a20] shrink-0';
          const info = document.createElement('div'); info.className = 'min-w-0';
          const nm = document.createElement('div'); nm.className = 'font-semibold truncate'; nm.textContent = w.name;
          const el = document.createElement('div'); el.className = 'text-[10px] text-[#c8a96e] font-mono'; el.textContent = 'ELO ' + w.elo + ' · ' + w.role;
          info.appendChild(nm); info.appendChild(el); btn.appendChild(img); btn.appendChild(info);
          btn.onclick = () => { setupWaifuId = w.id; renderSetupModal(); };
          list.appendChild(btn);
        });
      }

      function renderBorderModal() {
        const w = getActive(), cfg = getBorderCfg(w);
        document.getElementById('border-subtitle').textContent = w.name + ' · ELO ' + w.elo;
        document.getElementById('border-preview-img').src = resolveUrl(w.avatar) || '';
        applyAvatarBorder(document.getElementById('border-preview-wrap'), document.getElementById('border-preview-img'), document.getElementById('border-preview-frame'), cfg, cfg.radius + 'px');
        document.getElementById('b-color').value = cfg.color;
        document.getElementById('b-width').value = cfg.width; document.getElementById('b-width-val').textContent = cfg.width;
        document.getElementById('b-style').value = cfg.style;
        document.getElementById('b-scale').value = cfg.frameScale; document.getElementById('b-scale-val').textContent = Number(cfg.frameScale).toFixed(2);
        document.getElementById('b-ox').value = cfg.frameOffsetX; document.getElementById('b-ox-val').textContent = cfg.frameOffsetX;
        document.getElementById('b-oy').value = cfg.frameOffsetY; document.getElementById('b-oy-val').textContent = cfg.frameOffsetY;

        const grid = document.getElementById('border-elo-presets'); grid.textContent = '';
        ELO_BORDERS.forEach(p => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'p-2 rounded-[6px] border text-left ' + (cfg.presetId === p.id ? 'bg-[#c8a96e]/25 border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/14');
          const t = document.createElement('div'); t.className = 'font-semibold'; t.style.color = p.cfg.color; t.textContent = p.name;
          const s = document.createElement('div'); s.className = 'text-[10px] text-[#9a958b] font-mono'; s.textContent = p.tier;
          btn.appendChild(t); btn.appendChild(s);
          btn.onclick = () => { borderByWaifu[w.id] = Object.assign({}, p.cfg, { frameImage: cfg.frameImage, frameScale: cfg.frameScale, frameOffsetX: cfg.frameOffsetX, frameOffsetY: cfg.frameOffsetY }); idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll(); };
          grid.appendChild(btn);
        });

        const saved = document.getElementById('border-saved-list'); saved.textContent = '';
        borderPresets.forEach(pr => {
          const row = document.createElement('div'); row.className = 'flex items-center justify-between gap-2 rounded-[6px] bg-[#111317] border border-[#ebe4d6]/14 px-2.5 py-2';
          const nm = document.createElement('span'); nm.className = 'truncate font-medium'; nm.textContent = pr.name;
          const btns = document.createElement('div'); btns.className = 'flex gap-1 shrink-0';
          const ap = document.createElement('button'); ap.type = 'button'; ap.className = 'px-2 py-1 rounded bg-[#c8a96e]/30 text-[10px]'; ap.textContent = 'Áp';
          ap.onclick = () => { borderByWaifu[w.id] = Object.assign({}, pr.config); idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll(); };
          const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'px-2 py-1 rounded bg-rose-500/20 text-rose-200 text-[10px]'; dl.textContent = 'Xóa';
          dl.onclick = () => { borderPresets = borderPresets.filter(x => x.id !== pr.id); idb.putLib('borderPresets', borderPresets); renderBorderModal(); };
          btns.appendChild(ap); btns.appendChild(dl); row.appendChild(nm); row.appendChild(btns); saved.appendChild(row);
        });
      }

      function renderPageBgPresets() {
        const grid = document.getElementById('page-bg-presets'); grid.textContent = '';
        PAGE_BG_PRESETS.forEach(pr => {
          const btn = document.createElement('button'); btn.type = 'button';
          const on = pageBg.presetId === pr.id && !pageBg.image;
          btn.className = 'p-2 rounded-[6px] border text-left transition-colors ' + (on ? 'border-[#c8a96e] bg-[#c8a96e]/15' : 'border-[#ebe4d6]/14 bg-[#171a20]');
          const sw = document.createElement('div'); sw.className = 'h-7 w-full rounded-[6px] mb-1.5 border border-[#ebe4d6]/14';
          sw.style.backgroundColor = pr.color; sw.style.backgroundImage = pr.gradient;
          const nm = document.createElement('div'); nm.className = 'text-[11px] font-medium truncate'; nm.textContent = pr.name;
          btn.appendChild(sw); btn.appendChild(nm);
          btn.onclick = () => {
            const cleared = Boolean(pageBg.image);
            if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
            pageBg = Object.assign({}, pageBg, { presetId:pr.id, color:pr.color, gradient:pr.gradient, image:'', overlayTone:pr.overlayTone, overlayOpacity:pr.overlayOpacity, lockedManual:true });
            saveStore('wc_sa_page_bg', pageBg); syncSkinInputs(); renderAll();
            if (cleared) showNotice('skin-notice', 'Đã chọn nền “' + pr.name + '” và gỡ ảnh nền cũ.', false);
          };
          grid.appendChild(btn);
        });
      }
      function renderPieceManager() {
        const pGrid = document.getElementById('piece-preset-grid');
        if (!pGrid) return;
        pGrid.textContent = '';
        const activePid = skin.piecePreset || 'classic';
        PIECE_SKIN_PRESETS.forEach(pr => {
          const on = activePid === pr.id;
          const btn = document.createElement('button'); btn.type = 'button';
          btn.className = 'flex flex-col gap-1.5 p-2.5 rounded-[6px] border text-left transition-colors ' + (on ? 'border-[#c8a96e] bg-[#c8a96e]/18' : 'border-[#ebe4d6]/14 bg-[#171a20] hover:border-[#ebe4d6]/28');
          const row = document.createElement('div'); row.className = 'flex items-center gap-1';
          [['w','k',false],['w','q',true],['b','n',true]].forEach(pair => {
            const box = document.createElement('span'); box.className = 'w-8 h-8 rounded-[6px] flex items-center justify-center p-0.5';
            box.style.backgroundColor = pair[2] ? skin.lightSquare : skin.darkSquare;
            box.innerHTML = buildPieceSvgMarkup(pair[1], pair[0] === 'w', pr.id, pair[2]);
            row.appendChild(box);
          });
          const nm = document.createElement('div'); nm.className = 'text-[11px] font-semibold text-slate-100'; nm.textContent = pr.name + (on ? ' (Đang dùng)' : '');
          const ds = document.createElement('div'); ds.className = 'text-[10px] text-[#9a958b]'; ds.textContent = pr.desc;
          btn.appendChild(row); btn.appendChild(nm); btn.appendChild(ds);
          btn.onclick = () => {
            skin.piecePreset = pr.id;
            const cCount = Object.keys(skin.customPieces || {}).length;
            saveStore('wc_sa_skin', skin); renderPieceManager(); renderAll();
            showNotice('skin-notice', cCount > 0 ? ('Đã chọn “' + pr.name + '” (giữ ' + cCount + ' quân đè riêng).') : ('Đã chọn bộ quân “' + pr.name + '”.'), false);
          };
          pGrid.appendChild(btn);
        });
        const saved = document.getElementById('piece-saved-list'); saved.textContent = '';
        piecePresets.forEach(pr => {
          const row = document.createElement('div'); row.className = 'flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 px-2.5 py-2';
          const nm = document.createElement('span'); nm.className = 'truncate flex-1'; nm.textContent = pr.name + ' (' + (pr.piecePreset || 'classic') + ')';
          const btns = document.createElement('div'); btns.className = 'flex gap-1 shrink-0';
          const ap = document.createElement('button'); ap.type = 'button'; ap.className = 'px-2 py-1 rounded bg-[#c8a96e]/30 text-[10px]'; ap.textContent = 'Áp';
          ap.onclick = () => { skin.piecePreset = pr.piecePreset || 'classic'; skin.customPieces = Object.assign({}, pr.customPieces || {}); saveStore('wc_sa_skin', skin); renderPieceManager(); renderAll(); };
          const rn = document.createElement('button'); rn.type = 'button'; rn.className = 'px-2 py-1 rounded bg-white/10 text-[10px]'; rn.textContent = 'Đổi tên';
          rn.onclick = () => {
            const inp = document.getElementById('piece-preset-name');
            const nextNm = inp.value.trim();
            if (!nextNm) { inp.value = pr.name; inp.focus(); showNotice('skin-notice', 'Nhập tên mới vào ô phía trên rồi bấm Đổi tên lần nữa.', false); return; }
            pr.name = nextNm; inp.value = ''; idb.putLib('piecePresets', piecePresets); renderPieceManager();
          };
          const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'px-2 py-1 rounded bg-rose-500/20 text-rose-200 text-[10px]'; dl.textContent = 'Xóa';
          dl.onclick = () => { piecePresets = piecePresets.filter(x => x.id !== pr.id); idb.putLib('piecePresets', piecePresets); renderPieceManager(); };
          btns.appendChild(ap); btns.appendChild(rn); btns.appendChild(dl); row.appendChild(nm); row.appendChild(btns); saved.appendChild(row);
        });
        [['w','piece-custom-grid-w'],['b','piece-custom-grid-b']].forEach(pair => {
          const color = pair[0], host = document.getElementById(pair[1]); host.textContent = '';
          ['k','q','r','b','n','p'].forEach(t => {
            const code = color + t.toUpperCase();
            const customUrl = resolveUrl(skin.customPieces && skin.customPieces[code]);
            const card = document.createElement('div');
            card.className = 'flex flex-col items-center gap-1 rounded-[6px] bg-[#111317] border p-2 ' + (customUrl ? 'border-[#c8a96e]/55' : 'border-[#ebe4d6]/14');
            const box = document.createElement('div'); box.className = 'w-11 h-11 rounded-[6px] flex items-center justify-center p-1';
            box.style.backgroundColor = color === 'w' ? skin.darkSquare : skin.lightSquare;
            if (customUrl) {
              const img = document.createElement('img'); img.src = customUrl; img.alt = code; img.className = 'w-full h-full object-contain'; box.appendChild(img);
            } else {
              box.innerHTML = buildPieceSvgMarkup(t, color === 'w', activePid, color !== 'w');
            }
            const lbl = document.createElement('div'); lbl.className = 'text-[10px] text-slate-200'; lbl.textContent = PIECE_LABELS_VI[t] + ' ' + code;
            const chBtn = document.createElement('button'); chBtn.type = 'button'; chBtn.className = 'w-full py-0.5 rounded bg-white/10 hover:bg-[#c8a96e]/40 text-[10px]'; chBtn.textContent = 'Đổi';
            chBtn.onclick = () => { singlePieceTarget = code; document.getElementById('single-piece-upload').click(); };
            card.appendChild(box); card.appendChild(lbl); card.appendChild(chBtn);
            if (customUrl) {
              const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'w-full py-0.5 rounded bg-rose-500/15 border border-rose-400/25 text-rose-200 text-[9px]'; rm.textContent = 'Gỡ skin quân này';
              rm.onclick = () => { delete skin.customPieces[code]; saveStore('wc_sa_skin', skin); renderPieceManager(); renderAll(); showNotice('skin-notice', 'Đã gỡ skin riêng của ' + code + '.', false); };
              card.appendChild(rm);
            }
            host.appendChild(card);
          });
        });
      }
      function renderSquarePresets() {
        const grid = document.getElementById('sq-preset-grid'); grid.textContent = '';
        SQUARE_PRESETS.forEach(pr => {
          const btn = document.createElement('button'); btn.type = 'button';
          const on = skin.lightSquare === pr.lightSquare && skin.darkSquare === pr.darkSquare && (skin.squareTexture || 'flat') === (pr.squareTexture || 'flat');
          btn.className = 'p-2 rounded-[6px] border text-left ' + (on ? 'border-[#c8a96e] bg-[#c8a96e]/15' : 'border-[#ebe4d6]/14 bg-[#171a20]');
          const row = document.createElement('div'); row.className = 'grid grid-cols-4 h-5 rounded overflow-hidden mb-1.5 border border-[#ebe4d6]/14';
          for (let i = 0; i < 4; i++) {
            const c = document.createElement('div');
            const isL = i % 2 === 0;
            c.style.backgroundColor = hexRgba(isL ? pr.lightSquare : pr.darkSquare, pr.squareOpacity != null ? pr.squareOpacity : 1);
            const tex = sqTexImg(pr.squareTexture, isL);
            if (tex) { c.style.backgroundImage = tex; if (pr.squareTexture === 'dots') c.style.backgroundSize = '5px 5px'; }
            row.appendChild(c);
          }
          const nm = document.createElement('div'); nm.className = 'text-[10.5px] font-medium truncate'; nm.textContent = pr.name;
          btn.appendChild(row); btn.appendChild(nm);
          btn.onclick = () => {
            skin = Object.assign({}, skin, SQUARE_ONLY_DEFAULTS, {
              lightSquare:pr.lightSquare, darkSquare:pr.darkSquare,
              lastMoveLightColor:pr.lastMoveLightColor || SQUARE_ONLY_DEFAULTS.lastMoveLightColor,
              lastMoveDarkColor:pr.lastMoveDarkColor || SQUARE_ONLY_DEFAULTS.lastMoveDarkColor,
              selectedSquareColor:pr.selectedSquareColor || SQUARE_ONLY_DEFAULTS.selectedSquareColor,
              checkSquareColor:pr.checkSquareColor || SQUARE_ONLY_DEFAULTS.checkSquareColor,
              legalHintColor:pr.legalHintColor || SQUARE_ONLY_DEFAULTS.legalHintColor,
              squareTexture:pr.squareTexture || 'flat',
              squareOpacity:pr.squareOpacity != null ? pr.squareOpacity : 1,
              squareRadius:pr.squareRadius != null ? pr.squareRadius : 0,
              squareGap:pr.squareGap != null ? pr.squareGap : 0
            });
            saveStore('wc_sa_skin', skin); syncSkinInputs(); renderAll();
          };
          grid.appendChild(btn);
        });
        const saved = document.getElementById('sq-saved-list'); saved.textContent = '';
        squarePresets.forEach(pr => {
          const row = document.createElement('div'); row.className = 'flex items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 px-2.5 py-2';
          const nm = document.createElement('span'); nm.className = 'truncate'; nm.textContent = pr.name;
          const btns = document.createElement('div'); btns.className = 'flex gap-1 shrink-0';
          const ap = document.createElement('button'); ap.type = 'button'; ap.className = 'px-2 py-1 rounded bg-[#c8a96e]/30 text-[10px]'; ap.textContent = 'Áp';
          ap.onclick = () => { skin = Object.assign({}, skin, pr.squares); saveStore('wc_sa_skin', skin); syncSkinInputs(); renderAll(); };
          const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'px-2 py-1 rounded bg-rose-500/20 text-rose-200 text-[10px]'; dl.textContent = 'Xóa';
          dl.onclick = () => { squarePresets = squarePresets.filter(x => x.id !== pr.id); idb.putLib('squarePresets', squarePresets); renderSquarePresets(); };
          btns.appendChild(ap); btns.appendChild(dl); row.appendChild(nm); row.appendChild(btns); saved.appendChild(row);
        });
      }

      function renderSkinPresets() {
        const list = document.getElementById('skin-saved-list'); list.textContent = '';
        skinPresets.forEach(pr => {
          const row = document.createElement('div'); row.className = 'flex items-center justify-between gap-2 rounded-[6px] bg-[#171a20] border border-[#ebe4d6]/14 px-2.5 py-2';
          const nm = document.createElement('span'); nm.className = 'truncate'; nm.textContent = pr.name;
          const btns = document.createElement('div'); btns.className = 'flex gap-1 shrink-0';
          const ap = document.createElement('button'); ap.type = 'button'; ap.className = 'px-2 py-1 rounded bg-[#c8a96e]/30 text-[10px]'; ap.textContent = 'Áp';
          ap.onclick = () => { skin = Object.assign({}, DEFAULT_SKIN, pr.skin); saveStore('wc_sa_skin', skin); syncSkinInputs(); renderAll(); };
          const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'px-2 py-1 rounded bg-rose-500/20 text-rose-200 text-[10px]'; dl.textContent = 'Xóa';
          dl.onclick = () => { skinPresets = skinPresets.filter(x => x.id !== pr.id); idb.putLib('skinPresets', skinPresets); renderSkinPresets(); };
          btns.appendChild(ap); btns.appendChild(dl); row.appendChild(nm); row.appendChild(btns); list.appendChild(row);
        });
        renderSquarePresets();
        renderPageBgPresets();
        renderPieceManager();
      }

      function syncSkinInputs() {
        document.getElementById('pick-light').value = skin.lightSquare;
        document.getElementById('pick-dark').value = skin.darkSquare;
        document.getElementById('pick-lm-light').value = skin.lastMoveLightColor || '#c8a96e';
        document.getElementById('pick-lm-dark').value = skin.lastMoveDarkColor || '#b89448';
        document.getElementById('pick-sel').value = skin.selectedSquareColor || '#c8a96e';
        document.getElementById('pick-check').value = skin.checkSquareColor || '#e11d48';
        document.getElementById('pick-hint').value = skin.legalHintColor || '#c8a96e';
        document.getElementById('pick-coord').value = skin.coordColor || '#f1f5f9';
        const op = skin.squareOpacity != null ? skin.squareOpacity : 1;
        document.getElementById('sq-op').value = op; document.getElementById('sq-op-val').textContent = Math.round(op * 100);
        const rad = skin.squareRadius != null ? skin.squareRadius : 0;
        document.getElementById('sq-rad').value = rad; document.getElementById('sq-rad-val').textContent = rad;
        const gap = skin.squareGap != null ? skin.squareGap : 0;
        document.getElementById('sq-gap').value = gap; document.getElementById('sq-gap-val').textContent = gap;
        document.getElementById('sq-texture').value = skin.squareTexture || 'flat';
        document.getElementById('sq-coord-mode').value = skin.coordMode || 'inside';
        const tint = skin.squareImageTint != null ? skin.squareImageTint : 0.25;
        document.getElementById('sq-tint').value = tint; document.getElementById('sq-tint-val').textContent = Math.round(tint * 100);
        document.getElementById('sk-board-bcolor').value = skin.boardBorderColor || '#3b425c';
        document.getElementById('sk-board-bw').value = skin.boardBorderWidth != null ? skin.boardBorderWidth : 1;
        document.getElementById('sk-board-bw-val').textContent = skin.boardBorderWidth != null ? skin.boardBorderWidth : 1;
        document.getElementById('sk-board-rad').value = skin.boardRadius != null ? skin.boardRadius : 12;
        document.getElementById('sk-board-rad-val').textContent = skin.boardRadius != null ? skin.boardRadius : 12;
        document.getElementById('sk-frame-bgc').value = skin.frameBgColor || '#171a20';
        document.getElementById('sk-frame-bc').value = skin.frameBorderColor || '#2a334d';
        document.getElementById('sk-frame-bw').value = skin.frameBorderWidth != null ? skin.frameBorderWidth : 1;
        document.getElementById('sk-frame-bw-val').textContent = skin.frameBorderWidth != null ? skin.frameBorderWidth : 1;
        document.getElementById('sk-frame-op').value = skin.frameBgOpacity != null ? skin.frameBgOpacity : 0.28;
        document.getElementById('sk-frame-op-val').textContent = Math.round((skin.frameBgOpacity != null ? skin.frameBgOpacity : 0.28) * 100);
        // Page Bg inputs
        document.getElementById('pg-color').value = pageBg.color || '#111317';
        document.getElementById('pg-auto').checked = Boolean(pageBg.autoByWaifu);
        document.getElementById('page-lock-note').classList.toggle('hidden', !(pageBg.autoByWaifu && pageBg.lockedManual));
        document.getElementById('pg-tone-toggle').textContent = 'Phủ: ' + (pageBg.overlayTone === 'light' ? 'Sáng' : 'Tối');
        document.getElementById('pg-op').value = pageBg.opacity != null ? pageBg.opacity : 0.85;
        document.getElementById('pg-op-val').textContent = Math.round((pageBg.opacity != null ? pageBg.opacity : 0.85) * 100);
        document.getElementById('pg-blur').value = pageBg.blur || 0;
        document.getElementById('pg-blur-val').textContent = pageBg.blur || 0;
        document.getElementById('pg-ov').value = pageBg.overlayOpacity != null ? pageBg.overlayOpacity : 0.25;
        document.getElementById('pg-ov-val').textContent = Math.round((pageBg.overlayOpacity != null ? pageBg.overlayOpacity : 0.25) * 100);
        renderSquarePresets();
        renderPageBgPresets();
        renderPieceManager();
      }

      function renderRoster() {
        const list = document.getElementById('roster-list'); list.textContent = '';
        waifus.forEach(w => {
          const st = getStat(w.id), p = getProg(w.id);
          const card = document.createElement('div');
          card.className = 'rounded-[6px] p-3 border flex flex-col gap-2.5 ' + (w.id === activeId ? 'bg-[#c8a96e]/15 border-[#c8a96e]' : 'bg-[#111317] border-[#ebe4d6]/14');
          const top = document.createElement('div'); top.className = 'flex items-center gap-3 cursor-pointer';
          const img = document.createElement('img'); img.src = resolveUrl(w.avatar) || ''; img.className = 'w-12 h-12 rounded-[6px] object-cover bg-[#171a20] shrink-0';
          const info = document.createElement('div'); info.className = 'min-w-0 flex-1';
          const nm = document.createElement('div'); nm.className = 'font-bold text-sm truncate'; nm.textContent = w.name;
          const meta = document.createElement('div'); meta.className = 'text-[11px] text-[#c8a96e] font-mono'; meta.textContent = 'ELO ' + w.elo + ' · ' + w.role;
          const sub = document.createElement('div'); sub.className = 'text-[10px] text-[#9a958b]'; sub.textContent = 'T ' + st.wins + ' / H ' + st.draws + ' / B ' + st.losses + ' · ' + p.affection + ' điểm';
          info.appendChild(nm); info.appendChild(meta); info.appendChild(sub); top.appendChild(img); top.appendChild(info);
          top.onclick = () => { activeId = w.id; localStorage.setItem('wc_sa_active', activeId); document.getElementById('roster-modal').classList.add('hidden'); startNewGame(); };
          card.appendChild(top);

          const ctrl = document.createElement('div'); ctrl.className = 'flex flex-wrap items-center justify-between gap-2 border-t border-[#ebe4d6]/14 pt-2 text-[10.5px]';
          const lockSel = document.createElement('select');
          lockSel.className = 'rounded bg-[#171a20] border border-[#ebe4d6]/18 px-2 py-1 text-[10.5px]';
          [{v:'',l:'Route: Mở'},{v:'1',l:'Khóa Mốc 1'},{v:'2',l:'Khóa Mốc 2'},{v:'3',l:'Khóa Mốc 3'},{v:'4',l:'Khóa Mốc 4'},{v:'5',l:'Khóa Mốc 5'}].forEach(o => {
            const opt = document.createElement('option'); opt.value = o.v; opt.textContent = o.l;
            if (String(p.lockedRouteLevel || '') === o.v) opt.selected = true;
            lockSel.appendChild(opt);
          });
          lockSel.onchange = () => {
            const pr = getProg(w.id);
            pr.lockedRouteLevel = lockSel.value ? Number(lockSel.value) : null;
            progress[w.id] = pr; saveStore('wc_sa_progress', progress);
            renderAll();
          };
          ctrl.appendChild(lockSel);

          const resetWrap = document.createElement('div'); resetWrap.className = 'flex items-center gap-1';
          if (resetConfirmId === w.id) {
            const fullChk = document.createElement('input'); fullChk.type = 'checkbox'; fullChk.id = 'rst-full-' + w.id;
            const fullLbl = document.createElement('label'); fullLbl.className = 'text-[10px] text-slate-300 flex items-center gap-1';
            fullLbl.appendChild(fullChk); fullLbl.appendChild(document.createTextNode('Xóa log'));
            const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'px-2 py-1 rounded bg-rose-600 text-white'; ok.textContent = 'Xác nhận';
            ok.onclick = () => {
              if (thinking) { showNotice('roster-notice', 'Hãy đợi hoặc nhấn Hủy AI trước khi reset tình cảm.', true); return; }
              const pr = getProg(w.id);
              pr.affection = 0; pr.unlockedLevels = [1];
              pr.fracturedState = null; pr.tauntStreak = 0; pr.blunderStreak = 0;
              if (fullChk.checked) { pr.unlockedEvents = []; pr.eventLog = []; }
              progress[w.id] = pr; saveStore('wc_sa_progress', progress);
              resetConfirmId = null;
              showNotice('roster-notice', 'Đã reset tình cảm và gỡ rạn nứt của ' + w.name + '.', false);
              renderRoster(); renderAll();
            };
            const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'px-1.5 py-1 rounded bg-white/10 text-slate-300'; cancel.textContent = 'Hủy';
            cancel.onclick = () => { resetConfirmId = null; renderRoster(); };
            resetWrap.appendChild(fullLbl); resetWrap.appendChild(ok); resetWrap.appendChild(cancel);
          } else {
            const rst = document.createElement('button'); rst.type = 'button'; rst.className = 'px-2 py-1 rounded bg-rose-500/15 border border-rose-400/35 text-rose-200'; rst.textContent = 'Reset tình cảm';
            rst.onclick = () => {
              if (thinking) { showNotice('roster-notice', 'Đang suy nghĩ nước đi — tạm khóa Reset tình cảm.', true); return; }
              resetConfirmId = w.id; renderRoster();
            };
            resetWrap.appendChild(rst);
          }
          ctrl.appendChild(resetWrap);
          card.appendChild(ctrl);
          list.appendChild(card);
        });
      }

      // Wire events
      const openSetup = () => { setupSide = sidePref; setupDiff = difficulty; setupWaifuId = activeId; renderSetupModal(); document.getElementById('setup-modal').classList.remove('hidden'); };
      const openBorder = () => { document.getElementById('border-notice').classList.add('hidden'); renderBorderModal(); document.getElementById('border-modal').classList.remove('hidden'); };
      const openSkin = (startTab) => {
        document.getElementById('skin-notice').classList.add('hidden');
        syncSkinInputs(); renderSkinPresets();
        const modal = document.getElementById('skin-modal');
        modal.classList.remove('hidden');
        if (startTab) {
          const btn = document.querySelector('.skin-tab-btn[data-skin-tab="' + startTab + '"]');
          if (btn) btn.click();
        }
      };
      const openRoster = () => { resetConfirmId = null; document.getElementById('roster-notice').classList.add('hidden'); renderRoster(); document.getElementById('roster-modal').classList.remove('hidden'); };
      const openReview = () => { revIdx = Math.max(0, moveReviewEntries.length - 1); recordAch(s => { s.reviewsOpened++; }); renderGameReviewModal(); document.getElementById('review-modal').classList.remove('hidden'); };

      document.getElementById('btn-setup').onclick = openSetup; document.getElementById('d-setup').onclick = openSetup; document.getElementById('m-setup').onclick = openSetup;
      document.getElementById('setup-close').onclick = () => document.getElementById('setup-modal').classList.add('hidden');
      document.querySelectorAll('.setup-side-btn').forEach(b => b.onclick = () => { setupSide = b.dataset.setupSide; renderSetupModal(); });
      document.querySelectorAll('.setup-diff-btn').forEach(b => b.onclick = () => { setupDiff = b.dataset.setupDiff; renderSetupModal(); });
      document.getElementById('setup-random-waifu').onclick = () => {
        const pool = waifus.filter(w => w.id !== setupWaifuId);
        const pick = (pool.length ? pool : waifus)[Math.floor(Math.random() * (pool.length ? pool.length : waifus.length))];
        setupWaifuId = pick.id; renderSetupModal();
      };
      document.getElementById('setup-start').onclick = () => {
        sidePref = setupSide; difficulty = setupDiff; activeId = setupWaifuId;
        localStorage.setItem('wc_sa_diff', difficulty); localStorage.setItem('wc_sa_active', activeId);
        document.getElementById('setup-modal').classList.add('hidden');
        startNewGame(sidePref);
      };

      document.getElementById('btn-skip-wait').onclick = skipAiWait;
      document.getElementById('btn-cancel-ai').onclick = cancelAiSearch;
      document.querySelectorAll('.pace-btn').forEach(b => b.onclick = () => {
        aiPaceMode = PACE_CFG[b.dataset.pace] ? b.dataset.pace : 'normal';
        localStorage.setItem('wc_sa_pace', aiPaceMode);
        renderAll();
      });
      document.getElementById('btn-open-review').onclick = openReview;
      document.getElementById('go-review').onclick = () => { document.getElementById('gameover-modal').classList.add('hidden'); openReview(); };
      document.getElementById('review-close').onclick = () => document.getElementById('review-modal').classList.add('hidden');
      document.getElementById('rev-prev').onclick = () => { if (revIdx > 0) { revIdx--; renderGameReviewModal(); } };
      document.getElementById('rev-next').onclick = () => { if (revIdx < moveReviewEntries.length - 1) { revIdx++; renderGameReviewModal(); } };
      document.querySelectorAll('.rev-filter-btn').forEach(b => b.onclick = () => { revFilter = b.dataset.revFilter; renderGameReviewModal(); });
      document.querySelectorAll('.an-depth-btn').forEach(b => b.onclick = () => {
        analysisDepth = Number(b.dataset.anDepth) || 2;
        saveStore('wc_sa_an_depth', analysisDepth);
        computeHint(); renderAll();
      });

      document.getElementById('btn-border').onclick = openBorder; document.getElementById('d-avatar-btn').onclick = openBorder; document.getElementById('m-avatar-btn').onclick = openBorder;
      document.getElementById('border-close').onclick = () => document.getElementById('border-modal').classList.add('hidden');
      document.getElementById('border-suggest-txt').onclick = () => {
        const w = getActive(), txt = ((w.borderStyle || '') + ' ' + (w.role || '') + ' ' + (w.personality || '')).toLowerCase();
        let best = ELO_BORDERS.find(p => txt.includes(p.id)) || ELO_BORDERS.find(p => p.kw.some(k => txt.includes(k))) || getBorderForElo(w.elo);
        const cur = getBorderCfg(w);
        borderByWaifu[w.id] = Object.assign({}, best.cfg, { frameImage: cur.frameImage, frameScale: cur.frameScale, frameOffsetX: cur.frameOffsetX, frameOffsetY: cur.frameOffsetY });
        idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll();
      };
      document.getElementById('border-frame-upload').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        const data = await readDataFile(f, 'border-notice');
        const w = getActive(), ref = await idb.putMedia('border-frame-' + w.id + '-' + Date.now(), data);
        const cur = getBorderCfg(w); cur.frameImage = ref;
        borderByWaifu[w.id] = cur; idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll();
      };
      document.getElementById('border-clear-frame').onclick = () => {
        const w = getActive(), cur = getBorderCfg(w); cur.frameImage = '';
        borderByWaifu[w.id] = cur; idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll();
      };
      ['b-color','b-width','b-style','b-scale','b-ox','b-oy'].forEach(id => {
        document.getElementById(id).oninput = () => {
          const w = getActive(), cur = getBorderCfg(w);
          cur.color = document.getElementById('b-color').value; cur.width = Number(document.getElementById('b-width').value);
          cur.style = document.getElementById('b-style').value; cur.frameScale = Number(document.getElementById('b-scale').value);
          cur.frameOffsetX = Number(document.getElementById('b-ox').value); cur.frameOffsetY = Number(document.getElementById('b-oy').value);
          borderByWaifu[w.id] = cur; idb.putLib('borderByWaifu', borderByWaifu); renderBorderModal(); renderAll();
        };
      });
      document.getElementById('border-preset-save').onclick = () => {
        const nm = document.getElementById('border-preset-name').value.trim(); if (!nm) return;
        borderPresets.unshift({ id:'bp-' + Date.now(), name:nm, config:getBorderCfg(getActive()) });
        idb.putLib('borderPresets', borderPresets); document.getElementById('border-preset-name').value = ''; renderBorderModal();
      };

      document.getElementById('btn-skin').onclick = () => openSkin();
      document.getElementById('btn-back-lobby').onclick = () => { viewMode = 'lobby'; syncViewMode(); };
      document.getElementById('lobby-btn-bg').onclick = () => openSkin('page');
      document.querySelectorAll('[data-lobby-tab]').forEach(b => b.onclick = () => { lobbyTab = b.dataset.lobbyTab; renderLobby(); });
      document.getElementById('lobby-random-btn').onclick = () => {
        const pool = waifus.filter(w => w.id !== activeId);
        const pick = (pool.length ? pool : waifus)[Math.floor(Math.random() * (pool.length ? pool.length : waifus.length))];
        activeId = pick.id; localStorage.setItem('wc_sa_active', activeId); renderLobbyPlay();
      };
      document.querySelectorAll('.lobby-side-btn').forEach(b => b.onclick = () => { sidePref = b.dataset.lobbySide; renderLobbyPlay(); });
      document.querySelectorAll('.lobby-diff-btn').forEach(b => b.onclick = () => { difficulty = b.dataset.lobbyDiff; localStorage.setItem('wc_sa_diff', difficulty); renderLobbyPlay(); });
      document.getElementById('lobby-enter-board').onclick = () => { viewMode = 'game'; syncViewMode(); startNewGame(sidePref); };
      document.getElementById('lp-save-btn').onclick = () => {
        playerProfile.name = (document.getElementById('lp-name').value || '').trim() || 'Kỳ thủ ẩn danh';
        playerProfile.age = (document.getElementById('lp-age').value || '').trim();
        playerProfile.title = (document.getElementById('lp-title').value || '').trim();
        playerProfile.bio = (document.getElementById('lp-bio').value || '').trim();
        idb.putLib('playerProfile', playerProfile).catch(()=>{});
        try { localStorage.setItem('wc_sa_profile', JSON.stringify(playerProfile)); } catch {}
        recordAch(s => { s.profileEdited++; });
        showToast('Đã lưu hồ sơ', playerProfile.name);
        renderLobbyProfile();
      };
      document.getElementById('lp-avatar-input').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = async () => {
          const ref = await idb.putMedia('player-avatar-' + Date.now(), String(r.result || ''));
          playerProfile.avatar = ref;
          idb.putLib('playerProfile', playerProfile).catch(()=>{});
          renderLobbyProfile();
        };
        r.readAsDataURL(f);
        e.target.value = '';
      };
      document.getElementById('lc-new-btn').onclick = openRoster;
      document.getElementById('lc-import-txt').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        handleTxtValidation(await f.text(), f.name);
        recordAch(s => { s.txtImported++; });
        renderLobbyCharacters(); e.target.value = '';
      };
      document.getElementById('lc-sample-txt').onclick = () => {
        const blob = new Blob([SA_SAMPLE_TXT], { type:'text/plain;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mau-waifu-co-vua.txt'; a.click();
      };
      document.querySelectorAll('.ach-status-btn').forEach(b => b.onclick = () => { achStatusFilter = b.dataset.achStatus; achPage = 1; renderLobbyAchievements(); });
      document.getElementById('ach-cat-select').onchange = (e) => { achCatFilter = e.target.value; achPage = 1; renderLobbyAchievements(); };
      document.getElementById('ach-search').oninput = (e) => { achQuery = e.target.value; achPage = 1; renderLobbyAchievements(); };
      document.getElementById('ach-prev').onclick = () => { if (achPage > 1) { achPage--; renderLobbyAchievements(); } };
      document.getElementById('ach-next').onclick = () => { achPage++; renderLobbyAchievements(); };
      document.getElementById('skin-close').onclick = () => document.getElementById('skin-modal').classList.add('hidden');
      document.querySelectorAll('.skin-tab-btn').forEach(btn => {
        btn.onclick = () => {
          const tab = btn.dataset.skinTab;
          document.getElementById('skin-modal').classList.toggle('is-page-tab', tab === 'page');
          document.querySelectorAll('.skin-tab-btn').forEach(b => b.className = 'skin-tab-btn px-3 py-1.5 rounded-[6px] ' + (b.dataset.skinTab === tab ? 'bg-[#c8a96e] text-[#111317]' : 'bg-white/5 text-slate-300'));
          ['board','frame','page','squares','pieces','backup'].forEach(t => document.getElementById('skin-pane-' + t).classList.toggle('hidden', t !== tab));
          if (tab === 'pieces') renderPieceManager();
        };
      });
      const saveSkin = () => { saveStore('wc_sa_skin', skin); renderAll(); };
      const savePg = () => { saveStore('wc_sa_page_bg', pageBg); renderAll(); };
      document.getElementById('pick-light').oninput = (e) => { skin.lightSquare = e.target.value; saveSkin(); };
      document.getElementById('pick-dark').oninput = (e) => { skin.darkSquare = e.target.value; saveSkin(); };
      document.getElementById('pick-lm-light').oninput = (e) => { skin.lastMoveLightColor = e.target.value; saveSkin(); };
      document.getElementById('pick-lm-dark').oninput = (e) => { skin.lastMoveDarkColor = e.target.value; saveSkin(); };
      document.getElementById('pick-sel').oninput = (e) => { skin.selectedSquareColor = e.target.value; saveSkin(); };
      document.getElementById('pick-check').oninput = (e) => { skin.checkSquareColor = e.target.value; saveSkin(); };
      document.getElementById('pick-hint').oninput = (e) => { skin.legalHintColor = e.target.value; saveSkin(); };
      document.getElementById('pick-coord').oninput = (e) => { skin.coordColor = e.target.value; saveSkin(); };
      document.getElementById('btn-coord-auto').onclick = () => { skin.coordColor = ''; saveSkin(); };
      document.getElementById('sq-op').oninput = (e) => { skin.squareOpacity = Number(e.target.value); document.getElementById('sq-op-val').textContent = Math.round(skin.squareOpacity * 100); saveSkin(); };
      document.getElementById('sq-rad').oninput = (e) => { skin.squareRadius = Number(e.target.value); document.getElementById('sq-rad-val').textContent = e.target.value; saveSkin(); };
      document.getElementById('sq-gap').oninput = (e) => { skin.squareGap = Number(e.target.value); document.getElementById('sq-gap-val').textContent = e.target.value; saveSkin(); };
      document.getElementById('sq-texture').onchange = (e) => { skin.squareTexture = e.target.value; saveSkin(); };
      document.getElementById('sq-coord-mode').onchange = (e) => { skin.coordMode = e.target.value; saveSkin(); };
      document.getElementById('sq-tint').oninput = (e) => { skin.squareImageTint = Number(e.target.value); document.getElementById('sq-tint-val').textContent = Math.round(skin.squareImageTint * 100); saveSkin(); };
      document.getElementById('sq-light-upload').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; skin.lightSquareImage = await idb.putMedia('sq-light-' + Date.now(), await readDataFile(f, 'skin-notice')); saveSkin(); };
      document.getElementById('sq-light-clear').onclick = () => { skin.lightSquareImage = ''; saveSkin(); };
      document.getElementById('sq-dark-upload').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; skin.darkSquareImage = await idb.putMedia('sq-dark-' + Date.now(), await readDataFile(f, 'skin-notice')); saveSkin(); };
      document.getElementById('sq-dark-clear').onclick = () => { skin.darkSquareImage = ''; saveSkin(); };
      document.getElementById('sq-reset-only').onclick = () => { skin = Object.assign({}, skin, SQUARE_ONLY_DEFAULTS); syncSkinInputs(); saveSkin(); showNotice('skin-notice', 'Đã đặt lại ô cờ (giữ nguyên nền bàn & quân cờ).', false); };
      document.getElementById('sq-preset-save').onclick = () => {
        const nm = document.getElementById('sq-preset-name').value.trim(); if (!nm) return;
        const sq = {};
        Object.keys(SQUARE_ONLY_DEFAULTS).forEach(k => { sq[k] = skin[k] !== undefined ? skin[k] : SQUARE_ONLY_DEFAULTS[k]; });
        squarePresets.unshift({ id:'sqp-' + Date.now(), name:nm, squares:sq });
        idb.putLib('squarePresets', squarePresets); document.getElementById('sq-preset-name').value = ''; renderSquarePresets();
      };
      // Page Bg controls (live instant preview + IndexedDB persistence + explicit error logging)
      document.getElementById('pg-color').oninput = (e) => {
        if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
        pageBg.color = e.target.value; pageBg.gradient = ''; pageBg.image = ''; pageBg.presetId = 'manual'; pageBg.lockedManual = true;
        syncSkinInputs(); savePg();
      };
      document.getElementById('pg-auto').onchange = (e) => { pageBg.autoByWaifu = Boolean(e.target.checked); if (pageBg.autoByWaifu) pageBg.lockedManual = false; syncSkinInputs(); savePg(); };
      document.getElementById('pg-img-upload').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        try {
          if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
          if (window.URL && URL.createObjectURL) { pageBgPreviewObjUrl = URL.createObjectURL(f); renderAll(); }
          const dataUrl = await readDataFile(f, 'skin-notice');
          if (!dataUrl) throw new Error('Không đọc được nội dung tệp ảnh.');
          pageBg.image = await idb.putMedia('page-bg-' + Date.now(), dataUrl);
          if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
          pageBg.presetId = 'custom'; pageBg.lockedManual = true;
          syncSkinInputs(); savePg();
          showNotice('skin-notice', 'Đã áp dụng hình nền trang và lưu vào IndexedDB.', false);
        } catch (err) {
          console.error('[PageBg Upload]', err);
          if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
          renderAll();
          showNotice('skin-notice', 'Lỗi tải ảnh nền: ' + (err && err.message ? err.message : 'Không xác định'), true);
        }
      };
      document.getElementById('pg-img-clear').onclick = () => {
        if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
        pageBg.image = ''; savePg();
      };
      document.getElementById('pg-tone-toggle').onclick = () => { pageBg.overlayTone = pageBg.overlayTone === 'light' ? 'dark' : 'light'; syncSkinInputs(); savePg(); };
      document.getElementById('pg-op').oninput = (e) => { pageBg.opacity = Number(e.target.value); document.getElementById('pg-op-val').textContent = Math.round(pageBg.opacity * 100); savePg(); };
      document.getElementById('pg-blur').oninput = (e) => { pageBg.blur = Number(e.target.value); document.getElementById('pg-blur-val').textContent = e.target.value; savePg(); };
      document.getElementById('pg-ov').oninput = (e) => { pageBg.overlayOpacity = Number(e.target.value); document.getElementById('pg-ov-val').textContent = Math.round(pageBg.overlayOpacity * 100); savePg(); };
      document.getElementById('pg-reset').onclick = () => {
        if (pageBgPreviewObjUrl) { URL.revokeObjectURL(pageBgPreviewObjUrl); pageBgPreviewObjUrl = null; }
        pageBg = JSON.parse(JSON.stringify(DEFAULT_PAGE_BG)); syncSkinInputs(); savePg();
      };

      document.getElementById('sk-board-bcolor').oninput = (e) => { skin.boardBorderColor = e.target.value; saveSkin(); };
      document.getElementById('sk-board-bw').oninput = (e) => { skin.boardBorderWidth = Number(e.target.value); document.getElementById('sk-board-bw-val').textContent = e.target.value; saveSkin(); };
      document.getElementById('sk-board-rad').oninput = (e) => { skin.boardRadius = Number(e.target.value); document.getElementById('sk-board-rad-val').textContent = e.target.value; saveSkin(); };
      document.getElementById('sk-frame-bgc').oninput = (e) => { skin.frameBgColor = e.target.value; saveSkin(); };
      document.getElementById('sk-frame-bc').oninput = (e) => { skin.frameBorderColor = e.target.value; saveSkin(); };
      document.getElementById('sk-frame-bw').oninput = (e) => { skin.frameBorderWidth = Number(e.target.value); document.getElementById('sk-frame-bw-val').textContent = e.target.value; saveSkin(); };
      document.getElementById('sk-frame-op').oninput = (e) => { skin.frameBgOpacity = Number(e.target.value); document.getElementById('sk-frame-op-val').textContent = Math.round(Number(e.target.value) * 100); saveSkin(); };
      document.getElementById('bg-upload').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; skin.boardImage = await idb.putMedia('board-bg-' + Date.now(), await readDataFile(f, 'skin-notice')); saveSkin(); };
      document.getElementById('bg-clear').onclick = () => { skin.boardImage = ''; saveSkin(); };
      document.getElementById('board-border-upload').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; skin.boardBorderImage = await idb.putMedia('board-border-' + Date.now(), await readDataFile(f, 'skin-notice')); saveSkin(); };
      document.getElementById('board-border-clear').onclick = () => { skin.boardBorderImage = ''; saveSkin(); };
      document.getElementById('frame-bg-upload').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; skin.frameBgImage = await idb.putMedia('frame-bg-' + Date.now(), await readDataFile(f, 'skin-notice')); saveSkin(); };
      document.getElementById('frame-bg-clear').onclick = () => { skin.frameBgImage = ''; saveSkin(); };
      document.getElementById('single-piece-upload').onchange = async (e) => {
        const f = e.target.files && e.target.files[0]; e.target.value = '';
        if (!f || !singlePieceTarget) return;
        skin.customPieces[singlePieceTarget] = await idb.putMedia('piece-' + singlePieceTarget + '-' + Date.now(), await readDataFile(f, 'skin-notice'));
        const doneCode = singlePieceTarget; singlePieceTarget = null;
        renderPieceManager(); saveSkin(); showNotice('skin-notice', 'Đã thay skin riêng cho quân ' + doneCode + '.', false);
      };
      document.getElementById('batch-piece-upload').onchange = async (e) => {
        const valid = ['wK','wQ','wR','wB','wN','wP','bK','bQ','bR','bB','bN','bP'];
        let count = 0;
        for (const f of e.target.files) {
          const base = f.name.replace(/\\.[^.]+$/, '');
          const hit = valid.find(v => v.toLowerCase() === base.toLowerCase());
          if (!hit) continue;
          skin.customPieces[hit] = await idb.putMedia('piece-' + hit + '-' + Date.now(), await readDataFile(f, 'skin-notice'));
          count++;
        }
        e.target.value = '';
        renderPieceManager(); saveSkin(); showNotice('skin-notice', 'Đã nạp ' + count + ' quân cờ vào IndexedDB.', false);
      };
      document.getElementById('pieces-reset').onclick = () => { skin.customPieces = {}; renderPieceManager(); saveSkin(); showNotice('skin-notice', 'Đã gỡ hết ảnh riêng (giữ preset vector).', false); };
      document.getElementById('pieces-reset-all').onclick = () => { skin.piecePreset = 'classic'; skin.customPieces = {}; renderPieceManager(); saveSkin(); showNotice('skin-notice', 'Đã đặt lại bộ quân Staunton cổ điển mặc định.', false); };
      document.getElementById('piece-preset-save').onclick = () => {
        const inp = document.getElementById('piece-preset-name');
        const nm = inp.value.trim() || ('Bộ quân ' + (piecePresets.length + 1));
        piecePresets.unshift({ id:'pp-' + Date.now(), name:nm, piecePreset:skin.piecePreset || 'classic', customPieces:Object.assign({}, skin.customPieces || {}) });
        idb.putLib('piecePresets', piecePresets); inp.value = ''; renderPieceManager();
        showNotice('skin-notice', 'Đã lưu bộ quân “' + nm + '” vào IndexedDB.', false);
      };
      document.getElementById('skin-preset-save').onclick = () => {
        const nm = document.getElementById('skin-preset-name').value.trim(); if (!nm) return;
        skinPresets.unshift({ id:'sp-' + Date.now(), name:nm, skin:JSON.parse(JSON.stringify(skin)) });
        idb.putLib('skinPresets', skinPresets); document.getElementById('skin-preset-name').value = ''; renderSkinPresets();
      };
      document.getElementById('skin-reset').onclick = () => { skin = JSON.parse(JSON.stringify(DEFAULT_SKIN)); pageBg = JSON.parse(JSON.stringify(DEFAULT_PAGE_BG)); saveStore('wc_sa_page_bg', pageBg); syncSkinInputs(); saveSkin(); };

      document.getElementById('btn-cleanup-orphans').onclick = async () => {
        const refs = new Set();
        const add = (v) => { if (typeof v === 'string' && v.startsWith('idb:')) refs.add(v); };
        waifus.forEach(w => {
          add(w.avatar); add(w.artworkImage);
          if (w.cgImages) Object.values(w.cgImages).forEach(add);
          if (Array.isArray(w.skins)) w.skins.forEach(sk => { add(sk.artworkImage); add(sk.avatarImage); if (sk.cgImages) Object.values(sk.cgImages).forEach(add); });
        });
        add(pageBg && pageBg.image);
        [skin, ...skinPresets.map(p => p.skin)].forEach(sk => {
          if (!sk) return; add(sk.boardImage); add(sk.boardBorderImage); add(sk.frameBgImage);
          add(sk.lightSquareImage); add(sk.darkSquareImage);
          if (sk.customPieces) Object.values(sk.customPieces).forEach(add);
        });
        squarePresets.forEach(p => { if (p && p.squares) { add(p.squares.lightSquareImage); add(p.squares.darkSquareImage); } });
        piecePresets.forEach(p => { if (p && p.customPieces) Object.values(p.customPieces).forEach(add); });
        Object.values(borderByWaifu || {}).forEach(b => add(b && b.frameImage));
        borderPresets.forEach(p => add(p && p.config && p.config.frameImage));
        add(playerProfile && playerProfile.avatar);
        const res = await idb.cleanupOrphans(refs);
        const kb = (res.freedBytes / 1024).toFixed(1);
        showNotice('skin-notice', 'Đã dọn ' + res.orphanCount + '/' + res.totalKeys + ' file mồ côi (~' + kb + ' KB).', false);
      };

      document.getElementById('btn-export-json').onclick = async () => {
        const media = await idb.dumpMedia();
        recordAch(s => { s.backupsExported++; });
        const blob = new Blob([JSON.stringify({ version:2, waifus, stats, sessionStats, progress, skin, pageBg, aiPaceMode, analysisDepth, borderByWaifu, borderPresets, skinPresets, squarePresets, piecePresets, playerProfile, achievements:achState, media }, null, 2)], { type:'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'co-vua-waifu-backup.json'; a.click();
      };
      document.getElementById('import-json-input').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          await idb.loadAllMedia(data.media || {});
          if (Array.isArray(data.waifus) && data.waifus.length) { waifus = data.waifus; saveStore('wc_sa_waifus', waifus); }
          if (data.stats) { stats = data.stats; saveStore('wc_sa_stats', stats); }
          if (data.sessionStats) { sessionStats = data.sessionStats; saveStore('wc_sa_session_stats', sessionStats); }
          if (data.progress) { progress = data.progress; saveStore('wc_sa_progress', progress); }
          if (data.skin) { skin = Object.assign({}, DEFAULT_SKIN, data.skin); saveStore('wc_sa_skin', skin); }
          if (data.pageBg) { pageBg = Object.assign({}, DEFAULT_PAGE_BG, data.pageBg); saveStore('wc_sa_page_bg', pageBg); }
          if (data.aiPaceMode && PACE_CFG[data.aiPaceMode]) { aiPaceMode = data.aiPaceMode; localStorage.setItem('wc_sa_pace', aiPaceMode); }
          if (data.analysisDepth) { analysisDepth = Number(data.analysisDepth) || 2; saveStore('wc_sa_an_depth', analysisDepth); }
          if (data.borderByWaifu) { borderByWaifu = data.borderByWaifu; await idb.putLib('borderByWaifu', borderByWaifu); }
          if (Array.isArray(data.borderPresets)) { borderPresets = data.borderPresets; await idb.putLib('borderPresets', borderPresets); }
          if (Array.isArray(data.skinPresets)) { skinPresets = data.skinPresets; await idb.putLib('skinPresets', skinPresets); }
          if (Array.isArray(data.squarePresets)) { squarePresets = data.squarePresets; await idb.putLib('squarePresets', squarePresets); }
          if (Array.isArray(data.piecePresets)) { piecePresets = data.piecePresets; await idb.putLib('piecePresets', piecePresets); }
          if (data.playerProfile) { playerProfile = Object.assign({}, SA_DEFAULT_PROFILE, data.playerProfile); await idb.putLib('playerProfile', playerProfile); }
          if (data.achievements && data.achievements.stats) {
            achState = { unlocked:data.achievements.unlocked || {}, stats:Object.assign({}, SA_DEFAULT_ACH_STATS, data.achievements.stats) };
            await idb.putLib('achievements', achState);
          }
          syncSkinInputs(); renderSkinPresets(); renderAll(); if (viewMode === 'lobby') renderLobby(); else startNewGame();
          showNotice('skin-notice', 'Đã khôi phục toàn bộ sao lưu JSON v2!', false);
        } catch { showNotice('skin-notice', 'File JSON không hợp lệ.', true); }
      };

      document.getElementById('btn-flip').onclick = () => { flipped = !flipped; renderAll(); };
      document.getElementById('btn-mute').onclick = () => { muted = !muted; saveStore('wc_sa_muted', muted); renderAll(); };
      document.getElementById('toggle-analysis').onclick = () => { analysisEnabled = !analysisEnabled; saveStore('wc_sa_analysis', analysisEnabled); renderAll(); };
      document.getElementById('toggle-hint').onclick = () => { hintEnabled = !hintEnabled; saveStore('wc_sa_hint', hintEnabled); renderAll(); };
      document.getElementById('tab-btn-analysis').onclick = () => {
        document.getElementById('tab-analysis').classList.remove('hidden'); document.getElementById('tab-chat').classList.add('hidden');
        document.getElementById('tab-btn-analysis').className = 'py-1.5 rounded-[6px] text-xs font-medium bg-[#c8a96e] text-[#111317]';
        document.getElementById('tab-btn-chat').className = 'py-1.5 rounded-[6px] text-xs font-medium text-[#9a958b] hover:text-white';
      };
      document.getElementById('tab-btn-chat').onclick = () => {
        document.getElementById('tab-chat').classList.remove('hidden'); document.getElementById('tab-analysis').classList.add('hidden');
        document.getElementById('tab-btn-chat').className = 'py-1.5 rounded-[6px] text-xs font-medium bg-[#c8a96e] text-[#111317]';
        document.getElementById('tab-btn-analysis').className = 'py-1.5 rounded-[6px] text-xs font-medium text-[#9a958b] hover:text-white';
      };
      document.getElementById('subtab-chat').onclick = () => {
        document.getElementById('chat-stream').classList.remove('hidden'); document.getElementById('chat-composer').classList.remove('hidden'); document.getElementById('event-log-stream').classList.add('hidden');
      };
      document.getElementById('subtab-log').onclick = () => {
        document.getElementById('event-log-stream').classList.remove('hidden'); document.getElementById('chat-stream').classList.add('hidden'); document.getElementById('chat-composer').classList.add('hidden');
      };
      document.getElementById('btn-open-speech-menu').onclick = () => { openMenuKind = openMenuKind === 'speech' ? null : 'speech'; menuToneFilter = 'all'; menuSearchQuery = ''; document.getElementById('cmp-search').value = ''; renderChatMenuPopover(); };
      document.getElementById('btn-open-action-menu').onclick = () => { openMenuKind = openMenuKind === 'action' ? null : 'action'; menuToneFilter = 'all'; menuSearchQuery = ''; document.getElementById('cmp-search').value = ''; renderChatMenuPopover(); };
      document.getElementById('cmp-close').onclick = () => { openMenuKind = null; renderChatMenuPopover(); };
      document.getElementById('cmp-search').oninput = (e) => { menuSearchQuery = e.target.value; renderChatMenuPopover(); };
      document.getElementById('chat-form').onsubmit = (e) => {
        e.preventDefault(); const inp = document.getElementById('chat-input'); const val = inp.value; handleChat(val, pendingMenuItem && pendingMenuItem.text === val.trim() ? pendingMenuItem : null); inp.value = ''; pendingMenuItem = null;
      };
      // Character detail bindings
      document.getElementById('cd-back-btn').onclick = () => { viewMode = 'lobby'; lobbyTab = 'characters'; syncViewMode(); };
      document.getElementById('cd-play-btn').onclick = () => { const w = getDetailWaifu(); activeId = w.id; localStorage.setItem('wc_sa_active', activeId); viewMode = 'game'; syncViewMode(); startNewGame(sidePref); };
      document.querySelectorAll('[data-cd-tab]').forEach(b => b.onclick = () => { detailTab = b.dataset.cdTab; renderCharacterDetail(); });
      document.getElementById('cd-save-btn').onclick = () => {
        const w = getDetailWaifu();
        w.name = (document.getElementById('cd-name').value || '').trim() || w.name;
        w.role = (document.getElementById('cd-role').value || '').trim();
        w.elo = Math.max(400, Math.min(3000, Number(document.getElementById('cd-elo').value) || 1400));
        w.accentColor = (document.getElementById('cd-accent').value || '').trim() || '#c8a96e';
        w.description = (document.getElementById('cd-desc').value || '').trim();
        saveStore('wc_sa_waifus', waifus); renderCharacterDetail(); showToast('Đã lưu nhân vật', w.name);
      };
      document.getElementById('cd-artwork-input').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        const w = getDetailWaifu(), vis = getEffectiveWaifuVisuals(w);
        const r = new FileReader();
        r.onload = async () => {
          const ref = await idb.putMedia('artwork-' + w.id + '-' + Date.now(), String(r.result || ''));
          if (vis.active && !vis.active.isDefault) vis.active.artworkImage = ref;
          else w.artworkImage = ref;
          saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
        };
        r.readAsDataURL(f); e.target.value = '';
      };
      document.getElementById('cd-artwork-clear').onclick = () => {
        const w = getDetailWaifu(), vis = getEffectiveWaifuVisuals(w);
        if (vis.active && !vis.active.isDefault) vis.active.artworkImage = ''; else w.artworkImage = '';
        saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
      };
      document.getElementById('cd-avatar-input').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        const w = getDetailWaifu();
        const r = new FileReader();
        r.onload = async () => {
          const ref = await idb.putMedia('avatar-' + w.id + '-' + Date.now(), String(r.result || ''));
          w.avatar = ref; saveStore('wc_sa_waifus', waifus); renderCharacterDetail(); renderAll();
        };
        r.readAsDataURL(f); e.target.value = '';
      };
      ['cd-pos-x','cd-pos-y','cd-scale'].forEach(id => {
        document.getElementById(id).oninput = (e) => {
          const w = getDetailWaifu(), vis = getEffectiveWaifuVisuals(w), val = Number(e.target.value);
          if (id === 'cd-pos-x') { if (!vis.active.isDefault) vis.active.artworkPosX = val; else w.artworkPosX = val; }
          if (id === 'cd-pos-y') { if (!vis.active.isDefault) vis.active.artworkPosY = val; else w.artworkPosY = val; }
          if (id === 'cd-scale') { if (!vis.active.isDefault) vis.active.artworkScale = val; else w.artworkScale = val; }
          saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
        };
      });
      document.getElementById('cd-lightbox-btn').onclick = () => {
        const src = document.getElementById('cd-artwork-img').src;
        if (!src) return; document.getElementById('cd-lightbox-img').src = src; document.getElementById('cd-lightbox').classList.remove('hidden');
      };
      document.getElementById('cd-lightbox-close').onclick = () => document.getElementById('cd-lightbox').classList.add('hidden');
      document.getElementById('cd-skin-add').onclick = () => {
        const w = getDetailWaifu(), vis = getEffectiveWaifuVisuals(w);
        const created = { id:'skin-'+Date.now(), name:'Skin mới ' + vis.skins.length, isDefault:false, artworkImage:'', avatarImage:'', accentColor:w.accentColor||'#c8a96e' };
        w.skins = vis.skins.concat([created]); w.activeSkinId = created.id;
        saveStore('wc_sa_waifus', waifus); renderCharacterDetail();
      };
      document.getElementById('cd-export-txt').onclick = () => {
        const w = getDetailWaifu(); const blob = new Blob([formatSimpleWaifuTxt(w)], { type:'text/plain;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (w.name || 'waifu').toLowerCase().replace(/[^a-z0-9]+/gi,'-') + '.txt'; a.click();
      };
      document.getElementById('cd-apply-txt').onclick = () => {
        const w = getDetailWaifu(), parsed = parseWaifuRaw(document.getElementById('cd-raw-txt').value, w.name);
        w.name = parsed.name; w.elo = parsed.elo; w.role = parsed.role; w.description = parsed.description || w.description;
        if (parsed.skins && parsed.skins.length) w.skins = [getEffectiveWaifuVisuals(w).skins[0]].concat(parsed.skins);
        if (parsed.speechMenu && parsed.speechMenu.length) w.speechMenu = parsed.speechMenu;
        if (parsed.actionMenu && parsed.actionMenu.length) w.actionMenu = parsed.actionMenu;
        saveStore('wc_sa_waifus', waifus); renderCharacterDetail(); showToast('Đã áp dụng .txt', w.name);
      };
      document.getElementById('cd-export-json').onclick = async () => {
        const w = getDetailWaifu(), media = await idb.dumpMedia();
        const blob = new Blob([JSON.stringify({ format:'waifu-chess-character-v1', exportedAt:new Date().toISOString(), character:w, media }, null, 2)], { type:'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = (w.name || 'waifu').toLowerCase().replace(/[^a-z0-9]+/gi,'-') + '.json'; a.click();
      };
      document.getElementById('cd-import-json').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const data = JSON.parse(await f.text());
          if (data.media) await idb.loadAllMedia(data.media);
          const ch = data.character || data;
          if (ch && ch.name) {
            const idx = waifus.findIndex(x => x.id === getDetailWaifu().id);
            if (idx >= 0) waifus[idx] = Object.assign({}, waifus[idx], ch, { id:waifus[idx].id });
            saveStore('wc_sa_waifus', waifus); renderCharacterDetail(); showToast('Đã nhập JSON nhân vật', ch.name);
          }
        } catch { showToast('Lỗi JSON', 'File JSON nhân vật không hợp lệ.'); }
        e.target.value = '';
      };

      const doUndo = () => {
        if (thinking) { showToast('AI đang suy nghĩ', 'Nhấn "Hủy AI" trước khi đi lại.'); return; }
        if (!undoStack.length) return;
        const snap = undoStack.pop();
        chess.load(snap.fen);
        moveReviewEntries = moveReviewEntries.slice(0, snap.reviewLen);
        selected = null; legal = []; gameOver = false; lastAnalysis = null;
        computeHint(); renderAll();
      };
      const doResign = () => { if (!gameOver && !thinking) finishGame('loss', 'Bạn đã đầu hàng.'); };
      document.getElementById('d-undo').onclick = doUndo; document.getElementById('m-undo').onclick = doUndo;
      document.getElementById('d-resign').onclick = doResign; document.getElementById('m-resign').onclick = doResign;
      document.getElementById('d-roster').onclick = openRoster; document.getElementById('m-roster').onclick = openRoster;
      document.getElementById('roster-close').onclick = () => document.getElementById('roster-modal').classList.add('hidden');
      document.getElementById('go-rematch-revenge').onclick = () => startNewGame(playerColor, 'revenge');
      document.getElementById('go-rematch-swap').onclick = () => startNewGame(playerColor === 'w' ? 'b' : 'w', 'swap');
      document.getElementById('go-rematch-yield').onclick = () => startNewGame('b', 'yield');
      document.getElementById('go-close').onclick = () => document.getElementById('gameover-modal').classList.add('hidden');
      document.querySelectorAll('.promo-btn').forEach(b => b.onclick = () => {
        document.getElementById('promo-modal').classList.add('hidden');
        if (pendingPromo) { executePlayerMove(pendingPromo.from, pendingPromo.to, b.dataset.promo); pendingPromo = null; }
      });
      document.getElementById('promo-cancel').onclick = () => { pendingPromo = null; document.getElementById('promo-modal').classList.add('hidden'); };

      // .txt Upload + line-by-line validator
      function handleTxtValidation(raw, filename) {
        const res = validateTxtDetailed(raw);
        lastValFilename = filename || 'waifu.txt';
        lastValReport = 'BÁO CÁO KIỂM TRA FILE: ' + lastValFilename + '\\n' + res.issues.map(i => '[' + i.severity.toUpperCase() + '] ' + (i.line ? ('Dòng ' + i.line + ': ') : '') + i.message).join('\\n');
        if (!res.valid || res.warnCount > 0) {
          document.getElementById('txt-val-summary').textContent = res.errorCount + ' lỗi · ' + res.warnCount + ' cảnh báo (' + lastValFilename + ')';
          const box = document.getElementById('txt-val-issues'); box.textContent = '';
          res.issues.forEach(i => {
            const row = document.createElement('div');
            row.className = i.severity === 'error' ? 'text-rose-300' : 'text-amber-200';
            row.textContent = (i.line ? ('Dòng ' + i.line + ': ') : '') + i.message;
            box.appendChild(row);
          });
          document.getElementById('txt-val-editor').value = raw;
          document.getElementById('txt-validator-box').classList.remove('hidden');
        }
        if (res.valid) {
          const w = parseWaifuRaw(raw, lastValFilename.replace(/\\.txt$/i, ''));
          waifus.push(w); saveStore('wc_sa_waifus', waifus); renderRoster();
          if (res.warnCount === 0) document.getElementById('txt-validator-box').classList.add('hidden');
          showNotice('roster-notice', 'Đã nhập ' + w.name + ' (ELO ' + w.elo + ').', false);
        } else {
          showNotice('roster-notice', 'File có ' + res.errorCount + ' lỗi — hãy sửa nhanh ở khung bên dưới rồi bấm "Kiểm tra lại & Nhập".', true);
        }
      }
      document.getElementById('txt-upload').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        handleTxtValidation(await f.text(), f.name);
        e.target.value = '';
      };
      document.getElementById('txt-val-reimport').onclick = () => {
        handleTxtValidation(document.getElementById('txt-val-editor').value, lastValFilename);
      };
      document.getElementById('txt-val-report-dl').onclick = () => {
        const blob = new Blob([lastValReport || 'Không có lỗi.'], { type:'text/plain;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bao-cao-loi-txt.txt'; a.click();
      };
      document.getElementById('txt-val-close').onclick = () => document.getElementById('txt-validator-box').classList.add('hidden');

      // Keyboard shortcuts: Ctrl/Cmd+Z undo (outside inputs) + Esc close top modal
      window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';
        if (e.key === 'Escape') {
          const order = ['promo-modal','review-modal','border-modal','skin-modal','roster-modal','setup-modal','gameover-modal'];
          for (const id of order) {
            const el = document.getElementById(id);
            if (el && !el.classList.contains('hidden')) { el.classList.add('hidden'); return; }
          }
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !isTyping) {
          e.preventDefault();
          doUndo();
        }
      });

      // Boot: hydrate IndexedDB v2 + start Stockfish Worker + open Lobby by default
      (async () => {
        await idb.hydrateMedia();
        borderByWaifu = await idb.getLib('borderByWaifu', {});
        borderPresets = await idb.getLib('borderPresets', []);
        skinPresets = await idb.getLib('skinPresets', []);
        squarePresets = await idb.getLib('squarePresets', []);
        piecePresets = await idb.getLib('piecePresets', []);
        const savedProf = await idb.getLib('playerProfile', null);
        if (savedProf) playerProfile = Object.assign({}, SA_DEFAULT_PROFILE, savedProf);
        const savedAch = await idb.getLib('achievements', null);
        if (savedAch && savedAch.stats) {
          achState = { unlocked:savedAch.unlocked || {}, stats:Object.assign({}, SA_DEFAULT_ACH_STATS, savedAch.stats, { uniqueOpponentsBeatenIds:Array.isArray(savedAch.stats.uniqueOpponentsBeatenIds) ? savedAch.stats.uniqueOpponentsBeatenIds : [] }) };
        }
        initStockfish();
        renderAll();
        syncViewMode();
      })();
    })();
  </script>
</body>
</html>`;
}
