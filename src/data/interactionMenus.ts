import type {
  ActionTone,
  FracturedState,
  InteractionMenuItem,
  SpeechTone,
  WaifuCharacter
} from '../types/chess';

export const SPEECH_TONE_LABELS: Record<SpeechTone | 'all', string> = {
  all: 'Tất cả',
  taunt: 'Khiêu khích',
  compliment: 'Khen',
  plead: 'Năn nỉ',
  soothe: 'Dỗ dành',
  tease: 'Cà khịa',
  probe: 'Thăm dò',
  invite: 'Rủ rê',
  mindgame: 'Đòn tâm lý'
};

export const ACTION_TONE_LABELS: Record<ActionTone | 'all', string> = {
  all: 'Tất cả',
  taunt: 'Khiêu khích',
  intimate: 'Thân mật',
  tense: 'Căng thẳng',
  board: 'Bàn cờ',
  breath: 'Nhịp thở'
};

export const SPEECH_TONES_LIST: Array<SpeechTone | 'all'> = [
  'all', 'taunt', 'compliment', 'plead', 'soothe', 'tease', 'probe', 'invite', 'mindgame'
];

export const ACTION_TONES_LIST: Array<ActionTone | 'all'> = [
  'all', 'taunt', 'intimate', 'tense', 'board', 'breath'
];

export const DEFAULT_SPEECH_MENU: InteractionMenuItem[] = [
  // Khiêu khích (4)
  {
    id: 'sp_taunt_1',
    kind: 'speech',
    tone: 'taunt',
    label: 'Thách thức khai cuộc',
    text: 'Khai cuộc này hơi an toàn quá đấy, bạn không dám mở cánh đánh trực diện à?',
    unlockLevel: 1,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.12,
    eventTriggerBoost: 0.05
  },
  {
    id: 'sp_taunt_2',
    kind: 'speech',
    tone: 'taunt',
    label: 'Đọc bài dễ dàng',
    text: 'Nước tiếp theo của bạn tôi đoán trước hai lượt rồi, thử đổi ý tưởng mới xem sao.',
    unlockLevel: 1,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.18,
    eventTriggerBoost: 0.06
  },
  {
    id: 'sp_taunt_3',
    kind: 'speech',
    tone: 'taunt',
    label: 'Cược tốc độ',
    text: 'Nếu bạn để mất trung tâm trong năm nước tới, ván này xem như nhường tôi dẫn nhịp nhé.',
    unlockLevel: 2,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.2,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_taunt_4',
    kind: 'speech',
    tone: 'taunt',
    label: 'Ép ngôi hậu',
    text: 'Quân Hậu của bạn đứng cao quá rồi đấy, cẩn thận tôi biến nó thành mục tiêu cả trung cuộc.',
    unlockLevel: 3,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.25,
    eventTriggerBoost: 0.1
  },
  // Khen (4)
  {
    id: 'sp_comp_1',
    kind: 'speech',
    tone: 'compliment',
    label: 'Khen độ sắc bén',
    text: 'Nước cờ vừa rồi tinh tế thật đấy, vừa giữ chắc trung tâm vừa mở đường phản công.',
    unlockLevel: 1,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.05,
    eventTriggerBoost: 0.05
  },
  {
    id: 'sp_comp_2',
    kind: 'speech',
    tone: 'compliment',
    label: 'Khen khí chất',
    text: 'Ngồi đối diện bạn đánh cờ thế này áp lực thật nhưng cũng cuốn hút kỳ lạ.',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.1,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_comp_3',
    kind: 'speech',
    tone: 'compliment',
    label: 'Tôn trọng thực lực',
    text: 'Nếu không tập trung tuyệt đối từng nước một, tôi chẳng dám chắc mình trụ nổi trước bạn.',
    unlockLevel: 3,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 4,
    eventTriggerBoost: 0.06
  },
  {
    id: 'sp_comp_4',
    kind: 'speech',
    tone: 'compliment',
    label: 'Đánh giá cao tâm lý',
    text: 'Càng vào thế khó bạn càng bình tĩnh và đẹp mắt, đúng là đối thủ tôi luôn tìm kiếm.',
    unlockLevel: 4,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 5,
    bluffChanceMod: -0.12,
    eventTriggerBoost: 0.1
  },
  // Năn nỉ (3)
  {
    id: 'sp_plead_1',
    kind: 'speech',
    tone: 'plead',
    label: 'Xin nhẹ tay một nhịp',
    text: 'Khoan đã, đừng ép sát thế chứ… cho tôi xin một nước thở để dựng lại phòng tuyến đi.',
    unlockLevel: 1,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: -0.08,
    eventTriggerBoost: 0.04
  },
  {
    id: 'sp_plead_2',
    kind: 'speech',
    tone: 'plead',
    label: 'Xin tha quân chủ lực',
    text: 'Nhắm vào quân Mã đó làm gì, năn nỉ bạn tha cho tôi lượt này nhé?',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.1,
    eventTriggerBoost: 0.05
  },
  {
    id: 'sp_plead_3',
    kind: 'speech',
    tone: 'plead',
    label: 'Đổi nước nhường lấy trà',
    text: 'Nếu bạn chịu chậm nhịp lại một chút, ván sau tôi mời bạn đồ uống yêu thích nhé.',
    unlockLevel: 3,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 3,
    bluffChanceMod: -0.15,
    eventTriggerBoost: 0.08
  },
  // Dỗ dành (4 — gồm cả mục dành riêng cho trạng thái Rạn nứt)
  {
    id: 'sp_soothe_1',
    kind: 'speech',
    tone: 'soothe',
    label: 'Xin lỗi vì lỡ lời',
    text: 'Tôi xin lỗi vì vừa rồi trêu hơi quá tay, mình bỏ qua và đánh một ván thật vui nhé.',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.1,
    eventTriggerBoost: 0.04
  },
  {
    id: 'sp_soothe_2',
    kind: 'speech',
    tone: 'soothe',
    label: 'Làm dịu không khí (Rạn nứt)',
    text: 'Tôi thấy bạn đang khó chịu với tôi rồi… xin lỗi nhé, từ nước này tôi nghiêm túc lắng nghe bạn.',
    unlockLevel: 1,
    fracturedOnly: true,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.2,
    eventTriggerBoost: 0.06
  },
  {
    id: 'sp_soothe_3',
    kind: 'speech',
    tone: 'soothe',
    label: 'Chủ động làm hòa (Rạn nứt)',
    text: 'Đừng dỗi nữa mà, thắng thua trên bàn cờ chẳng quan trọng bằng việc tôi muốn ngồi đối diện bạn lâu hơn.',
    unlockLevel: 1,
    fracturedOnly: true,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 4,
    bluffChanceMod: -0.2,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_soothe_4',
    kind: 'speech',
    tone: 'soothe',
    label: 'Nhắc nghỉ thở nhẹ',
    text: 'Mình chậm lại một chút nhé, không cần vội vàng gì cả, tôi vẫn ở đây cùng bạn đến cuối ván.',
    unlockLevel: 3,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.12,
    eventTriggerBoost: 0.07
  },
  // Cà khịa (3)
  {
    id: 'sp_tease_1',
    kind: 'speech',
    tone: 'tease',
    label: 'Trêu dáng suy nghĩ',
    text: 'Cau mày thế kia là đang tính đòn sát chiêu, hay đang giấu một sai lầm nhỏ đấy?',
    unlockLevel: 1,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: 0.14,
    eventTriggerBoost: 0.06
  },
  {
    id: 'sp_tease_2',
    kind: 'speech',
    tone: 'tease',
    label: 'Hỏi khéo sự chú ý',
    text: 'Đang nhìn bàn cờ hay đang lén nhìn tôi thế, sao lượt này đi chậm hơn hẳn vậy?',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: 0.1,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_tease_3',
    kind: 'speech',
    tone: 'tease',
    label: 'Gài kèo nhỏ',
    text: 'Lỡ tay đi trượt ô thì đừng đổ lỗi cho ánh đèn nhé, tôi ghi lại hết trong biên bản đấy.',
    unlockLevel: 4,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: 0.2,
    eventTriggerBoost: 0.09
  },
  // Thăm dò (4)
  {
    id: 'sp_probe_1',
    kind: 'speech',
    tone: 'probe',
    label: 'Hỏi hướng tấn công',
    text: 'Cánh vua đang yên ắng quá nhỉ… bạn đang chờ tôi nhập thành rồi mới ra tay phải không?',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 1,
    affectionDelta: 1,
    bluffChanceMod: 0.15,
    eventTriggerBoost: 0.05
  },
  {
    id: 'sp_probe_2',
    kind: 'speech',
    tone: 'probe',
    label: 'Hỏi về biến cờ ưa thích',
    text: 'Nếu đổi vai cầm bên kia ở thế trận này, bạn sẽ đẩy tốt trung tâm hay điều Tượng trước?',
    unlockLevel: 2,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.05,
    eventTriggerBoost: 0.07
  },
  {
    id: 'sp_probe_3',
    kind: 'speech',
    tone: 'probe',
    label: 'Bắt bài bẫy ngầm',
    text: 'Nước vừa rồi bỏ hở một ô khá lạ… có phải bạn cố tình giăng mồi chờ tôi ăn quân không?',
    unlockLevel: 3,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: 0.22,
    eventTriggerBoost: 0.1
  },
  {
    id: 'sp_probe_4',
    kind: 'speech',
    tone: 'probe',
    label: 'Đọc nhịp tàn cuộc',
    text: 'Bạn thích giữ thật nhiều quân để đánh chiến thuật, hay thích đổi gọn vào tàn cuộc kỹ thuật?',
    unlockLevel: 4,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.08,
    eventTriggerBoost: 0.08
  },
  // Rủ rê (4)
  {
    id: 'sp_inv_1',
    kind: 'speech',
    tone: 'invite',
    label: 'Hẹn ván sau',
    text: 'Dù ván này ai thắng đi nữa, lát nữa mình làm thêm một ván đổi màu quân nữa nhé.',
    unlockLevel: 1,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: 0,
    eventTriggerBoost: 0.06
  },
  {
    id: 'sp_inv_2',
    kind: 'speech',
    tone: 'invite',
    label: 'Mời cùng phân tích',
    text: 'Kết thúc ván cờ rồi cùng ngồi mở Game Review xem lại những nước hay nhất với tôi được không?',
    unlockLevel: 2,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.06,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_inv_3',
    kind: 'speech',
    tone: 'invite',
    label: 'Rủ đi dạo sau giờ cờ',
    text: 'Xong buổi tối nay mà trời vẫn thoáng, bạn có muốn đi dạo cùng tôi một vòng không?',
    unlockLevel: 4,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 4,
    bluffChanceMod: -0.1,
    eventTriggerBoost: 0.12
  },
  {
    id: 'sp_inv_4',
    kind: 'speech',
    tone: 'invite',
    label: 'Hẹn chỗ ngồi cố định',
    text: 'Từ giờ chiếc ghế đối diện tôi lúc nào cũng giữ phần cho bạn, dù bạn muốn đánh mấy ván.',
    unlockLevel: 5,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 6,
    bluffChanceMod: -0.15,
    eventTriggerBoost: 0.15
  },
  // Đòn tâm lý (4)
  {
    id: 'sp_mg_1',
    kind: 'speech',
    tone: 'mindgame',
    label: 'Giả vờ nhìn nhầm',
    text: 'Ồ… hình như tôi vừa bỏ sót một biến chiếu rất nặng thì phải, bạn thấy chưa?',
    unlockLevel: 1,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.25,
    eventTriggerBoost: 0.08
  },
  {
    id: 'sp_mg_2',
    kind: 'speech',
    tone: 'mindgame',
    label: 'Đánh lạc hướng cánh',
    text: 'Tôi chuẩn bị dồn toàn lực sang cánh hậu đây, bạn nhớ lo phòng thủ kỹ bên đó nhé.',
    unlockLevel: 2,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.3,
    eventTriggerBoost: 0.1
  },
  {
    id: 'sp_mg_3',
    kind: 'speech',
    tone: 'mindgame',
    label: 'Áp lực im lặng ngược',
    text: 'Nếu tôi nói nước vừa rồi của bạn mới chính là điểm yếu quyết định, bạn tin không?',
    unlockLevel: 3,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.32,
    eventTriggerBoost: 0.12
  },
  {
    id: 'sp_mg_4',
    kind: 'speech',
    tone: 'mindgame',
    label: 'Đọc ngược tâm lý',
    text: 'Tôi biết bạn đang định dùng lời thoại để đánh lạc hướng tôi, nhưng tôi lại thích nhìn thẳng vào nước đi hơn.',
    unlockLevel: 5,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 3,
    bluffChanceMod: -0.25,
    eventTriggerBoost: 0.15
  }
];

export const DEFAULT_ACTION_MENU: InteractionMenuItem[] = [
  // Khiêu khích (5)
  {
    id: 'ac_taunt_1',
    kind: 'action',
    tone: 'taunt',
    label: 'Gõ nhẹ quân lên bàn',
    text: '*gõ nhẹ quân Mã lên mép bàn cờ rồi nhìn thẳng vào đối thủ*',
    unlockLevel: 1,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.14,
    eventTriggerBoost: 0.06
  },
  {
    id: 'ac_taunt_2',
    kind: 'action',
    tone: 'taunt',
    label: 'Chống cằm mỉm cười',
    text: '*chống cằm mỉm cười đầy tự tin như thể đã nhìn thấy chiếu hết*',
    unlockLevel: 1,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.16,
    eventTriggerBoost: 0.06
  },
  {
    id: 'ac_taunt_3',
    kind: 'action',
    tone: 'taunt',
    label: 'Gấp nhẹ sổ ghi chép',
    text: '*gấp gọn cuốn sổ khai cuộc lại và đẩy nhẹ sang một bên*',
    unlockLevel: 2,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.2,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_taunt_4',
    kind: 'action',
    tone: 'taunt',
    label: 'Bấm đồng hồ dứt khoát',
    text: '*đặt quân xuống rất êm rồi nhấn đồng hồ dứt khoát không một chút chần chừ*',
    unlockLevel: 3,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.22,
    eventTriggerBoost: 0.1
  },
  {
    id: 'ac_taunt_5',
    kind: 'action',
    tone: 'taunt',
    label: 'Xoay nhẹ quân Xe',
    text: '*xoay nhẹ quân Xe vừa ăn được giữa hai ngón tay trong lúc chờ lượt*',
    unlockLevel: 4,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: -1,
    bluffChanceMod: 0.25,
    eventTriggerBoost: 0.12
  },
  // Thân mật (6 — có mục mở ở Mốc 3–5 và Rạn nứt)
  {
    id: 'ac_int_1',
    kind: 'action',
    tone: 'intimate',
    label: 'Rót thêm tách trà ấm',
    text: '*rót thêm một tách trà ấm rồi nhẹ nhàng đẩy về phía đối diện*',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.06,
    eventTriggerBoost: 0.06
  },
  {
    id: 'ac_int_2',
    kind: 'action',
    tone: 'intimate',
    label: 'Khẽ mỉm cười dịu dàng',
    text: '*khẽ mỉm cười dịu dàng, gật đầu công nhận nỗ lực của đối thủ*',
    unlockLevel: 1,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.08,
    eventTriggerBoost: 0.05
  },
  {
    id: 'ac_int_3',
    kind: 'action',
    tone: 'intimate',
    label: 'Nhẹ giọng dỗ dành (Rạn nứt)',
    text: '*đặt tay rời khỏi bàn cờ, nghiêng người nhẹ giọng xin lỗi chân thành*',
    unlockLevel: 1,
    fracturedOnly: true,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 4,
    bluffChanceMod: -0.2,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_int_4',
    kind: 'action',
    tone: 'intimate',
    label: 'Chỉnh lại ánh đèn ấm',
    text: '*chỉnh lại chụp đèn cho dịu hơn để không khí quanh bàn cờ dễ chịu hơn*',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.08,
    eventTriggerBoost: 0.07
  },
  {
    id: 'ac_int_5',
    kind: 'action',
    tone: 'intimate',
    label: 'Nghiêng người lại gần',
    text: '*nghiêng người sát lại gần bàn cờ hơn, ánh mắt dừng lại lâu hơn một nhịp*',
    unlockLevel: 3,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 4,
    bluffChanceMod: -0.14,
    eventTriggerBoost: 0.1
  },
  {
    id: 'ac_int_6',
    kind: 'action',
    tone: 'intimate',
    label: 'Khẽ chạm mu bàn tay',
    text: '*khẽ chạm nhẹ vào mu bàn tay đang đặt cạnh mép bàn cờ rồi mỉm cười rất khẽ*',
    unlockLevel: 5,
    moodEffect: 'flustered',
    moodTurns: 3,
    affectionDelta: 6,
    bluffChanceMod: -0.18,
    eventTriggerBoost: 0.15
  },
  // Căng thẳng (5)
  {
    id: 'ac_tense_1',
    kind: 'action',
    tone: 'tense',
    label: 'Nhíu mày soi cánh vua',
    text: '*nhíu mày nhìn chằm chằm vào đường chéo dẫn thẳng tới cánh vua*',
    unlockLevel: 1,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.12,
    eventTriggerBoost: 0.06
  },
  {
    id: 'ac_tense_2',
    kind: 'action',
    tone: 'tense',
    label: 'Khoanh tay im lặng',
    text: '*khoanh tay tựa lưng ra ghế, giữ sự im lặng kéo dài vài giây đầy áp lực*',
    unlockLevel: 2,
    moodEffect: 'hurt',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.18,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_tense_3',
    kind: 'action',
    tone: 'tense',
    label: 'Ghi chú kín vào biên bản',
    text: '*cúi xuống ghi một dòng rất nhanh vào biên bản rồi khép bút lại*',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: 0.15,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_tense_4',
    kind: 'action',
    tone: 'tense',
    label: 'Đứng dậy đi quanh ghế',
    text: '*đứng dậy bước chậm một vòng rồi đặt tay lên thành ghế suy tính sâu*',
    unlockLevel: 3,
    moodEffect: 'annoyed',
    moodTurns: 2,
    affectionDelta: 0,
    bluffChanceMod: 0.2,
    eventTriggerBoost: 0.1
  },
  {
    id: 'ac_tense_5',
    kind: 'action',
    tone: 'tense',
    label: 'Siết nhẹ mép bàn',
    text: '*siết nhẹ mép bàn cờ khi thấy đòn phản công sắp chạm ngưỡng bùng nổ*',
    unlockLevel: 4,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: 0.24,
    eventTriggerBoost: 0.12
  },
  // Bàn cờ (5)
  {
    id: 'ac_brd_1',
    kind: 'action',
    tone: 'board',
    label: 'Chỉnh ngay ngắn quân cờ',
    text: '*nhẹ nhàng chỉnh lại một quân Tốt bị lệch về đúng tâm ô cờ*',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 1,
    affectionDelta: 1,
    bluffChanceMod: -0.05,
    eventTriggerBoost: 0.04
  },
  {
    id: 'ac_brd_2',
    kind: 'action',
    tone: 'board',
    label: 'Sắp gọn quân đã bắt',
    text: '*sắp xếp lại hàng quân đã ăn thành một đường thẳng gọn gàng bên cạnh bàn*',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 1,
    affectionDelta: 1,
    bluffChanceMod: 0,
    eventTriggerBoost: 0.04
  },
  {
    id: 'ac_brd_3',
    kind: 'action',
    tone: 'board',
    label: 'Dừng tay trên ô trống',
    text: '*đưa tay lơ lửng phía trên hai quân khác nhau rồi rút lại trong tích tắc*',
    unlockLevel: 2,
    moodEffect: 'flustered',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: 0.22,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_brd_4',
    kind: 'action',
    tone: 'board',
    label: 'Chỉ nhẹ đường chéo',
    text: '*khẽ lướt ngón tay qua không trung như đang vẽ lại một đường chéo ẩn*',
    unlockLevel: 3,
    moodEffect: 'hyped',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: 0.12,
    eventTriggerBoost: 0.09
  },
  {
    id: 'ac_brd_5',
    kind: 'action',
    tone: 'board',
    label: 'Gõ nhẹ vào Vua trước giờ G',
    text: '*chạm khẽ lên đỉnh quân Vua của mình như lời tự nhắc giữ vững phòng tuyến*',
    unlockLevel: 4,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.1,
    eventTriggerBoost: 0.08
  },
  // Nhịp thở (5)
  {
    id: 'ac_br_1',
    kind: 'action',
    tone: 'breath',
    label: 'Hít sâu lấy lại bình tĩnh',
    text: '*hít một hơi thật sâu, thả lỏng vai rồi mới đưa mắt trở lại bàn cờ*',
    unlockLevel: 1,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: -0.08,
    eventTriggerBoost: 0.04
  },
  {
    id: 'ac_br_2',
    kind: 'action',
    tone: 'breath',
    label: 'Thở phào sau nước chiếu',
    text: '*khẽ thở phào một tiếng rõ nhẹ rồi bật cười tự giễu chính mình*',
    unlockLevel: 1,
    moodEffect: 'happy' as never,
    moodTurns: 1,
    affectionDelta: 2,
    bluffChanceMod: -0.05,
    eventTriggerBoost: 0.06
  },
  {
    id: 'ac_br_3',
    kind: 'action',
    tone: 'breath',
    label: 'Nhấp một ngụm nước mát',
    text: '*nhấp một ngụm nước mát rồi đặt ly nhẹ xuống để đầu óc tỉnh táo hơn*',
    unlockLevel: 2,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 1,
    bluffChanceMod: -0.06,
    eventTriggerBoost: 0.05
  },
  {
    id: 'ac_br_4',
    kind: 'action',
    tone: 'breath',
    label: 'Lắng nghe tiếng đồng hồ',
    text: '*nhắm mắt hai giây lắng nghe nhịp tích tắc yên ả của căn phòng*',
    unlockLevel: 3,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 2,
    bluffChanceMod: -0.12,
    eventTriggerBoost: 0.08
  },
  {
    id: 'ac_br_5',
    kind: 'action',
    tone: 'breath',
    label: 'Thả lỏng chờ đối thủ (Rạn nứt)',
    text: '*ngồi thẳng dậy với ánh mắt ôn hòa, kiên nhẫn chờ đối thủ dịu lòng lại*',
    unlockLevel: 1,
    fracturedOnly: true,
    moodEffect: 'calm',
    moodTurns: 2,
    affectionDelta: 3,
    bluffChanceMod: -0.18,
    eventTriggerBoost: 0.07
  }
];

// Clean up any non-BotMoodType moodEffect value in default data
DEFAULT_ACTION_MENU.forEach((item) => {
  if ((item.moodEffect as string) === 'happy') {
    item.moodEffect = 'hyped';
  }
});

export function getEffectiveSpeechMenu(waifu?: WaifuCharacter | null): InteractionMenuItem[] {
  if (waifu?.speechMenu && waifu.speechMenu.length > 0) {
    return waifu.speechMenu;
  }
  return DEFAULT_SPEECH_MENU;
}

export function getEffectiveActionMenu(waifu?: WaifuCharacter | null): InteractionMenuItem[] {
  if (waifu?.actionMenu && waifu.actionMenu.length > 0) {
    return waifu.actionMenu;
  }
  return DEFAULT_ACTION_MENU;
}

export function isMenuItemUnlocked(
  item: InteractionMenuItem,
  currentLevel: number,
  fracturedState?: FracturedState | null
): { unlocked: boolean; reason?: string } {
  if (item.fracturedOnly) {
    if (fracturedState) return { unlocked: true };
    return {
      unlocked: false,
      reason: 'Chỉ mở khi Rạn nứt'
    };
  }
  const req = Math.max(1, Math.min(5, item.unlockLevel || 1));
  if (currentLevel >= req) {
    return { unlocked: true };
  }
  return {
    unlocked: false,
    reason: `Cần Mốc ${req}`
  };
}

export function getNewlyUnlockedMenuIds(
  items: InteractionMenuItem[],
  currentLevel: number,
  fracturedState: FracturedState | null | undefined,
  seenIds: string[] | undefined
): string[] {
  const seen = new Set(seenIds ?? []);
  return items
    .filter((it) => {
      if (it.unlockLevel <= 1 && !it.fracturedOnly) return false;
      if (seen.has(it.id)) return false;
      return isMenuItemUnlocked(it, currentLevel, fracturedState).unlocked;
    })
    .map((it) => it.id);
}
