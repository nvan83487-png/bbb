import type {
  AchievementCategory,
  AchievementDefinition,
  AchievementProgressState,
  AchievementRarity,
  AchievementStats,
  PlayerProfile
} from '../types/chess';
import { DEFAULT_PLAYER_CLASS, normalizePlayerClassId } from './playerClasses';

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  name: 'Kỳ thủ ẩn danh',
  age: '',
  title: 'Tân binh câu lạc bộ',
  bio: 'Luyện khai cuộc, đọc tâm lý đối thủ và chinh phục bàn cờ 64 ô.',
  avatar: '',
  borderPresetId: 'brass',
  playerClass: DEFAULT_PLAYER_CLASS
};

export const ACHIEVEMENT_CATEGORIES: Array<{
  id: AchievementCategory | 'all';
  label: string;
}> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'tactics', label: 'Chiến thuật & Tàn cuộc' },
  { id: 'elo', label: 'Elo & Boss' },
  { id: 'mindgame', label: 'Mindgame & Tâm lý' },
  { id: 'relationship', label: 'Quan hệ & Rạn nứt' },
  { id: 'events', label: 'Sự kiện & Tái đấu' },
  { id: 'discipline', label: 'Kỷ luật & Cày cuốc' }
];

export const ACHIEVEMENT_RARITY_META: Record<
  AchievementRarity,
  { label: string; textClass: string }
> = {
  common: { label: 'Thường', textClass: 'text-[#9a958b]' },
  rare: { label: 'Hiếm', textClass: 'text-[#7ea88c]' },
  epic: { label: 'Sử thi', textClass: 'text-[#c8a96e]' },
  legendary: { label: 'Huyền thoại', textClass: 'text-[#e0a29e]' }
};

export const PLAYER_BORDER_PRESETS: Array<{
  id: string;
  label: string;
  color: string;
  width: number;
  style: 'solid' | 'dashed' | 'double';
  radius: number;
}> = [
  { id: 'brass', label: 'Đồng cổ', color: '#c8a96e', width: 2, style: 'solid', radius: 6 },
  { id: 'ivory', label: 'Ngà voi', color: '#ede8de', width: 2, style: 'solid', radius: 6 },
  { id: 'slate', label: 'Đá xám', color: '#6b7280', width: 1, style: 'solid', radius: 6 },
  { id: 'crimson', label: 'Đỏ son', color: '#c96f6b', width: 2, style: 'double', radius: 6 },
  { id: 'sage', label: 'Rêu đậm', color: '#7ea88c', width: 2, style: 'solid', radius: 6 },
  { id: 'minimal', label: 'Viền mảnh', color: 'rgba(235,228,214,0.28)', width: 1, style: 'dashed', radius: 6 }
];

export function createDefaultAchievementStats(): AchievementStats {
  return {
    totalGames: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winStreak: 0,
    bestWinStreak: 0,
    winsAsWhite: 0,
    winsAsBlack: 0,
    fastestWinMoves: 0,
    longestWinMoves: 0,
    totalMovesPlayed: 0,
    totalCaptures: 0,
    totalChecks: 0,
    castlings: 0,
    enPassants: 0,
    promotions: 0,
    underpromotions: 0,
    brilliantMoves: 0,
    greatMoves: 0,
    bestMoves: 0,
    bookMoves: 0,
    zeroBlunderWins: 0,
    comebackWins: 0,
    stalemates: 0,
    resignations: 0,
    maxEloBeaten: 0,
    maxEloDrawn: 0,
    winsVs1500: 0,
    winsVs1800: 0,
    winsVs2000: 0,
    winsVs2200: 0,
    winsVs2400: 0,
    winsVs2600: 0,
    winsVs2800: 0,
    winsVs3000: 0,
    winsHardDifficulty: 0,
    winsDeadlyDifficulty: 0,
    winsVsMoodBoosted: 0,
    chatMessages: 0,
    tauntsSent: 0,
    pleadsSent: 0,
    complimentsSent: 0,
    actionsSent: 0,
    moodChangesTriggered: 0,
    bluffsEncountered: 0,
    genuineBluffsSeen: 0,
    truthfulBluffsSeen: 0,
    winsAfterBluff: 0,
    fracturedTriggered: 0,
    fracturedHealed: 0,
    maxAffectionReached: 0,
    maxLevelReached: 1,
    unlockedMilestonesTotal: 0,
    lockedRouteUsed: 0,
    affectionResets: 0,
    uniqueOpponentsBeatenIds: [],
    midGameEventsTriggered: 0,
    endEventsUnlocked: 0,
    rematchesPlayed: 0,
    revengeWins: 0,
    swapRematches: 0,
    yieldRematches: 0,
    reviewsOpened: 0,
    customWaifusCreated: 0,
    txtImported: 0,
    bordersCustomized: 0,
    skinsChanged: 0,
    piecePresetsUsed: 0,
    wallpapersUploaded: 0,
    backupsExported: 0,
    noUndoWins: 0,
    noHintWins: 0,
    noAnalysisWins: 0,
    profileEdited: 0
  };
}

export function createDefaultAchievementState(): AchievementProgressState {
  return {
    unlocked: {},
    stats: createDefaultAchievementStats()
  };
}

interface InternalRule extends AchievementDefinition {
  check: (s: AchievementStats) => boolean;
  progress?: (s: AchievementStats) => number;
}

const RULES: InternalRule[] = [
  // === 1. Chiến thuật & Tàn cuộc (20) ===
  { id: 'tac_01', category: 'tactics', name: 'Nước đi đầu tiên', condition: 'Thực hiện 1 nước cờ hợp lệ', rarity: 'common', target: 1, check: (s) => s.totalMovesPlayed >= 1, progress: (s) => s.totalMovesPlayed },
  { id: 'tac_02', category: 'tactics', name: 'Phòng tuyến kín kẽ', condition: 'Nhập thành tổng cộng 5 lần', rarity: 'common', target: 5, check: (s) => s.castlings >= 5, progress: (s) => s.castlings },
  { id: 'tac_03', category: 'tactics', name: 'Kẻ săn quân', condition: 'Ăn tổng cộng 50 quân đối thủ', rarity: 'common', target: 50, check: (s) => s.totalCaptures >= 50, progress: (s) => s.totalCaptures },
  { id: 'tac_04', category: 'tactics', name: 'Áp lực liên hoàn', condition: 'Chiếu Vua đối thủ 25 lần', rarity: 'rare', target: 25, check: (s) => s.totalChecks >= 25, progress: (s) => s.totalChecks },
  { id: 'tac_05', category: 'tactics', name: 'Bắt tốt qua đường', condition: 'Thực hiện nước en passant đầu tiên', rarity: 'rare', target: 1, check: (s) => s.enPassants >= 1, progress: (s) => s.enPassants },
  { id: 'tac_06', category: 'tactics', name: 'Phong cấp đầu tay', condition: 'Phong cấp Tốt thành quân mạnh 1 lần', rarity: 'common', target: 1, check: (s) => s.promotions >= 1, progress: (s) => s.promotions },
  { id: 'tac_07', category: 'tactics', name: 'Nghệ sĩ tàn cuộc', condition: 'Phong cấp tổng cộng 10 lần', rarity: 'rare', target: 10, check: (s) => s.promotions >= 10, progress: (s) => s.promotions },
  { id: 'tac_08', category: 'tactics', name: 'Phong cấp ngựa/tượng', condition: 'Phong cấp dưới Hậu (R/B/N) 1 lần', rarity: 'epic', target: 1, check: (s) => s.underpromotions >= 1, progress: (s) => s.underpromotions },
  { id: 'tac_09', category: 'tactics', name: 'Sách khai cuộc', condition: 'Đi đúng 25 nước lý thuyết (Book)', rarity: 'common', target: 25, check: (s) => s.bookMoves >= 25, progress: (s) => s.bookMoves },
  { id: 'tac_10', category: 'tactics', name: 'Tầm nhìn sắc bén', condition: 'Đạt 30 nước Tốt nhất (Best)', rarity: 'rare', target: 30, check: (s) => s.bestMoves >= 30, progress: (s) => s.bestMoves },
  { id: 'tac_11', category: 'tactics', name: 'Khoảnh khắc tuyệt vời', condition: 'Tạo ra 10 nước Tuyệt vời (!)', rarity: 'rare', target: 10, check: (s) => s.greatMoves >= 10, progress: (s) => s.greatMoves },
  { id: 'tac_12', category: 'tactics', name: 'Tia chớp thiên tài', condition: 'Đạt nước Thiên tài (!!) đầu tiên', rarity: 'epic', target: 1, check: (s) => s.brilliantMoves >= 1, progress: (s) => s.brilliantMoves },
  { id: 'tac_13', category: 'tactics', name: 'Bậc thầy thí quân', condition: 'Đạt 5 nước Thiên tài (!!)', rarity: 'legendary', target: 5, check: (s) => s.brilliantMoves >= 5, progress: (s) => s.brilliantMoves },
  { id: 'tac_14', category: 'tactics', name: 'Chiến thắng chớp nhoáng', condition: 'Thắng trong tối đa 25 nước', rarity: 'rare', check: (s) => s.fastestWinMoves > 0 && s.fastestWinMoves <= 25 },
  { id: 'tac_15', category: 'tactics', name: 'Đòn quyết định', condition: 'Thắng trong tối đa 15 nước', rarity: 'epic', check: (s) => s.fastestWinMoves > 0 && s.fastestWinMoves <= 15 },
  { id: 'tac_16', category: 'tactics', name: 'Cuộc chiến trường kỳ', condition: 'Thắng một ván dài từ 60 nước trở lên', rarity: 'rare', target: 60, check: (s) => s.longestWinMoves >= 60, progress: (s) => s.longestWinMoves },
  { id: 'tac_17', category: 'tactics', name: 'Bàn tay thép', condition: 'Thắng 1 ván không mắc Blunder nào', rarity: 'rare', target: 1, check: (s) => s.zeroBlunderWins >= 1, progress: (s) => s.zeroBlunderWins },
  { id: 'tac_18', category: 'tactics', name: 'Hoàn hảo tuyệt đối', condition: 'Thắng 10 ván không mắc Blunder nào', rarity: 'legendary', target: 10, check: (s) => s.zeroBlunderWins >= 10, progress: (s) => s.zeroBlunderWins },
  { id: 'tac_19', category: 'tactics', name: 'Lội ngược dòng', condition: 'Thắng khi từng bị dẫn nặng từ 300cp+', rarity: 'epic', target: 1, check: (s) => s.comebackWins >= 1, progress: (s) => s.comebackWins },
  { id: 'tac_20', category: 'tactics', name: 'Hòa cờ bế tắc', condition: 'Kết thúc ván bằng thế Stalemate', rarity: 'rare', target: 1, check: (s) => s.stalemates >= 1, progress: (s) => s.stalemates },

  // === 2. Elo & Boss (16) ===
  { id: 'elo_01', category: 'elo', name: 'Chiến thắng mở màn', condition: 'Giành chiến thắng đầu tiên', rarity: 'common', target: 1, check: (s) => s.wins >= 1, progress: (s) => s.wins },
  { id: 'elo_02', category: 'elo', name: 'Vượt ngưỡng 1500', condition: 'Hạ đối thủ có Elo thực ≥ 1500', rarity: 'common', target: 1, check: (s) => s.winsVs1500 >= 1, progress: (s) => s.winsVs1500 },
  { id: 'elo_03', category: 'elo', name: 'Khắc tinh 1800', condition: 'Hạ đối thủ có Elo thực ≥ 1800', rarity: 'rare', target: 1, check: (s) => s.winsVs1800 >= 1, progress: (s) => s.winsVs1800 },
  { id: 'elo_04', category: 'elo', name: 'Chạm mốc 2000', condition: 'Hạ đối thủ có Elo thực ≥ 2000', rarity: 'rare', target: 1, check: (s) => s.winsVs2000 >= 1, progress: (s) => s.winsVs2000 },
  { id: 'elo_05', category: 'elo', name: 'Kiện tướng quốc gia', condition: 'Hạ đối thủ có Elo thực ≥ 2200', rarity: 'epic', target: 1, check: (s) => s.winsVs2200 >= 1, progress: (s) => s.winsVs2200 },
  { id: 'elo_06', category: 'elo', name: 'Thợ săn đại kiện tướng', condition: 'Hạ đối thủ có Elo thực ≥ 2400', rarity: 'epic', target: 1, check: (s) => s.winsVs2400 >= 1, progress: (s) => s.winsVs2400 },
  { id: 'elo_07', category: 'elo', name: 'Ác mộng 2600', condition: 'Hạ đối thủ có Elo thực ≥ 2600', rarity: 'legendary', target: 1, check: (s) => s.winsVs2600 >= 1, progress: (s) => s.winsVs2600 },
  { id: 'elo_08', category: 'elo', name: 'Đỉnh cao 2800', condition: 'Hạ đối thủ có Elo thực ≥ 2800', rarity: 'legendary', target: 1, check: (s) => s.winsVs2800 >= 1, progress: (s) => s.winsVs2800 },
  { id: 'elo_09', category: 'elo', name: 'Hạ sát thần cờ 3000', condition: 'Hạ đối thủ đạt Elo thực 3000', rarity: 'legendary', target: 1, check: (s) => s.winsVs3000 >= 1, progress: (s) => s.winsVs3000 },
  { id: 'elo_10', category: 'elo', name: 'Cầm hòa quái vật', condition: 'Thủ hòa đối thủ có Elo thực ≥ 2200', rarity: 'epic', check: (s) => s.maxEloDrawn >= 2200 },
  { id: 'elo_11', category: 'elo', name: 'Thắng dưới Áp lực', condition: 'Thắng 3 ván ở độ khó Áp lực trở lên', rarity: 'rare', target: 3, check: (s) => s.winsHardDifficulty >= 3, progress: (s) => s.winsHardDifficulty },
  { id: 'elo_12', category: 'elo', name: 'Sống sót cõi Sinh tử', condition: 'Thắng 1 ván ở độ khó Sinh tử', rarity: 'epic', target: 1, check: (s) => s.winsDeadlyDifficulty >= 1, progress: (s) => s.winsDeadlyDifficulty },
  { id: 'elo_13', category: 'elo', name: 'Chinh phục Sinh tử', condition: 'Thắng 5 ván ở độ khó Sinh tử', rarity: 'legendary', target: 5, check: (s) => s.winsDeadlyDifficulty >= 5, progress: (s) => s.winsDeadlyDifficulty },
  { id: 'elo_14', category: 'elo', name: 'Đánh bại cơn thịnh nộ', condition: 'Thắng khi bot đang được cộng Elo do tâm trạng', rarity: 'rare', target: 1, check: (s) => s.winsVsMoodBoosted >= 1, progress: (s) => s.winsVsMoodBoosted },
  { id: 'elo_15', category: 'elo', name: 'Cầm Trắng vững chắc', condition: 'Thắng 10 ván khi cầm quân Trắng', rarity: 'rare', target: 10, check: (s) => s.winsAsWhite >= 10, progress: (s) => s.winsAsWhite },
  { id: 'elo_16', category: 'elo', name: 'Cầm Đen sắc lẹm', condition: 'Thắng 10 ván khi cầm quân Đen', rarity: 'rare', target: 10, check: (s) => s.winsAsBlack >= 10, progress: (s) => s.winsAsBlack },

  // === 3. Mindgame & Tâm lý (16) ===
  { id: 'mg_01', category: 'mindgame', name: 'Khởi đầu câu chuyện', condition: 'Gửi tin nhắn đầu tiên trong tab Chat', rarity: 'common', target: 1, check: (s) => s.chatMessages >= 1, progress: (s) => s.chatMessages },
  { id: 'mg_02', category: 'mindgame', name: 'Người nói nhiều', condition: 'Gửi tổng cộng 30 tin nhắn', rarity: 'common', target: 30, check: (s) => s.chatMessages >= 30, progress: (s) => s.chatMessages },
  { id: 'mg_03', category: 'mindgame', name: 'Nhà tâm lý học', condition: 'Gửi tổng cộng 100 tin nhắn', rarity: 'rare', target: 100, check: (s) => s.chatMessages >= 100, progress: (s) => s.chatMessages },
  { id: 'mg_04', category: 'mindgame', name: 'Châm ngòi tranh đấu', condition: 'Khiêu khích đối thủ 5 lần', rarity: 'common', target: 5, check: (s) => s.tauntsSent >= 5, progress: (s) => s.tauntsSent },
  { id: 'mg_05', category: 'mindgame', name: 'Bậc thầy khích tướng', condition: 'Khiêu khích đối thủ 25 lần', rarity: 'rare', target: 25, check: (s) => s.tauntsSent >= 25, progress: (s) => s.tauntsSent },
  { id: 'mg_06', category: 'mindgame', name: 'Lời năn nỉ khéo léo', condition: 'Dùng lời năn nỉ 5 lần', rarity: 'common', target: 5, check: (s) => s.pleadsSent >= 5, progress: (s) => s.pleadsSent },
  { id: 'mg_07', category: 'mindgame', name: 'Lời khen ngọt ngào', condition: 'Khen đối thủ 10 lần', rarity: 'common', target: 10, check: (s) => s.complimentsSent >= 10, progress: (s) => s.complimentsSent },
  { id: 'mg_08', category: 'mindgame', name: 'Đạo diễn hành động', condition: 'Gửi 10 câu hành động (*...* / [...])', rarity: 'rare', target: 10, check: (s) => s.actionsSent >= 10, progress: (s) => s.actionsSent },
  { id: 'mg_09', category: 'mindgame', name: 'Làm rung chuyển cảm xúc', condition: 'Đổi tâm trạng đối thủ 10 lần', rarity: 'rare', target: 10, check: (s) => s.moodChangesTriggered >= 10, progress: (s) => s.moodChangesTriggered },
  { id: 'mg_10', category: 'mindgame', name: 'Bậc thầy thao túng', condition: 'Đổi tâm trạng đối thủ 40 lần', rarity: 'epic', target: 40, check: (s) => s.moodChangesTriggered >= 40, progress: (s) => s.moodChangesTriggered },
  { id: 'mg_11', category: 'mindgame', name: 'Chạm trán đòn Bluff', condition: 'Gặp đòn đánh lạc hướng đầu tiên', rarity: 'common', target: 1, check: (s) => s.bluffsEncountered >= 1, progress: (s) => s.bluffsEncountered },
  { id: 'mg_12', category: 'mindgame', name: 'Đọc vị người thật', condition: 'Chứng kiến 10 đòn Bluff/Mindgame', rarity: 'rare', target: 10, check: (s) => s.bluffsEncountered >= 10, progress: (s) => s.bluffsEncountered },
  { id: 'mg_13', category: 'mindgame', name: 'Mắt thần lật tẩy', condition: 'Chứng kiến 5 lần bot Bluff giả vờ thật', rarity: 'epic', target: 5, check: (s) => s.genuineBluffsSeen >= 5, progress: (s) => s.genuineBluffsSeen },
  { id: 'mg_14', category: 'mindgame', name: 'Lời cảnh báo thật', condition: 'Chứng kiến 5 lần bot nói thật cánh đánh', rarity: 'rare', target: 5, check: (s) => s.truthfulBluffsSeen >= 5, progress: (s) => s.truthfulBluffsSeen },
  { id: 'mg_15', category: 'mindgame', name: 'Phá giải tâm lý chiến', condition: 'Thắng 1 ván có đòn Bluff xảy ra', rarity: 'epic', target: 1, check: (s) => s.winsAfterBluff >= 1, progress: (s) => s.winsAfterBluff },
  { id: 'mg_16', category: 'mindgame', name: 'Cái đầu lạnh', condition: 'Thắng 5 ván có đòn Bluff xảy ra', rarity: 'legendary', target: 5, check: (s) => s.winsAfterBluff >= 5, progress: (s) => s.winsAfterBluff },

  // === 4. Quan hệ & Rạn nứt (16) ===
  { id: 'rel_01', category: 'relationship', name: 'Người quen trên bàn cờ', condition: 'Đạt Mốc quan hệ 2 với 1 nhân vật', rarity: 'common', target: 2, check: (s) => s.maxLevelReached >= 2, progress: (s) => s.maxLevelReached },
  { id: 'rel_02', category: 'relationship', name: 'Tình bạn tri kỷ', condition: 'Đạt Mốc quan hệ 3 với 1 nhân vật', rarity: 'rare', target: 3, check: (s) => s.maxLevelReached >= 3, progress: (s) => s.maxLevelReached },
  { id: 'rel_03', category: 'relationship', name: 'Thấu hiểu lẫn nhau', condition: 'Đạt Mốc quan hệ 4 với 1 nhân vật', rarity: 'epic', target: 4, check: (s) => s.maxLevelReached >= 4, progress: (s) => s.maxLevelReached },
  { id: 'rel_04', category: 'relationship', name: 'Gắn kết trọn vẹn', condition: 'Đạt Mốc quan hệ 5 (tối đa)', rarity: 'legendary', target: 5, check: (s) => s.maxLevelReached >= 5, progress: (s) => s.maxLevelReached },
  { id: 'rel_05', category: 'relationship', name: 'Tích góp thiện cảm', condition: 'Đạt 100 điểm thân mật ở 1 nhân vật', rarity: 'rare', target: 100, check: (s) => s.maxAffectionReached >= 100, progress: (s) => s.maxAffectionReached },
  { id: 'rel_06', category: 'relationship', name: 'Trái tim mở lối', condition: 'Đạt 250 điểm thân mật ở 1 nhân vật', rarity: 'epic', target: 250, check: (s) => s.maxAffectionReached >= 250, progress: (s) => s.maxAffectionReached },
  { id: 'rel_07', category: 'relationship', name: 'Sưu tầm cột mốc', condition: 'Mở khóa tổng cộng 6 mốc quan hệ', rarity: 'rare', target: 6, check: (s) => s.unlockedMilestonesTotal >= 6, progress: (s) => s.unlockedMilestonesTotal },
  { id: 'rel_08', category: 'relationship', name: 'Người chinh phục đa tuyến', condition: 'Mở khóa tổng cộng 15 mốc quan hệ', rarity: 'legendary', target: 15, check: (s) => s.unlockedMilestonesTotal >= 15, progress: (s) => s.unlockedMilestonesTotal },
  { id: 'rel_09', category: 'relationship', name: 'Khoảng cách rạn nứt', condition: 'Kích hoạt trạng thái Rạn nứt đầu tiên', rarity: 'common', target: 1, check: (s) => s.fracturedTriggered >= 1, progress: (s) => s.fracturedTriggered },
  { id: 'rel_10', category: 'relationship', name: 'Kẻ hay trêu quá trớn', condition: 'Kích hoạt Rạn nứt tổng cộng 5 lần', rarity: 'rare', target: 5, check: (s) => s.fracturedTriggered >= 5, progress: (s) => s.fracturedTriggered },
  { id: 'rel_11', category: 'relationship', name: 'Người làm lành', condition: 'Dỗ lành 1 trạng thái Rạn nứt', rarity: 'rare', target: 1, check: (s) => s.fracturedHealed >= 1, progress: (s) => s.fracturedHealed },
  { id: 'rel_12', category: 'relationship', name: 'Bàn tay hàn gắn', condition: 'Dỗ lành 5 trạng thái Rạn nứt', rarity: 'epic', target: 5, check: (s) => s.fracturedHealed >= 5, progress: (s) => s.fracturedHealed },
  { id: 'rel_13', category: 'relationship', name: 'Giữ khoảng cách an toàn', condition: 'Sử dụng tính năng khóa tuyến quan hệ', rarity: 'rare', target: 1, check: (s) => s.lockedRouteUsed >= 1, progress: (s) => s.lockedRouteUsed },
  { id: 'rel_14', category: 'relationship', name: 'Khởi đầu lại từ đầu', condition: 'Reset thanh tình cảm của 1 nhân vật', rarity: 'common', target: 1, check: (s) => s.affectionResets >= 1, progress: (s) => s.affectionResets },
  { id: 'rel_15', category: 'relationship', name: 'Đánh bại 3 đối thủ', condition: 'Thắng ít nhất 3 Waifu khác nhau', rarity: 'rare', target: 3, check: (s) => s.uniqueOpponentsBeatenIds.length >= 3, progress: (s) => s.uniqueOpponentsBeatenIds.length },
  { id: 'rel_16', category: 'relationship', name: 'Chinh phục cả thư viện', condition: 'Thắng ít nhất 6 Waifu khác nhau', rarity: 'legendary', target: 6, check: (s) => s.uniqueOpponentsBeatenIds.length >= 6, progress: (s) => s.uniqueOpponentsBeatenIds.length },

  // === 5. Sự kiện & Tái đấu (16) ===
  { id: 'ev_01', category: 'events', name: 'Biến cố giữa ván', condition: 'Gặp sự kiện giữa ván đầu tiên', rarity: 'common', target: 1, check: (s) => s.midGameEventsTriggered >= 1, progress: (s) => s.midGameEventsTriggered },
  { id: 'ev_02', category: 'events', name: 'Sống giữa tâm bão', condition: 'Gặp tổng cộng 10 sự kiện giữa ván', rarity: 'rare', target: 10, check: (s) => s.midGameEventsTriggered >= 10, progress: (s) => s.midGameEventsTriggered },
  { id: 'ev_03', category: 'events', name: 'Chứng nhân lịch sử', condition: 'Gặp tổng cộng 30 sự kiện giữa ván', rarity: 'epic', target: 30, check: (s) => s.midGameEventsTriggered >= 30, progress: (s) => s.midGameEventsTriggered },
  { id: 'ev_04', category: 'events', name: 'Cái kết đầu tiên', condition: 'Mở khóa 1 sự kiện cuối ván (CG/thoại)', rarity: 'common', target: 1, check: (s) => s.endEventsUnlocked >= 1, progress: (s) => s.endEventsUnlocked },
  { id: 'ev_05', category: 'events', name: 'Nhà sưu tầm đoạn kết', condition: 'Mở khóa 5 sự kiện cuối ván khác nhau', rarity: 'epic', target: 5, check: (s) => s.endEventsUnlocked >= 5, progress: (s) => s.endEventsUnlocked },
  { id: 'ev_06', category: 'events', name: 'Tái đấu tức thì', condition: 'Bấm tái đấu ngay sau ván 1 lần', rarity: 'common', target: 1, check: (s) => s.rematchesPlayed >= 1, progress: (s) => s.rematchesPlayed },
  { id: 'ev_07', category: 'events', name: 'Không chịu bỏ cuộc', condition: 'Chơi tái đấu tổng cộng 10 lần', rarity: 'rare', target: 10, check: (s) => s.rematchesPlayed >= 10, progress: (s) => s.rematchesPlayed },
  { id: 'ev_08', category: 'events', name: 'Nợ máu trả máu', condition: 'Thắng 1 ván phục thù sau khi thua', rarity: 'rare', target: 1, check: (s) => s.revengeWins >= 1, progress: (s) => s.revengeWins },
  { id: 'ev_09', category: 'events', name: 'Vua phục thù', condition: 'Thắng 5 ván phục thù liên tiếp/tích lũy', rarity: 'epic', target: 5, check: (s) => s.revengeWins >= 5, progress: (s) => s.revengeWins },
  { id: 'ev_10', category: 'events', name: 'Đổi phe so tài', condition: 'Chơi tái đấu chế độ Đổi phe 3 lần', rarity: 'common', target: 3, check: (s) => s.swapRematches >= 3, progress: (s) => s.swapRematches },
  { id: 'ev_11', category: 'events', name: 'Nhường sân lịch lãm', condition: 'Chơi tái đấu chế độ Nhường nước 3 lần', rarity: 'common', target: 3, check: (s) => s.yieldRematches >= 3, progress: (s) => s.yieldRematches },
  { id: 'ev_12', category: 'events', name: 'Biên tập viên ván đấu', condition: 'Mở Game Review xem lại ván 1 lần', rarity: 'common', target: 1, check: (s) => s.reviewsOpened >= 1, progress: (s) => s.reviewsOpened },
  { id: 'ev_13', category: 'events', name: 'Nhà phân tích chăm chỉ', condition: 'Mở Game Review tổng cộng 10 lần', rarity: 'rare', target: 10, check: (s) => s.reviewsOpened >= 10, progress: (s) => s.reviewsOpened },
  { id: 'ev_14', category: 'events', name: 'Tác giả kịch bản', condition: 'Tự tạo 1 nhân vật Waifu mới', rarity: 'rare', target: 1, check: (s) => s.customWaifusCreated >= 1, progress: (s) => s.customWaifusCreated },
  { id: 'ev_15', category: 'events', name: 'Người nhập file .txt', condition: 'Import hồ sơ Waifu từ file .txt 1 lần', rarity: 'common', target: 1, check: (s) => s.txtImported >= 1, progress: (s) => s.txtImported },
  { id: 'ev_16', category: 'events', name: 'Thư viện sống động', condition: 'Import/tạo tổng cộng 5 hồ sơ Waifu', rarity: 'epic', target: 5, check: (s) => (s.customWaifusCreated + s.txtImported) >= 5, progress: (s) => s.customWaifusCreated + s.txtImported },

  // === 6. Kỷ luật & Cày cuốc (16) ===
  { id: 'dis_01', category: 'discipline', name: 'Không đi lại', condition: 'Thắng 1 ván không dùng nút Đi lại', rarity: 'common', target: 1, check: (s) => s.noUndoWins >= 1, progress: (s) => s.noUndoWins },
  { id: 'dis_02', category: 'discipline', name: 'Đã đi là không rút', condition: 'Thắng 10 ván không dùng nút Đi lại', rarity: 'epic', target: 10, check: (s) => s.noUndoWins >= 10, progress: (s) => s.noUndoWins },
  { id: 'dis_03', category: 'discipline', name: 'Tự lực cánh sinh', condition: 'Thắng 1 ván khi tắt Gợi ý', rarity: 'rare', target: 1, check: (s) => s.noHintWins >= 1, progress: (s) => s.noHintWins },
  { id: 'dis_04', category: 'discipline', name: 'Kỳ thủ thuần khiết', condition: 'Thắng 1 ván khi tắt cả Phân tích', rarity: 'epic', target: 1, check: (s) => s.noAnalysisWins >= 1, progress: (s) => s.noAnalysisWins },
  { id: 'dis_05', category: 'discipline', name: 'Chuỗi 3 trận thắng', condition: 'Đạt chuỗi 3 trận thắng liên tiếp', rarity: 'rare', target: 3, check: (s) => s.bestWinStreak >= 3, progress: (s) => s.bestWinStreak },
  { id: 'dis_06', category: 'discipline', name: 'Chuỗi 5 trận bất bại', condition: 'Đạt chuỗi 5 trận thắng liên tiếp', rarity: 'epic', target: 5, check: (s) => s.bestWinStreak >= 5, progress: (s) => s.bestWinStreak },
  { id: 'dis_07', category: 'discipline', name: 'Huyền thoại 10 trận thắng', condition: 'Đạt chuỗi 10 trận thắng liên tiếp', rarity: 'legendary', target: 10, check: (s) => s.bestWinStreak >= 10, progress: (s) => s.bestWinStreak },
  { id: 'dis_08', category: 'discipline', name: 'Khởi động mùa giải', condition: 'Hoàn thành tổng cộng 5 ván cờ', rarity: 'common', target: 5, check: (s) => s.totalGames >= 5, progress: (s) => s.totalGames },
  { id: 'dis_09', category: 'discipline', name: 'Thành viên tích cực', condition: 'Hoàn thành tổng cộng 25 ván cờ', rarity: 'rare', target: 25, check: (s) => s.totalGames >= 25, progress: (s) => s.totalGames },
  { id: 'dis_10', category: 'discipline', name: 'Lão làng câu lạc bộ', condition: 'Hoàn thành tổng cộng 100 ván cờ', rarity: 'legendary', target: 100, check: (s) => s.totalGames >= 100, progress: (s) => s.totalGames },
  { id: 'dis_11', category: 'discipline', name: '100 nước đi đầu tiên', condition: 'Thực hiện tổng cộng 100 nước cờ', rarity: 'common', target: 100, check: (s) => s.totalMovesPlayed >= 100, progress: (s) => s.totalMovesPlayed },
  { id: 'dis_12', category: 'discipline', name: '1.000 nước đi bền bỉ', condition: 'Thực hiện tổng cộng 1.000 nước cờ', rarity: 'epic', target: 1000, check: (s) => s.totalMovesPlayed >= 1000, progress: (s) => s.totalMovesPlayed },
  { id: 'dis_13', category: 'discipline', name: 'Họa sĩ bàn cờ', condition: 'Đổi Skin/Ô cờ/Quân cờ 3 lần', rarity: 'common', target: 3, check: (s) => s.skinsChanged >= 3, progress: (s) => s.skinsChanged },
  { id: 'dis_14', category: 'discipline', name: 'Nghệ nhân viền ảnh', condition: 'Tùy chỉnh viền Avatar 2 lần', rarity: 'common', target: 2, check: (s) => s.bordersCustomized >= 2, progress: (s) => s.bordersCustomized },
  { id: 'dis_15', category: 'discipline', name: 'Hồ sơ danh giá', condition: 'Cập nhật Hồ sơ người chơi tại Lobby', rarity: 'common', target: 1, check: (s) => s.profileEdited >= 1, progress: (s) => s.profileEdited },
  { id: 'dis_16', category: 'discipline', name: 'Sao lưu cẩn trọng', condition: 'Xuất file JSON sao lưu dữ liệu 1 lần', rarity: 'common', target: 1, check: (s) => s.backupsExported >= 1, progress: (s) => s.backupsExported }
];

export const ACHIEVEMENTS: AchievementDefinition[] = RULES.map(
  ({ check: _check, progress: _progress, ...def }) => def
);

export function getAchievementProgressValue(
  id: string,
  stats: AchievementStats
): number {
  const rule = RULES.find((r) => r.id === id);
  if (!rule || !rule.progress) return 0;
  const val = rule.progress(stats);
  if (rule.target) return Math.min(rule.target, val);
  return val;
}

export function normalizeAchievementState(
  raw?: Partial<AchievementProgressState> | null
): AchievementProgressState {
  const base = createDefaultAchievementState();
  if (!raw || typeof raw !== 'object') return base;
  const unlocked: Record<string, string> = {};
  if (raw.unlocked && typeof raw.unlocked === 'object') {
    for (const [k, v] of Object.entries(raw.unlocked)) {
      if (typeof v === 'string' && v) unlocked[k] = v;
    }
  }
  const mergedStats: AchievementStats = { ...base.stats };
  if (raw.stats && typeof raw.stats === 'object') {
    for (const key of Object.keys(base.stats) as Array<keyof AchievementStats>) {
      const val = raw.stats[key];
      if (key === 'uniqueOpponentsBeatenIds') {
        mergedStats.uniqueOpponentsBeatenIds = Array.isArray(val)
          ? Array.from(new Set(val.filter((x): x is string => typeof x === 'string')))
          : [];
      } else if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        (mergedStats as unknown as Record<string, number>)[key] = val;
      }
    }
  }
  return { unlocked, stats: mergedStats };
}

export function normalizePlayerProfile(
  raw?: Partial<PlayerProfile> | null
): PlayerProfile {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PLAYER_PROFILE };
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 48) : DEFAULT_PLAYER_PROFILE.name,
    age: typeof raw.age === 'string' ? raw.age.slice(0, 8) : '',
    title: typeof raw.title === 'string' ? raw.title.slice(0, 60) : DEFAULT_PLAYER_PROFILE.title,
    bio: typeof raw.bio === 'string' ? raw.bio.slice(0, 220) : DEFAULT_PLAYER_PROFILE.bio,
    avatar: typeof raw.avatar === 'string' ? raw.avatar : '',
    borderPresetId: typeof raw.borderPresetId === 'string' && raw.borderPresetId ? raw.borderPresetId : 'brass',
    borderConfig: raw.borderConfig,
    playerClass: normalizePlayerClassId(raw.playerClass)
  };
}

export function evaluateAchievements(
  current: AchievementProgressState,
  updater?: (draft: AchievementStats) => void,
  nowIso?: string
): { nextState: AchievementProgressState; newlyUnlocked: AchievementDefinition[] } {
  const statsCopy: AchievementStats = {
    ...current.stats,
    uniqueOpponentsBeatenIds: [...current.stats.uniqueOpponentsBeatenIds]
  };
  if (updater) updater(statsCopy);

  const unlockedCopy: Record<string, string> = { ...current.unlocked };
  const newlyUnlocked: AchievementDefinition[] = [];
  const ts = nowIso || new Date().toISOString();

  for (const rule of RULES) {
    if (unlockedCopy[rule.id]) continue;
    if (rule.check(statsCopy)) {
      unlockedCopy[rule.id] = ts;
      const { check: _check, progress: _progress, ...def } = rule;
      newlyUnlocked.push(def);
    }
  }

  return {
    nextState: { unlocked: unlockedCopy, stats: statsCopy },
    newlyUnlocked
  };
}

export function getAchievementSummary(state: AchievementProgressState): {
  unlockedCount: number;
  total: number;
  percent: number;
} {
  const total = ACHIEVEMENTS.length;
  const unlockedCount = ACHIEVEMENTS.reduce(
    (acc, a) => acc + (state.unlocked[a.id] ? 1 : 0),
    0
  );
  return {
    unlockedCount,
    total,
    percent: total > 0 ? Math.round((unlockedCount / total) * 100) : 0
  };
}
