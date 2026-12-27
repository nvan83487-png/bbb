import type {
  BoardSkinConfig,
  PageBgConfig,
  PageBgPresetItem,
  PiecePresetMeta,
  SquarePresetItem,
  WaifuCharacter
} from '../types/chess';

export const SQUARE_ONLY_DEFAULTS: Pick<
  BoardSkinConfig,
  | 'lightSquare'
  | 'darkSquare'
  | 'lastMoveLightColor'
  | 'lastMoveDarkColor'
  | 'selectedSquareColor'
  | 'checkSquareColor'
  | 'legalHintColor'
  | 'coordColor'
  | 'squareOpacity'
  | 'squareRadius'
  | 'squareGap'
  | 'squareTexture'
  | 'coordMode'
  | 'lightSquareImage'
  | 'darkSquareImage'
  | 'squareImageTint'
> = {
  lightSquare: '#e2dcd0',
  darkSquare: '#5b635a',
  lastMoveLightColor: '#c8a96e',
  lastMoveDarkColor: '#9b7e48',
  selectedSquareColor: '#c8a96e',
  checkSquareColor: '#c2544f',
  legalHintColor: '#c8a96e',
  coordColor: '',
  squareOpacity: 1,
  squareRadius: 0,
  squareGap: 0,
  squareTexture: 'flat',
  coordMode: 'inside',
  lightSquareImage: '',
  darkSquareImage: '',
  squareImageTint: 0.25
};

export const DEFAULT_SKIN: BoardSkinConfig = {
  ...SQUARE_ONLY_DEFAULTS,
  boardImage: '',
  boardImageOpacity: 0.72,
  boardBorderColor: 'rgba(235, 228, 214, 0.16)',
  boardBorderWidth: 1,
  boardBorderImage: '',
  boardRadius: 6,
  frameBgColor: '#171a20',
  frameBgImage: '',
  frameBgOpacity: 0.25,
  frameBorderColor: 'rgba(235, 228, 214, 0.14)',
  frameBorderWidth: 1,
  piecePreset: 'classic',
  customPieces: {}
};

export const PIECE_SKIN_PRESETS: PiecePresetMeta[] = [
  {
    id: 'classic',
    name: 'Staunton cổ điển',
    shortDesc: 'Bộ quân mặc định cân đối, chuẩn thi đấu.',
    swatchLight: '#f8fafc',
    swatchDark: '#1e2436'
  },
  {
    id: 'neo',
    name: 'Neo / Hiện đại',
    shortDesc: 'Nét gọn, tương phản cao trên cả nền sáng & tối.',
    swatchLight: '#ffffff',
    swatchDark: '#181e2c'
  },
  {
    id: 'gothic',
    name: 'Hoàng gia / Gothic',
    shortDesc: 'Viền trang trí mảnh, dáng vương giả sắc sảo.',
    swatchLight: '#f4efe6',
    swatchDark: '#1b1626'
  },
  {
    id: 'minimal',
    name: 'Tối giản / Tactile',
    shortDesc: 'Khối phẳng, viền sắc, cực rõ khi bật phân tích.',
    swatchLight: '#eef2f6',
    swatchDark: '#232936'
  },
  {
    id: 'brass_ivory',
    name: 'Đồng & Ngà',
    shortDesc: 'Tông ấm sang trọng, hợp bàn gỗ & obsidian.',
    swatchLight: '#f3e5c7',
    swatchDark: '#5b3f24'
  },
  {
    id: 'glass',
    name: 'Kính mờ / Viền mảnh',
    shortDesc: 'Trong mờ tinh tế, viền tự thích ứng màu ô.',
    swatchLight: 'rgba(255,255,255,0.68)',
    swatchDark: 'rgba(24,32,52,0.72)'
  }
];

export const BOARD_SKIN_PRESETS: SquarePresetItem[] = [
  { id: 'twilight', name: 'Cẩm thạch tím', lightSquare: '#ded9e8', darkSquare: '#4e597c', squareTexture: 'flat', squareOpacity: 1, squareRadius: 0, squareGap: 0 },
  { id: 'walnut', name: 'Gỗ óc chó', lightSquare: '#edd9b8', darkSquare: '#8c5a3c', squareTexture: 'wood', squareOpacity: 1, squareRadius: 0, squareGap: 0 },
  { id: 'tournament', name: 'Xanh đấu trường', lightSquare: '#ebecd0', darkSquare: '#648653', squareTexture: 'flat', squareOpacity: 1, squareRadius: 0, squareGap: 0 },
  { id: 'obsidian', name: 'Đêm obsidian', lightSquare: '#cfd6e3', darkSquare: '#2c3448', squareTexture: 'flat', squareOpacity: 1, squareRadius: 0, squareGap: 0 },
  {
    id: 'black_gold_marble',
    name: 'Đá cẩm thạch đen-vàng',
    lightSquare: '#e6d8b8',
    darkSquare: '#232028',
    lastMoveLightColor: '#e2bd64',
    lastMoveDarkColor: '#9c782a',
    checkSquareColor: '#ef4444',
    legalHintColor: '#e2bd64',
    squareTexture: 'marble',
    squareOpacity: 1,
    squareRadius: 0,
    squareGap: 0
  },
  {
    id: 'mahogany',
    name: 'Gỗ gụ cổ điển',
    lightSquare: '#e4c7a3',
    darkSquare: '#5e2c22',
    lastMoveLightColor: '#dfb462',
    lastMoveDarkColor: '#a67b33',
    checkSquareColor: '#dc2626',
    legalHintColor: '#e8c47a',
    squareTexture: 'wood',
    squareOpacity: 1,
    squareRadius: 0,
    squareGap: 0
  },
  {
    id: 'ice_slate',
    name: 'Băng tuyết',
    lightSquare: '#e3f1f8',
    darkSquare: '#4b6b84',
    lastMoveLightColor: '#7dd3fc',
    lastMoveDarkColor: '#0284c7',
    selectedSquareColor: '#38bdf8',
    checkSquareColor: '#f43f5e',
    legalHintColor: '#38bdf8',
    squareTexture: 'gloss',
    squareOpacity: 0.94,
    squareRadius: 2,
    squareGap: 1
  },
  {
    id: 'vintage_parchment',
    name: 'Giấy da / Vintage',
    lightSquare: '#f2e6cf',
    darkSquare: '#9c8364',
    lastMoveLightColor: '#d9aa59',
    lastMoveDarkColor: '#a37b3b',
    selectedSquareColor: '#92400e',
    checkSquareColor: '#b91c1c',
    legalHintColor: '#b45309',
    squareTexture: 'dots',
    squareOpacity: 1,
    squareRadius: 0,
    squareGap: 0
  },
  {
    id: 'cyber_slate',
    name: 'Cyberpunk xám-xanh lạnh',
    lightSquare: '#8ea3b8',
    darkSquare: '#16202e',
    lastMoveLightColor: '#22d3ee',
    lastMoveDarkColor: '#0e7490',
    selectedSquareColor: '#a78bfa',
    checkSquareColor: '#f43f5e',
    legalHintColor: '#22d3ee',
    squareTexture: 'dots',
    squareOpacity: 0.96,
    squareRadius: 3,
    squareGap: 1
  },
  {
    id: 'monochrome',
    name: 'Tối giản Monochrome',
    lightSquare: '#d8d9df',
    darkSquare: '#343640',
    lastMoveLightColor: '#a1a1aa',
    lastMoveDarkColor: '#52525b',
    selectedSquareColor: '#f4f4f5',
    checkSquareColor: '#ef4444',
    legalHintColor: '#e4e4e7',
    squareTexture: 'flat',
    squareOpacity: 1,
    squareRadius: 0,
    squareGap: 0
  },
  {
    id: 'frosted_glass',
    name: 'Kính mờ',
    lightSquare: '#e6ebf5',
    darkSquare: '#28324a',
    lastMoveLightColor: '#a78bfa',
    lastMoveDarkColor: '#6d5ae6',
    selectedSquareColor: '#7c6af6',
    checkSquareColor: '#fb7185',
    legalHintColor: '#c4b5fd',
    squareTexture: 'gloss',
    squareOpacity: 0.56,
    squareRadius: 4,
    squareGap: 2
  }
];

export const PAGE_BG_PRESETS: PageBgPresetItem[] = [
  {
    id: 'obsidian',
    name: 'Obsidian',
    color: '#111317',
    gradient:
      'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(200, 169, 110, 0.06), transparent 65%), linear-gradient(180deg, #14171d 0%, #111317 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.15
  },
  {
    id: 'charcoal',
    name: 'Than chì',
    color: '#131418',
    gradient:
      'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(148, 163, 184, 0.12), transparent 62%), linear-gradient(180deg, #17181d 0%, #0d0e12 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.28
  },
  {
    id: 'rainy_night',
    name: 'Đêm mưa',
    color: '#09111c',
    gradient:
      'radial-gradient(ellipse 60% 55% at 22% 18%, rgba(56, 189, 248, 0.14), transparent 62%), radial-gradient(ellipse 65% 50% at 82% 82%, rgba(99, 102, 241, 0.14), transparent 65%), linear-gradient(180deg, #0b1625 0%, #070b12 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.3
  },
  {
    id: 'muted_sunset',
    name: 'Hoàng hôn trầm',
    color: '#181018',
    gradient:
      'radial-gradient(ellipse 65% 55% at 18% 12%, rgba(244, 114, 182, 0.14), transparent 64%), radial-gradient(ellipse 60% 48% at 85% 24%, rgba(245, 158, 11, 0.12), transparent 65%), linear-gradient(180deg, #1f121b 0%, #0d0b12 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.28
  },
  {
    id: 'mist',
    name: 'Sương khói',
    color: '#12171d',
    gradient:
      'radial-gradient(ellipse 75% 55% at 50% 10%, rgba(203, 213, 225, 0.14), transparent 65%), linear-gradient(160deg, #1a222b 0%, #0d1117 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.24
  },
  {
    id: 'night_forest',
    name: 'Rừng đêm',
    color: '#0a1412',
    gradient:
      'radial-gradient(ellipse 62% 52% at 20% 20%, rgba(52, 211, 153, 0.12), transparent 64%), radial-gradient(ellipse 55% 48% at 85% 80%, rgba(20, 184, 166, 0.09), transparent 64%), linear-gradient(180deg, #0d1a17 0%, #070d0c 100%)',
    overlayTone: 'dark',
    overlayOpacity: 0.3
  }
];

export const DEFAULT_PAGE_BG: PageBgConfig = {
  presetId: 'obsidian',
  color: '#111317',
  gradient: PAGE_BG_PRESETS[0].gradient,
  image: '',
  opacity: 0.85,
  blur: 0,
  overlayOpacity: 0.15,
  overlayTone: 'dark',
  autoByWaifu: false,
  lockedManual: false
};

export const DEFAULT_WAIFUS: WaifuCharacter[] = [
  {
    id: 'waifu-selene',
    name: 'Selene Von Clair',
    elo: 1450,
    role: 'Nữ Hoàng Bạc',
    personality: 'Điềm tĩnh, tao nhã, hay cà khịa',
    description:
      'Quý cô chiến thuật nổi tiếng với phong cách kiểm soát trung tâm và những đòn phản công sắc lạnh dưới ánh trăng.',
    avatar: '/src/assets/images/waifu_selene_1797961883473.jpg',
    isDefault: true,
    accentColor: '#7c6af6',
    pageBgPreset: 'obsidian',
    dialogues: {
      START: [
        'Một tách trà đêm và 64 ô cờ… hy vọng anh đủ kiên nhẫn để theo kịp tôi.',
        'Đừng vội vàng. Trên bàn cờ này, sự hấp tấp luôn phải trả giá đắt.',
        'Mời anh đi nước đầu. Tôi rất tò mò muốn xem anh định dựng kịch bản gì.',
        'Ánh trăng đêm nay khá yên tĩnh, rất thích hợp để kiểm tra độ sắc bén của anh.',
        'Hãy đặt điện thoại xuống và tập trung nào. Tôi không thích thắng một đối thủ lơ đãng.',
        'Khai cuộc tốt không đảm bảo chiến thắng, nhưng khai cuộc tệ thì chắc chắn chóng tàn.',
        'Mỗi quân cờ đều có lý do tồn tại của nó. Đừng lãng phí chúng chỉ vì thói quen.',
        'Nếu anh định dùng mấy bẫy khai cuộc phổ thông, tôi khuyên anh nên nghĩ lại đấy.',
        'Nào, để xem hôm nay anh tiến bộ thêm được bao nhiêu so với lần trước.',
        'Bàn cờ đã sẵn sàng. Mong rằng anh đủ lịch thiệp để giữ thế trận cân bằng qua 15 nước.',
        'Sẵn sàng rồi chứ? Hôm nay tôi không định nương tay một chút nào đâu.'
      ],
      PLAYER_GOOD_MOVE: [
        'Khá lắm. Không ngờ anh vẫn nhìn ra được biến hóa đó.',
        'Một nước đi có chiều sâu. Cuộc chơi bắt đầu thú vị hơn rồi đấy.',
        'Ồ? Lần này tôi buộc phải đánh giá lại trình độ của anh.',
        'Tinh tế đấy. Anh vừa tước mất một ý tưởng rất đẹp của tôi.',
        'Chuẩn xác hơn tôi nghĩ. Xem ra anh không chỉ ngồi ngắm avatar đối thủ.',
        'Hừm… vị trí quân của anh bỗng nhiên trở nên khá khó chịu rồi.',
        'Đòn phòng thủ đó rất tỉnh táo. Tôi công nhận nước này.',
        'Một pha điều quân gọn gàng. Đáng tiếc là tôi vẫn còn vài quân bài tẩy.',
        'Không tệ chút nào. Ít ra anh cũng biết cách làm chậm nhịp tấn công của tôi.',
        'Đúng là nước mạnh nhất trên bàn. Anh đang khiến tôi phải tính sâu hơn đấy.',
        'Một nước đi sắc sảo. Tiếp tục giữ cái đầu lạnh như thế nhé.'
      ],
      PLAYER_BLUNDER: [
        'Chao ôi, đó là một sai lầm đầy hào phóng… tôi xin nhận nhé.',
        'Anh định thí quân để thử lòng tôi, hay đơn giản là không nhìn thấy?',
        'Thật đáng tiếc. Thế trận đẹp đẽ vừa rồi bỗng chốc rạn nứt.',
        'Tôi vừa chớp mắt một giây thôi mà anh đã tặng quà rồi sao?',
        'Nước đó có lẽ hơi… lãng mạn quá mức so với thực tế trên bàn cờ.',
        'Ồ, một lỗ hổng hoàn hảo. Đừng trách tôi khi tôi khai thác nó ngay lập tức.',
        'Chắc anh đang vội đi đâu đó nên mới đẩy quân như vậy?',
        'Cảm ơn vì sự hảo tâm hiếm có. Tôi sẽ ghi nhớ khoảnh khắc này.',
        'Nếu anh có nút đi lại, đây chắc chắn là lúc hợp lý nhất để bấm đấy.',
        'Sai lầm nhỏ tạo nên vết nứt lớn. Anh vừa tự mở cửa thành cho tôi rồi.',
        'Quả là một món quà bất ngờ. Để xem anh xoay sở tiếp ra sao.'
      ],
      CHECK: [
        'Chiếu. Con đường lui của anh đang hẹp dần rồi.',
        'Đức vua của anh có vẻ hơi lo lắng thì phải… Chiếu.',
        'Nhịp điệu thuộc về tôi rồi. Chiếu tướng.',
        'Xin lỗi vì làm phiền giấc ngủ của hoàng gia, nhưng mà — Chiếu.',
        'Đừng đứng yên nữa, vua của anh cần tìm chỗ trú mới rồi đấy. Chiếu.',
        'Một cú gõ nhẹ nhắc nhở rằng phòng tuyến của anh đang hở. Chiếu.',
        'Chiếu tướng. Liệu anh sẽ che chắn hay chạy trốn đây?',
        'Tôi đang kéo dây cương chặt hơn một chút. Chiếu.',
        'Ô an toàn không còn nhiều đâu nhé. Chiếu.',
        'Mời anh xử lý tình huống này trước đã. Chiếu tướng.',
        'Chỉ một bước nữa thôi là kết thúc vở kịch. Chiếu.'
      ],
      CAPTURE: [
        'Xin phép dọn bớt một vật cản khỏi tầm mắt nhé.',
        'Món quân này đứng sai vị trí quá lâu rồi.',
        'Gọn gàng và chính xác — đúng phong cách của tôi.',
        'Một quân ít đi, khoảng thở rộng thêm. Tôi nhận nhé.',
        'Anh bỏ quên nó ở đây hơi lâu đấy, tôi đành cất hộ vậy.',
        'Lực lượng trên bàn cờ vừa nghiêng thêm một nấc về phía tôi.',
        'Không gian trung tâm thoáng hơn hẳn rồi. Cảm ơn anh.',
        'Một cuộc trao đổi hoàn toàn có lợi cho tôi.',
        'Bàn cờ gọn gàng hơn hẳn khi bớt đi quân phiền phức này.',
        'Mất một quân chủ lực luôn đau, nhưng anh vẫn còn cơ hội cứu vãn… có lẽ vậy.',
        'Tính toán đã khép kín. Quân cờ này dừng cuộc chơi tại đây.'
      ],
      WIN: [
        'Cảm ơn vì một ván cờ dễ chịu. Về luyện thêm chút nữa nhé.',
        'Kết cục đã được an bài từ vài nước trước rồi. Muốn thử lại không?',
        'Đừng quá thất vọng, thua trước Nữ Hoàng Bạc cũng là một vinh dự mà.',
        'Một ván đấu thanh lịch. Lần sau anh hãy giữ vững sự tập trung lâu hơn nhé.',
        'Trà vẫn chưa nguội hẳn mà ván cờ đã khép lại rồi.',
        'Tôi thắng rồi. Nếu muốn phục thù, tôi luôn sẵn lòng cho anh một ván nữa.',
        'Thật ra anh đã có vài khoảnh khắc khá sáng, chỉ là chưa đủ để lật ngược tình thế.',
        'Chiến thắng nhờ sự kiên nhẫn. Lần sau đừng để tôi bắt bài sớm như thế.',
        'Mọi quân cờ đều đã làm tròn vai. Cảm ơn anh vì buổi tối thú vị.',
        'Ván này thuộc về tôi. Anh cầm màu quân kia thử lại xem sao?',
        'Đừng chau mày thế chứ, thất bại là cách nhanh nhất để nhớ một biến cờ.'
      ],
      LOSE: [
        '…Khá thật đấy. Tôi đã chủ quan và phải trả giá.',
        'Chúc mừng anh. Đã lâu lắm rồi mới có người ép tôi đến bước đường này.',
        'Một chiến thắng xứng đáng. Tôi sẽ ghi nhớ nước cờ kết thúc đó.',
        'Không ngờ anh lại giấu bài kỹ đến thế. Lần này tôi chịu thua.',
        'Hừm… vị thế hoàn toàn đảo chiều chỉ sau một sai lầm của tôi. Giỏi lắm.',
        'Thú nhận đi, ván này anh đã đánh hết sức đúng không?',
        'Chấp nhận thất bại một cách thanh lịch cũng là nghệ thuật. Anh thắng rồi.',
        'Nước phối hợp cuối cùng đẹp đến mức tôi không thể phàn nàn nổi.',
        'Thú vị đấy. Cuối cùng tôi cũng tìm được đối thủ khiến mình phải dè chừng.',
        'Được rồi, một điểm cho anh. Nhưng đừng vội đắc ý, ván sau tôi sẽ khác.',
        'Tôi đã đánh giá thấp sức tấn công của anh. Chúc mừng chiến thắng.'
      ],
      DRAW: [
        'Hòa cờ à? Một sự cân bằng đầy tinh tế.',
        'Không ai chịu nhường bước… thú vị lắm, hẹn gặp ở ván tái đấu.',
        'Một kết cục công bằng cho cả hai. Dù tôi vẫn thấy mình còn chút tiếc nuối.',
        'Sự phòng thủ của anh dẻo dai hơn tôi tưởng. Chia đôi điểm số vậy.',
        '64 ô cờ khép lại không kẻ thắng người bại. Rất hiếm khi tôi chịu hòa đấy.',
        'Ván cờ căng thẳng tới tận tàn cuộc. Cả hai đều xứng đáng một lời khen.',
        'Cân sức cân tài thật sao? Để ván tiếp theo phân định rõ ràng hơn nhé.',
        'Nếu thêm một chút liều lĩnh, kết quả đã khác rồi. Hòa nhé.',
        'Gọn gàng và tôn trọng nhau. Tôi thích những ván cờ giữ nhịp như thế.',
        'Thôi được, coi như hôm nay ánh trăng đứng về phía hòa giải.',
        'Bất phân thắng bại. Một tách trà mừng sự ngang tài ngang sức nào.'
      ]
    },
    eventChance: 0.18,
    eventCooldown: 3,
    relationshipLevels: [
      {
        level: 1,
        name: 'Xa lạ',
        threshold: 0,
        description: 'Cuộc hẹn đầu tiên bên tách trà đêm và bàn cờ bạc.',
        greeting: 'Chào anh. Để xem sự lịch thiệp của anh có đi kèm kỹ năng không.',
        attitude: 'Khách sáo, điềm đạm'
      },
      {
        level: 2,
        name: 'Quen biết',
        threshold: 30,
        description: 'Cô ấy đã nhớ tên và thói quen khai cuộc của bạn.',
        greeting: 'Trà vẫn còn ấm. Tôi đoán hôm nay anh sẽ lại mở quân quen thuộc.',
        attitude: 'Tinh tế, bớt xa cách'
      },
      {
        level: 3,
        name: 'Thân thiết',
        threshold: 80,
        description: 'Hai người thường xuyên đấu muộn và trêu nhau từng nước cờ.',
        greeting: 'Đêm nay anh đến đúng giờ đấy. Có muốn nghe tôi nhận xét thẳng thắn không?',
        attitude: 'Tao nhã, hay trêu nhẹ'
      },
      {
        level: 4,
        name: 'Thấu hiểu',
        threshold: 150,
        description: 'Chỉ cần nhìn nhịp đi quân, cô ấy hiểu cả tâm trạng bạn.',
        greeting: 'Chẳng cần lời hoa mỹ. Từng nước cờ của anh đều rất rõ ràng với tôi.',
        attitude: 'Tin cậy, dịu dàng kín đáo'
      },
      {
        level: 5,
        name: 'Gắn kết',
        threshold: 250,
        description: 'Dưới ánh trăng này, bàn cờ bạc chỉ còn dành riêng cho hai người.',
        greeting: 'Dù thắng hay thua, chỗ ngồi đối diện tôi luôn thuộc về anh.',
        attitude: 'Đặc biệt thân mật'
      }
    ],
    midGameEvents: [
      {
        id: 'selene_tea',
        title: 'Nhấp ngụm trà đêm',
        description: 'Tâm lý bình tĩnh trở lại · +3 Thân mật',
        dialogue: 'Một ngụm trà bá tước ấm áp… đầu óc tỉnh táo hẳn rồi. Mời anh đi tiếp.',
        effectType: 'tea_break',
        eloDelta: 0,
        durationTurns: 1,
        affectionDelta: 3,
        moodOverride: 'calm'
      },
      {
        id: 'selene_moon_focus',
        title: 'Ánh trăng soi bàn cờ',
        description: 'Tăng 150 ELO trong 2 lượt',
        dialogue: 'Khoảnh khắc yên lặng tuyệt đối… tôi nhìn xuyên qua cả 3 nước tới rồi.',
        effectType: 'focus_boost',
        eloDelta: 150,
        durationTurns: 2,
        moodOverride: 'hyped'
      },
      {
        id: 'selene_slip',
        title: 'Lơ đãng ngắm trăng',
        description: 'Tạm giảm 150 ELO trong 2 lượt',
        dialogue: 'Ồ, thứ lỗi… ánh trăng ngoài cửa sổ vừa làm tôi phân tâm mất một nhịp.',
        effectType: 'focus_drop',
        eloDelta: -150,
        durationTurns: 2,
        moodOverride: 'flustered',
        blunderBonus: 0.08
      },
      {
        id: 'selene_counter',
        title: 'Đổi nhịp phản công',
        description: 'Ưu tiên ăn quân & chiếu trong 2 lượt',
        dialogue: 'Thăm dò đủ rồi. Giờ đến lượt Nữ Hoàng Bạc áp đặt nhịp điệu.',
        effectType: 'aggressive',
        eloDelta: 90,
        durationTurns: 2,
        attackBias: 36,
        moodOverride: 'hyped'
      }
    ],
    endEvents: {
      WIN: {
        title: 'Khúc Trà Dưới Ánh Trăng',
        dialogue: 'Ván cờ đã khép lại, nhưng tách trà của anh vẫn còn ấm. Ngồi thêm với tôi một lát nhé?'
      },
      LOSE: {
        title: 'Vương Miện Nghiêng Bóng',
        dialogue: '…Lần đầu tiên tôi mỉm cười khi thua một ván cờ. Anh thật sự khiến tôi phải ghi nhớ đêm nay.'
      },
      DRAW: {
        title: 'Điểm Cân Bằng Hiếm Có',
        dialogue: 'Một sự hòa hợp tuyệt đẹp giữa hai lối đánh. Có lẽ chúng ta hợp nhau hơn tôi nghĩ đấy.'
      }
    },
    chatDialogues: {
      CHAT_TAUNT: [
        'Hừm, lời khiêu khích khá táo bạo đấy. Để xem anh chống đỡ nổi bao nhiêu nước.',
        'Đừng lấy sự kiêu ngạo thay cho tính toán trên bàn cờ chứ.',
        'Châm ngòi tâm lý với tôi à? Khá thú vị… nhưng tôi không dễ lung lay đâu.',
        'Cẩn thận đấy, anh vừa khiến tôi muốn đẩy nhanh ván cờ hơn một chút rồi.'
      ],
      CHAT_PLEAD: [
        'Anh đang năn nỉ Nữ Hoàng Bạc nương tay sao? Khá dễ thương đấy.',
        'Thôi được, ánh mắt đó làm tôi hơi mềm lòng… tôi sẽ chậm nhịp lại một chút.',
        'Không ngờ có ngày anh lại xin tha giữa trung cuộc. Để tôi suy nghĩ nhé.',
        'Một lời xin nhẹ tay đổi lấy một tách trà sau ván cờ — anh thấy sao?'
      ],
      CHAT_COMPLIMENT: [
        'Ồ… lời khen bất ngờ đấy. Cảm ơn anh, tôi sẽ cố giữ phong độ này.',
        'Biết cách nói chuyện thế này thảo nào tôi lại thích đấu với anh.',
        'Khéo miệng quá rồi đấy… nhưng mà tôi không ghét nghe điều đó đâu.',
        'Anh đang định làm tôi mất tập trung bằng lời ngọt ngào à? Cũng hơi hiệu quả rồi đấy.'
      ],
      CHAT_ACTION: [
        'Này… hành động đó khiến nhịp tính toán của tôi khựng lại mất một giây đấy.',
        'Một cử chỉ hơi táo bạo giữa ván cờ nghiêm túc nhỉ… tôi bật cười mất rồi.',
        'Thôi nào, đừng làm không khí quanh bàn cờ trở nên khó tập trung thế chứ.',
        'Khó đỡ thật đấy… tới lượt anh hay tới lượt tôi đây nhỉ?'
      ],
      CHAT_CASUAL: [
        'Buổi tối yên tĩnh thế này, vừa nhấp trà vừa đấu cờ thật dễ chịu.',
        'Tôi thích cách anh kiên nhẫn đọc từng nước hơn là vội vã.',
        'Nếu anh tò mò về phong cách của tôi, cứ thử ép tôi vào thế khó xem sao.',
        'Còn nhiều đêm trăng phía trước, anh không cần vội đâu.'
      ]
    }
  },
  {
    id: 'waifu-akari',
    name: 'Akari Hoshino',
    elo: 850,
    role: 'Đàn em CLB Cờ Vua',
    personality: 'Nhiệt huyết, hơi tsundere, hay cười',
    description:
      'Thành viên năm nhất đầy năng lượng của câu lạc bộ cờ vua. Rất thích các ván cờ mở thoáng và đôi khi đi hơi vội khi quá hào hứng.',
    avatar: '/src/assets/images/waifu_akari_1797961881988.jpg',
    isDefault: true,
    accentColor: '#f59e0b',
    pageBgPreset: 'muted_sunset',
    dialogues: {
      START: [
        'Hôm nay anh không được nhường em đâu nhé! Em đã ôn khai cuộc cả tối qua rồi đấy!',
        'Sẵn sàng chưa nào? Ván này em quyết tâm lấy lại danh dự CLB!',
        'Chào mừng đến bàn cờ của Akari! Em cầm màu nào cũng chẳng ngán đâu!',
        'Em vừa mua bộ ghi chép cờ vua mới, để xem hôm nay ai phải chép bài nhé!',
        'Đừng cười khi em mở tốt biên đấy, chiến thuật bí mật của em cả đấy!',
        'Mỗi ván thua là một kinh nghiệm, nhưng ván này em định thắng cơ!',
        'Bắt đầu thôi nào! Không được đi lâu quá làm em hồi hộp nha!',
        'Hôm nay tinh thần em đang lên 120%, anh cẩn thận đấy!',
        'Chơi đẹp, không chơi xấu, nhưng em sẽ tấn công hết ga luôn!',
        'Nào nào, khai cuộc yêu thích của anh là gì, cho em xem thử đi!'
      ],
      PLAYER_GOOD_MOVE: [
        'Ơ kìa… nước đó hay thế! Anh học lỏm ở đâu vậy hả?',
        'Khoan đã, đừng có chơi nghiêm túc đột ngột như thế chứ!',
        'Chà… em phải nghĩ kỹ lại chiến thuật rồi đây.',
        'Woa, nước đó đẹp thật đấy… nhưng mà em vẫn chưa thua đâu nha!',
        'Ủa sao anh nhìn ra chỗ đó hay vậy? Cho em xin 10 giây định thần lại!',
        'Hừ, đúng là không thể coi thường anh được mà!',
        'Nước này căng quá! Tự nhiên em thấy hơi lo rồi đó…',
        'Anh mới đọc sách cờ vua tối qua phải không? Khai thật đi!',
        'Đẹp ghê luôn… nếu em đi kiểu khác chắc né được rồi!',
        'Bình tĩnh nào Akari, mình vẫn còn cách phản công mà…'
      ],
      PLAYER_BLUNDER: [
        'Ồ hô! Anh vừa để hở chỗ to tướng rồi nhé, đừng hối hận nha!',
        'Hehe, có vẻ anh hơi mất tập trung khi nhìn em đúng không?',
        'Cảm ơn món quà miễn phí này nha~',
        'Ơ kìa anh ơi, quân đó bị em canh nãy giờ rồi mà!',
        'Oops! Cái này gọi là tặng điểm tình bạn đúng không nào?',
        'Anh tính thí quân đẹp mắt hả, hay lỡ tay thật vậy?',
        'Lần này em không khách sáo nữa đâu nhé, cơ hội tới rồi!',
        'Chết rồi anh ơi, em thấy đường ăn quân ngon lành rồi đây!',
        'Hôm nay anh hơi buồn ngủ hả? Em tranh thủ nhé!',
        'Hihi, đôi lúc đối thủ sẩy chân cũng vui ghê!'
      ],
      CHECK: [
        'Chiếu! Hơi giật mình chưa nào?',
        'Cẩn thận vị vua của anh đấy nhé, chiếu tướng!',
        'Kỳ thủ Akari tấn công đây — Chiếu!',
        'Ú òa! Vua của anh đang gặp nguy hiểm rồi kìa, chiếu!',
        'Đừng bỏ chạy nhé, em còn chiêu tiếp theo đấy — Chiếu!',
        'Tấn công trực diện luôn! Chiếu tướng!',
        'Hehe, anh nghĩ sao về nước chiếu bất ngờ này?',
        'Nhịp độ nhanh quá theo kịp không nào? Chiếu!',
        'Vua anh sắp không còn chỗ trốn rồi đó — Chiếu!',
        'Bắt bài rồi nha! Chiếu tướng!'
      ],
      CAPTURE: [
        'Em xin quân này nha, về hộp nghỉ ngơi nhé!',
        'Bắt gọn! Thêm một điểm lợi thế cho em!',
        'Chậm một nhịp là mất quân ngay thôi~',
        'Tít tít, thêm một quân nữa về đội của Akari!',
        'Hehe, nhanh tay một chút là hốt trọn ngay!',
        'Quân này đứng chơ vơ quá em ngại không bắt thì phí!',
        'Đổi kiểu này em thấy lời quá trời luôn!',
        'Mình đang dẫn trước rồi, cố lên Akari!',
        'Nước này em ngắm từ 2 lượt trước lận đó!',
        'Tạm biệt nhé bạn quân cờ của anh!'
      ],
      WIN: [
        'Yay!! Em thắng rồi! Đừng buồn nha, lần sau em chỉ cho chiêu này!',
        'Thấy chưa, em tiến bộ nhanh lắm đúng không? Thưởng em ly trà sữa đi!',
        'Ván này tuyệt vời quá! Cho em giữ kỷ lục thắng anh hôm nay nhé!',
        'Woa không tin nổi, em thắng thật rồi hả?! Vui quá đi!',
        'Em đã bảo em ôn bài kỹ lắm rồi mà, hehe!',
        'Đừng có gục ngã nha, làm thêm một ván phục thù nào!',
        'Hôm nay chắc chắn là ngày may mắn nhất tuần của em luôn!',
        'Em chụp màn hình khoe cả CLB được không nè?',
        'Cảm ơn anh vì ván cờ siêu vui nha!',
        'Chiến thắng thuộc về đội Akari!!'
      ],
      LOSE: [
        'Ư… em lại sập bẫy rồi! Anh chơi giỏi quá đi mất!',
        'Lần sau em nhất định sẽ phục thù, anh đợi đấy!',
        'Đánh với anh vui thật dù hơi cay một xíu… Chúc mừng anh nhé!',
        'Ơ… sao tự nhiên chiếu hết luôn rồi? Em còn chưa kịp phản công!',
        'Hừm, chỉ tại em hấp tấp quá thôi chứ không phải em yếu đâu nha!',
        'Cho em xin một phút ngồi tự kiểm điểm… rồi đấu lại nhé!',
        'Anh nhẹ tay chút ở ván sau được không? Không thì em lại thua nữa mất!',
        'Được rồi, em công nhận anh đỉnh thật. Nhưng em không bỏ cuộc đâu!',
        'Về em sẽ xem lại nước đó cho thuộc lòng mới được!',
        'Thua keo này ta bày keo khác, anh đừng vội mừng nha!'
      ],
      DRAW: [
        'Hòa rồi à? Hú vía, tưởng em tiêu đời rồi chứ!',
        'Bất phân thắng bại! Để lúc khác đấu tiếp một ván phân thắng thua nha!',
        'Căng thẳng nghẹt thở luôn mà cuối cùng lại hòa!',
        'Hòa cũng tốt lắm rồi nè, chứng tỏ em ngang tầm anh chứ bộ!',
        'Thở phào nhẹ nhõm luôn! Cả hai đều đánh hay ghê!',
        'Chưa chịu thua đâu, ván nữa để tìm ra người thắng thực sự nào!',
        'Nước cuối hay quá nên hòa cũng đáng!',
        'Hihi, coi như hôm nay chia đôi ly trà sữa nhé!',
        'Tự dưng thấy hai đứa mình hiểu ý nhau thật đấy!',
        'Một trận hòa cực kỳ kịch tính!'
      ]
    },
    eventChance: 0.22,
    eventCooldown: 3,
    relationshipLevels: [
      {
        level: 1,
        name: 'Xa lạ',
        threshold: 0,
        description: 'Đàn em CLB mới hẹn bạn đánh ván làm quen.',
        greeting: 'Em chào anh! Để xem thành viên mới của em đánh ra sao nhé!',
        attitude: 'Nhiệt tình, hơi ngại'
      },
      {
        level: 2,
        name: 'Quen biết',
        threshold: 30,
        description: 'Cô ấy bắt đầu rủ bạn đánh sau giờ học.',
        greeting: 'Anh tới rồi à! Em bày sẵn bàn cờ ngay cạnh cửa sổ rồi nè!',
        attitude: 'Hoạt bát, thân thiện'
      },
      {
        level: 3,
        name: 'Thân thiết',
        threshold: 80,
        description: 'Cả hai đã có riêng lịch cá cược trà sữa sau mỗi trận.',
        greeting: 'Hôm nay anh thua thì bao em trà sữa trân châu nha, cấm chạy!',
        attitude: 'Vui vẻ, hay trêu'
      },
      {
        level: 4,
        name: 'Thấu hiểu',
        threshold: 150,
        description: 'Akari tin tưởng kể bạn nghe mọi dự định của mình.',
        greeting: 'Đánh cờ với anh làm em thấy nhẹ lòng hơn hẳn ấy.',
        attitude: 'Ấm áp, gần gũi'
      },
      {
        level: 5,
        name: 'Gắn kết',
        threshold: 250,
        description: 'Đối thủ số một và cũng là người đồng hành thân thiết nhất của Akari.',
        greeting: 'Dù có lên kiện tướng hay không, em vẫn chỉ muốn đánh ván đầu tiên mỗi ngày với anh!',
        attitude: 'Rất gắn bó, tình cảm'
      }
    ],
    midGameEvents: [
      {
        id: 'akari_milk_tea',
        title: 'Uống vội trà sữa',
        description: 'Ổn định tâm lý · +4 Thân mật',
        dialogue: 'Rột rột… trà sữa ngon quá trời! Em đỡ căng thẳng rồi nè, chơi tiếp nào!',
        effectType: 'tea_break',
        eloDelta: 0,
        durationTurns: 1,
        affectionDelta: 4,
        moodOverride: 'calm'
      },
      {
        id: 'akari_hyper',
        title: 'Bùng nổ năng lượng',
        description: 'Tăng 150 ELO & ưu tiên công trong 2 lượt',
        dialogue: 'Oa! Em vừa nghĩ ra đòn siêu đỉnh rồi! Anh coi chừng nha!!',
        effectType: 'aggressive',
        eloDelta: 150,
        durationTurns: 2,
        attackBias: 40,
        moodOverride: 'hyped'
      },
      {
        id: 'akari_clumsy',
        title: 'Cuống tay đi vội',
        description: 'Tạm giảm 160 ELO trong 2 lượt',
        dialogue: 'Ấy chết! Em mải cười nên nhìn lộn mất một đường chéo rồi…',
        effectType: 'focus_drop',
        eloDelta: -160,
        durationTurns: 2,
        moodOverride: 'flustered',
        blunderBonus: 0.1
      },
      {
        id: 'akari_focus',
        title: 'Nhớ bài thầy dạy',
        description: 'Tăng 140 ELO trong 2 lượt',
        dialogue: 'A! Hình cờ này em mới học ở CLB hôm qua nè, tự tin hẳn lên rồi!',
        effectType: 'focus_boost',
        eloDelta: 140,
        durationTurns: 2,
        moodOverride: 'hyped'
      }
    ],
    endEvents: {
      WIN: {
        title: 'Chầu Trà Sữa Chiến Thắng',
        dialogue: 'Yay!! Em thắng rồi đó nha! Anh hứa khao em ly trà sữa rồi không được nuốt lời đâu!'
      },
      LOSE: {
        title: 'Lời Hứa Tái Đấu Hoàng Hôn',
        dialogue: 'Ư… thua rồi nhưng mà vui thật đấy. Mai anh lại đánh với em một ván phục thù nhé?'
      },
      DRAW: {
        title: 'Tâm Đầu Ý Hợp',
        dialogue: 'Trời ơi hòa luôn! Chẳng ai thắng ai nên hai đứa mình chia đôi bánh ngọt nha!'
      }
    },
    chatDialogues: {
      CHAT_TAUNT: [
        'Hừm! Anh đừng tưởng thế là chọc tức được em nha… hơi tức thật rồi đó!',
        'Cứ đợi đấy, em sẽ cho anh xem thế nào là sức mạnh đàn em CLB!',
        'Ăn nói kiểu đó là em tấn công hết ga luôn, không nương tay nữa đâu!',
        'Ơ kìa đừng có khinh thường em nha, em đánh hay lắm đó!'
      ],
      CHAT_PLEAD: [
        'A… anh năn nỉ làm em mềm lòng rồi nè, thôi em không ép mạnh nữa nha.',
        'Hehe biết ngay là anh cần em nhường mà! Được rồi, nhẹ tay xíu thôi đó.',
        'Ủa sao tự nhiên đáng thương dữ vậy? Làm em không nỡ chiếu tướng luôn…',
        'Thôi được, đổi lại ván sau anh phải dạy em chiêu mới đấy nhé!'
      ],
      CHAT_COMPLIMENT: [
        'Waa!! Đừng khen bất ngờ thế chứ, em đỏ mặt không nhìn thấy quân cờ nữa rồi!',
        'Hihi nghe anh khen sướng ghê luôn! Em sẽ cố đánh thật hay cho anh xem!',
        'Thật hả anh? Em tự tin lên 200% rồi nè!',
        'Miệng ngọt quá nha… coi chừng em ngại đến mức đi nhầm luôn đó!'
      ],
      CHAT_ACTION: [
        'Á á! Làm gì bất ngờ vậy anh, tim em nhảy thịch một cái luôn nè!',
        'Này đừng có đánh lạc hướng em giữa lúc căng thẳng chứ, gian lận nha!',
        'Hihi vui ghê, nhưng em vẫn nhớ lượt của em đó nha!',
        'Ự… tự nhiên quên mất định đi quân nào luôn rồi!'
      ],
      CHAT_CASUAL: [
        'Đánh với anh lúc nào cũng thấy thoải mái nhất luôn á!',
        'Chiều nay trời đẹp ghê, đánh xong anh có rảnh đi dạo không?',
        'Em thích mấy ván cờ mở thoáng, có gì là lao vào tấn công hết mình!',
        'Cố lên nào anh ơi, em đang đợi nước tiếp theo nè!'
      ]
    }
  },
  {
    id: 'waifu-kuroha',
    name: 'Kuroha Ren',
    elo: 1850,
    role: 'Kiện Tướng Bóng Đêm',
    personality: 'Lạnh lùng, sắc sảo, kiệm lời',
    description:
      'Thiên tài cờ vua ít nói với khả năng tính toán sâu và ít khi mắc sai lầm. Từng nước đi đều mang sức ép ngầm đáng sợ.',
    avatar: '/src/assets/images/waifu_kuroha_1797961883007.jpg',
    isDefault: true,
    accentColor: '#e11d48',
    pageBgPreset: 'rainy_night',
    dialogues: {
      START: [
        'Bắt đầu đi. Tôi không thích kéo dài những ván cờ thiếu tập trung.',
        'Hãy chơi nước mạnh nhất của anh. Tôi đang quan sát.',
        '64 ô, một kết quả. Mời.',
        'Đừng lãng phí thời gian ở khai cuộc. Vào việc chính đi.',
        'Tập trung tuyệt đối. Sai số sẽ bị trừng phạt.',
        'Tôi đã sẵn sàng. Cho tôi xem ý đồ của anh.',
        'Trên bàn cờ không có chỗ cho sự may rủi.',
        'Hãy chứng minh anh xứng đáng với một ván đấu nghiêm túc.',
        'Im lặng và tính toán. Bắt đầu.',
        'Mỗi nước đi đều là một lời khẳng định. Đi đi.'
      ],
      PLAYER_GOOD_MOVE: [
        '…Chuẩn xác. Anh đang đọc đúng ý đồ của bàn cờ.',
        'Nước tốt. Tôi phải tính sâu thêm một tầng nữa.',
        'Không tệ. Hiếm khi tôi thấy hướng đi đó nhanh đến vậy.',
        'Kỷ luật. Anh giữ được cấu trúc khá chắc.',
        'Khả năng nhìn chiến thuật của anh đáng ghi nhận.',
        'Chính xác. Tôi đã tính đến nước này.',
        'Đủ sức tạo áp lực ngược. Tiếp tục đi.',
        'Ít ai chọn phương án đó ở thế trận này. Rất sắc.',
        'Đánh tốt. Trận đấu đang đúng nhịp tôi mong đợi.',
        '…Hợp lý. Tôi tôn trọng nước đi này.'
      ],
      PLAYER_BLUNDER: [
        'Sơ hở. Anh vừa đánh mất thế cân bằng rồi.',
        'Không cần vội. Nhưng sai lầm đó thì tôi sẽ trừng phạt.',
        'Thiếu chính xác.',
        'Anh bỏ sót một biến thể rất cơ bản.',
        'Thế trận của anh vừa sụp đổ một nửa.',
        'Vội vàng. Cái giá phải trả sẽ không nhỏ.',
        'Không đủ chặt chẽ.',
        'Vết nứt đã xuất hiện. Quá dễ để khai thác.',
        'Tính toán ngắn quá một nước.',
        'Đó không phải nước đi tốt nhất của anh.'
      ],
      CHECK: [
        'Chiếu.',
        'Không gian của vua anh đang bị khóa lại. Chiếu.',
        'Chiếu tướng. Tìm lời giải đi.',
        'Nhịp tấn công bắt đầu. Chiếu.',
        'Không còn nhiều ô an toàn. Chiếu.',
        'Chạy đi. Chiếu tướng.',
        'Áp lực tối đa. Chiếu.',
        'Một bước tiến gần hơn tới chiếu hết. Chiếu.',
        'Phòng tuyến đã vỡ. Chiếu.',
        'Chiếu. Đừng để sai lần nữa.'
      ],
      CAPTURE: [
        'Mất quân.',
        'Lợi thế đã chuyển sang phía tôi.',
        'Tính toán hoàn tất.',
        'Quân cờ này không còn giá trị trên bàn.',
        'Chênh lệch lực lượng đang nới rộng.',
        'Chính xác tuyệt đối.',
        'Đã xử lý xong một mối đe dọa.',
        'Cơ cấu bàn cờ đang nghiêng về tôi.',
        'Đòn trao đổi hợp lý.',
        'Không gian kiểm soát vừa tăng lên.'
      ],
      WIN: [
        'Kết thúc. Anh có nền tảng, nhưng cần kỷ luật hơn ở trung cuộc.',
        'Ván cờ khép lại đúng như tôi dự đoán. Tái đấu khi anh sẵn sàng.',
        'Lần sau hãy chú ý hơn đến cấu trúc tốt của mình.',
        'Thắng bại đã rõ từ 5 nước trước.',
        'Một trận đấu sạch sẽ. Cảm ơn.',
        'Đừng vội ở tàn cuộc. Đó là nơi anh đánh rơi cơ hội.',
        'Chiến thắng thuộc về tính toán.',
        'Khi anh cải thiện khả năng phòng thủ, hãy quay lại.',
        'Đã xong. Tôi nhận điểm ván này.',
        'Anh đánh khá hơn mức trung bình, nhưng vẫn chưa đủ.'
      ],
      LOSE: [
        '…Anh thắng rồi. Thực lực rất đáng nể.',
        'Tôi đã bỏ sót một biến thể chiến thuật. Một ván cờ xuất sắc.',
        'Tôi công nhận chiến thắng này. Đấu lại chứ?',
        'Anh kiểm soát nhịp độ hoàn toàn. Ấn tượng.',
        'Lần đầu tiên sau nhiều ván, tôi bị đánh bại thuyết phục.',
        'Sai sót thuộc về tôi. Không có lý do bào chữa.',
        'Nước kết thúc quá sắc bén. Chúc mừng anh.',
        'Đáng để phân tích lại. Tôi sẽ không mắc cùng lỗi lần hai.',
        'Bản lĩnh vững vàng. Anh xứng đáng với ván thắng này.',
        '…Tốt lắm. Tôi chờ ván tái đấu.'
      ],
      DRAW: [
        'Hòa. Anh phòng thủ rất chắc chắn.',
        'Không còn lỗ hổng để khai thác. Một kết quả công bằng.',
        'Bất phân thắng bại. Giữ nguyên phong độ đó nhé.',
        'Độ chính xác cao ở cả hai phía.',
        'Không ai phá được thế cân bằng.',
        'Kết thúc hòa là phương án hợp lý nhất.',
        'Anh xử lý tàn cuộc khá điềm tĩnh.',
        'Lần tới tôi sẽ tìm hướng tấn công khác.',
        'Chia điểm. Trận đấu đáng nhớ.',
        'Cân bằng tuyệt đối.'
      ]
    },
    eventChance: 0.14,
    eventCooldown: 4,
    relationshipLevels: [
      {
        level: 1,
        name: 'Xa lạ',
        threshold: 0,
        description: 'Kiện tướng lạnh lùng chỉ xem bạn là đối thủ thử nghiệm.',
        greeting: 'Tập trung. Đừng làm phí thời gian của cả hai.',
        attitude: 'Lạnh lùng, kiệm lời'
      },
      {
        level: 2,
        name: 'Quen biết',
        threshold: 30,
        description: 'Cô ấy bắt đầu ghi nhớ các biến cờ bạn hay chọn.',
        greeting: 'Anh quay lại rồi. Hôm nay có ý tưởng mới chứ?',
        attitude: 'Tôn trọng thực lực'
      },
      {
        level: 3,
        name: 'Thân thiết',
        threshold: 80,
        description: 'Kuroha chủ động phân tích sai lầm giúp bạn sau trận.',
        greeting: 'Nếu muốn cải thiện trung cuộc, tôi có vài ghi chú cho anh.',
        attitude: 'Ít nói nhưng chu đáo'
      },
      {
        level: 4,
        name: 'Thấu hiểu',
        threshold: 150,
        description: 'Sự im lặng giữa hai người trở nên ấm áp lạ thường.',
        greeting: 'Không cần phải gồng mình nữa. Hãy đánh đúng phong cách của anh.',
        attitude: 'Mở lòng, đáng tin'
      },
      {
        level: 5,
        name: 'Gắn kết',
        threshold: 250,
        description: 'Người duy nhất khiến Kiện Tướng Bóng Đêm mỉm cười thật lòng.',
        greeting: 'Chỉ trước anh tôi mới sẵn lòng đánh hết mình đến quân tốt cuối cùng.',
        attitude: 'Sâu sắc, tận tâm'
      }
    ],
    midGameEvents: [
      {
        id: 'kuroha_overclock',
        title: 'Tăng tốc tính toán',
        description: 'Tăng 180 ELO trong 2 lượt',
        dialogue: 'Tôi đã khóa được trục tấn công chính. Nhịp trận đấu chấm dứt tại đây.',
        effectType: 'focus_boost',
        eloDelta: 180,
        durationTurns: 2,
        moodOverride: 'hyped'
      },
      {
        id: 'kuroha_pressure',
        title: 'Áp lực tối đa',
        description: 'Ưu tiên tấn công & chiếu trong 2 lượt',
        dialogue: 'Không cần kiên nhẫn thêm. Tôi sẽ phá trực diện.',
        effectType: 'aggressive',
        eloDelta: 110,
        durationTurns: 2,
        attackBias: 42,
        moodOverride: 'annoyed'
      },
      {
        id: 'kuroha_pause',
        title: 'Khoảng lặng ngắn',
        description: 'Tạm giảm 140 ELO trong 2 lượt',
        dialogue: '…Một giây phân tâm hiếm hoi. Tôi đánh giá lại thế trận.',
        effectType: 'focus_drop',
        eloDelta: -140,
        durationTurns: 2,
        moodOverride: 'hurt',
        blunderBonus: 0.06
      },
      {
        id: 'kuroha_coffee',
        title: 'Cà phê đen yên tĩnh',
        description: 'Ổn định tâm lý · +3 Thân mật',
        dialogue: 'Dành 30 giây yên tĩnh. Một nước cờ tốt đáng để chờ.',
        effectType: 'tea_break',
        eloDelta: 0,
        durationTurns: 1,
        affectionDelta: 3,
        moodOverride: 'calm'
      }
    ],
    endEvents: {
      WIN: {
        title: 'Sau Cơn Bão Chiến Thuật',
        dialogue: 'Trận đấu sạch sẽ. Lần sau tôi sẽ để anh thử mở màn trước một lần nữa.'
      },
      LOSE: {
        title: 'Vết Nứt Đầu Tiên',
        dialogue: '…Anh thực sự đánh bại được tôi. Có lẽ tôi bắt đầu thấy việc thua trước anh không tệ đến thế.'
      },
      DRAW: {
        title: 'Cân Bằng Bóng Tối',
        dialogue: 'Một thế cờ hoàn hảo đến đáng kinh ngạc. Giữ vững bản lĩnh đó.'
      }
    },
    chatDialogues: {
      CHAT_TAUNT: [
        'Ồn ào không thay đổi được cục diện trên bàn cờ.',
        'Muốn chọc giận tôi sao? Anh sẽ sớm hối hận khi thấy đòn phản công.',
        'Chứng minh bằng nước đi, không phải bằng lời nói.',
        '…Anh vừa khiến tôi hết muốn giữ tay rồi.'
      ],
      CHAT_PLEAD: [
        '…Được rồi. Tôi không ép tới mức nghẹt thở ở lượt này.',
        'Tôi ít khi nương tay, nhưng lần này coi như ngoại lệ.',
        'Đừng quen với việc tôi mềm lòng như thế.',
        'Thấy anh thành thật vậy… tôi sẽ chờ thêm một nhịp.'
      ],
      CHAT_COMPLIMENT: [
        '…Cảm ơn. Tôi ít khi nhận lời khen trực tiếp như vậy.',
        'Anh nói thật à? Được thôi, tôi ghi nhận.',
        'Không ngờ lời đó lại khiến tôi hơi mất nhịp một chút.',
        'Hãy dành lời khen cho sau khi ván cờ kết thúc.'
      ],
      CHAT_ACTION: [
        '…Đừng làm thế đột ngột. Nhịp tính toán của tôi vừa bị ngắt.',
        'Anh lúc nào cũng biết cách phá vỡ sự im lặng quanh bàn cờ.',
        'Khá táo bạo. Nhưng hãy nhớ vẫn đang là lượt của ván đấu.',
        'Tôi sẽ giả vờ như không chú ý đến hành động vừa rồi.'
      ],
      CHAT_CASUAL: [
        'Đánh với người kiên nhẫn như anh dễ chịu hơn tôi tưởng.',
        'Tôi thích sự tập trung của anh trong những thế cờ khó.',
        'Có thể hỏi tôi về biến cờ sau khi trận kết thúc.',
        'Yên tĩnh một chút cũng tốt.'
      ]
    }
  }
];

export const SAMPLE_WAIFU_TXT = `# Mẫu file đối thủ Cờ Vua Waifu (.txt)
# Các dòng bắt đầu bằng # là ghi chú và sẽ bị bỏ qua.
NAME: Selene Von Clair (Mẫu)
ELO: 1450
ROLE: Nữ Hoàng Bạc
PERSONALITY: Điềm tĩnh, tao nhã, hay cà khịa
DESCRIPTION: Quý cô chiến thuật nổi tiếng với phong cách kiểm soát trung tâm và những đòn phản công sắc lạnh dưới ánh trăng.

[DIALOGUE_START]
Một tách trà đêm và 64 ô cờ… hy vọng anh đủ kiên nhẫn để theo kịp tôi.
Đừng vội vàng. Trên bàn cờ này, sự hấp tấp luôn phải trả giá đắt.
Mời anh đi nước đầu. Tôi rất tò mò muốn xem anh định dựng kịch bản gì.
Ánh trăng đêm nay khá yên tĩnh, rất thích hợp để kiểm tra độ sắc bén của anh.
Hãy tập trung nào. Tôi không thích thắng một đối thủ lơ đãng.
Khai cuộc tốt không đảm bảo chiến thắng, nhưng khai cuộc tệ thì chắc chắn chóng tàn.
Mỗi quân cờ đều có lý do tồn tại của nó. Đừng lãng phí chúng chỉ vì thói quen.
Nếu anh định dùng mấy bẫy khai cuộc phổ thông, tôi khuyên anh nên nghĩ lại đấy.
Nào, để xem hôm nay anh tiến bộ thêm được bao nhiêu so với lần trước.
Sẵn sàng rồi chứ? Hôm nay tôi không định nương tay một chút nào đâu.

[DIALOGUE_PLAYER_GOOD_MOVE]
Khá lắm. Không ngờ anh vẫn nhìn ra được biến hóa đó.
Một nước đi có chiều sâu. Cuộc chơi bắt đầu thú vị hơn rồi đấy.
Ồ? Lần này tôi buộc phải đánh giá lại trình độ của anh.
Tinh tế đấy. Anh vừa tước mất một ý tưởng rất đẹp của tôi.
Chuẩn xác hơn tôi nghĩ. Anh đang đọc bàn cờ khá tốt đấy.
Hừm… vị trí quân của anh bỗng nhiên trở nên khá khó chịu rồi.
Đòn phòng thủ đó rất tỉnh táo. Tôi công nhận nước này.
Một pha điều quân gọn gàng. Đáng tiếc là tôi vẫn còn vài quân bài tẩy.
Không tệ chút nào. Ít ra anh cũng biết cách làm chậm nhịp tấn công của tôi.
Đúng là nước mạnh nhất trên bàn. Anh đang khiến tôi phải tính sâu hơn đấy.

[DIALOGUE_PLAYER_BLUNDER]
Chao ôi, đó là một sai lầm đầy hào phóng… tôi xin nhận nhé.
Anh định thí quân để thử lòng tôi, hay đơn giản là không nhìn thấy?
Thật đáng tiếc. Thế trận đẹp đẽ vừa rồi bỗng chốc rạn nứt.
Tôi vừa chớp mắt một giây thôi mà anh đã tặng quà rồi sao?
Nước đó có lẽ hơi… lãng mạn quá mức so với thực tế trên bàn cờ.
Ồ, một lỗ hổng hoàn hảo. Đừng trách tôi khi tôi khai thác nó ngay lập tức.
Chắc anh đang vội đi đâu đó nên mới đẩy quân như vậy?
Cảm ơn vì sự hảo tâm hiếm có. Tôi sẽ ghi nhớ khoảnh khắc này.
Nếu anh có nút đi lại, đây chắc chắn là lúc hợp lý nhất để bấm đấy.
Sai lầm nhỏ tạo nên vết nứt lớn. Anh vừa tự mở cửa thành cho tôi rồi.

[DIALOGUE_CHECK]
Chiếu. Con đường lui của anh đang hẹp dần rồi.
Đức vua của anh có vẻ hơi lo lắng thì phải… Chiếu.
Nhịp điệu thuộc về tôi rồi. Chiếu tướng.
Xin lỗi vì làm phiền giấc ngủ của hoàng gia, nhưng mà — Chiếu.
Đừng đứng yên nữa, vua của anh cần tìm chỗ trú mới rồi đấy. Chiếu.
Một cú gõ nhẹ nhắc nhở rằng phòng tuyến của anh đang hở. Chiếu.
Chiếu tướng. Liệu anh sẽ che chắn hay chạy trốn đây?
Tôi đang kéo dây cương chặt hơn một chút. Chiếu.
Ô an toàn không còn nhiều đâu nhé. Chiếu.
Mời anh xử lý tình huống này trước đã. Chiếu tướng.

[DIALOGUE_CAPTURE]
Xin phép dọn bớt một vật cản khỏi tầm mắt nhé.
Món quân này đứng sai vị trí quá lâu rồi.
Gọn gàng và chính xác — đúng phong cách của tôi.
Một quân ít đi, khoảng thở rộng thêm. Tôi nhận nhé.
Anh bỏ quên nó ở đây hơi lâu đấy, tôi đành cất hộ vậy.
Lực lượng trên bàn cờ vừa nghiêng thêm một nấc về phía tôi.
Không gian trung tâm thoáng hơn hẳn rồi. Cảm ơn anh.
Một cuộc trao đổi hoàn toàn có lợi cho tôi.
Bàn cờ gọn gàng hơn hẳn khi bớt đi quân phiền phức này.
Tính toán đã khép kín. Quân cờ này dừng cuộc chơi tại đây.

[DIALOGUE_WIN]
Cảm ơn vì một ván cờ dễ chịu. Về luyện thêm chút nữa nhé.
Kết cục đã được an bài từ vài nước trước rồi. Muốn thử lại không?
Đừng quá thất vọng, thua trước Nữ Hoàng Bạc cũng là một vinh dự mà.
Một ván đấu thanh lịch. Lần sau anh hãy giữ vững sự tập trung lâu hơn nhé.
Trà vẫn chưa nguội hẳn mà ván cờ đã khép lại rồi.
Tôi thắng rồi. Nếu muốn phục thù, tôi luôn sẵn lòng cho anh một ván nữa.
Thật ra anh đã có vài khoảnh khắc khá sáng, chỉ là chưa đủ để lật ngược tình thế.
Chiến thắng nhờ sự kiên nhẫn. Lần sau đừng để tôi bắt bài sớm như thế.
Mọi quân cờ đều đã làm tròn vai. Cảm ơn anh vì buổi tối thú vị.
Ván này thuộc về tôi. Anh cầm màu quân kia thử lại xem sao?

[DIALOGUE_LOSE]
…Khá thật đấy. Tôi đã chủ quan và phải trả giá.
Chúc mừng anh. Đã lâu lắm rồi mới có người ép tôi đến bước đường này.
Một chiến thắng xứng đáng. Tôi sẽ ghi nhớ nước cờ kết thúc đó.
Không ngờ anh lại giấu bài kỹ đến thế. Lần này tôi chịu thua.
Hừm… vị thế hoàn toàn đảo chiều chỉ sau một sai lầm của tôi. Giỏi lắm.
Thú nhận đi, ván này anh đã đánh hết sức đúng không?
Chấp nhận thất bại một cách thanh lịch cũng là nghệ thuật. Anh thắng rồi.
Nước phối hợp cuối cùng đẹp đến mức tôi không thể phàn nàn nổi.
Thú vị đấy. Cuối cùng tôi cũng tìm được đối thủ khiến mình phải dè chừng.
Được rồi, một điểm cho anh. Nhưng đừng vội đắc ý, ván sau tôi sẽ khác.

[DIALOGUE_DRAW]
Hòa cờ à? Một sự cân bằng đầy tinh tế.
Không ai chịu nhường bước… thú vị lắm, hẹn gặp ở ván tái đấu.
Một kết cục công bằng cho cả hai. Dù tôi vẫn thấy mình còn chút tiếc nuối.
Sự phòng thủ của anh dẻo dai hơn tôi tưởng. Chia đôi điểm số vậy.
64 ô cờ khép lại không kẻ thắng người bại. Rất hiếm khi tôi chịu hòa đấy.
Ván cờ căng thẳng tới tận tàn cuộc. Cả hai đều xứng đáng một lời khen.
Cân sức cân tài thật sao? Để ván tiếp theo phân định rõ ràng hơn nhé.
Nếu thêm một chút liều lĩnh, kết quả đã khác rồi. Hòa nhé.
Gọn gàng và tôn trọng nhau. Tôi thích những ván cờ giữ nhịp như thế.
Bất phân thắng bại. Một tách trà mừng sự ngang tài ngang sức nào.

EVENT_CHANCE: 0.18
EVENT_COOLDOWN: 3

[RELATIONSHIP_LEVELS]
1 | Xa lạ | 0 | Cuộc hẹn đầu tiên bên bàn cờ | Chào anh, cùng bắt đầu nhé. | Khách sáo
2 | Quen biết | 30 | Đã nhớ nhịp đánh của nhau | Lại gặp nhau rồi, anh cầm màu nào? | Thoải mái hơn
3 | Thân thiết | 80 | Mong chờ những ván tái đấu | Đêm nay anh đến đúng giờ đấy. | Cởi mở, hay trêu
4 | Thấu hiểu | 150 | Hiểu rõ ý đồ từng nước đi | Tôi đọc được tâm trạng anh qua bàn cờ rồi. | Tin cậy
5 | Gắn kết | 250 | Tri kỷ trên 64 ô cờ | Chỗ ngồi đối diện tôi luôn dành cho anh. | Thân mật đặc biệt

[MID_GAME_EVENTS]
tea_break | Nghỉ trà giữa ván | tea_break | 0 | 1 | Ổn định tâm lý · +3 Thân mật | Nhấp ngụm trà ấm nhé, ván cờ còn dài. | 3 | calm
moon_focus | Ánh trăng soi bàn cờ | focus_boost | 150 | 2 | Tăng 150 ELO trong 2 lượt | Tôi nhìn thấy rõ cả 3 nước tới rồi! | 0 | hyped
slip | Lơ đãng một nhịp | focus_drop | -150 | 2 | Tạm giảm 150 ELO trong 2 lượt | Xin lỗi, tôi hơi phân tâm mất một giây… | 0 | flustered
counter | Đổi nhịp phản công | aggressive | 90 | 2 | Ưu tiên ăn quân & chiếu trong 2 lượt | Đủ thăm dò rồi, giờ tôi ép công đây! | 0 | hyped

[EVENT_WIN]
Khúc Trà Dưới Ánh Trăng | Ván cờ khép lại, nhưng tách trà của anh vẫn còn ấm. Ngồi thêm một lát nhé?

[EVENT_LOSE]
Vương Miện Nghiêng Bóng | Lần đầu tiên tôi mỉm cười khi thua một ván cờ. Anh thật sự khiến tôi phải nhớ đêm nay.

[EVENT_DRAW]
Điểm Cân Bằng Hiếm Có | Một sự hòa hợp tuyệt đẹp giữa hai lối đánh.

[CHAT_TAUNT]
Hừm, lời khiêu khích khá táo bạo đấy. Để xem anh chống đỡ nổi bao nhiêu nước.
Đừng lấy sự kiêu ngạo thay cho tính toán trên bàn cờ chứ.
Châm ngòi tâm lý với tôi à? Khá thú vị đấy.

[CHAT_PLEAD]
Anh đang năn nỉ tôi nương tay sao? Khá dễ thương đấy.
Thôi được, tôi sẽ chậm nhịp lại một chút…
Đừng quen với việc tôi mềm lòng như vậy nhé.

[CHAT_COMPLIMENT]
Ồ… lời khen bất ngờ đấy. Cảm ơn anh nhiều.
Đừng có ngọt ngào giữa lúc tôi đang tính nước chứ!
Nghe dễ chịu thật… tôi hơi ngại mất rồi.

[CHAT_ACTION]
Này… hành động đó khiến nhịp tính toán của tôi khựng lại một giây đấy.
Một cử chỉ bất ngờ quanh bàn cờ nhỉ!
Đừng làm tôi mất tập trung ngay lúc căng thẳng chứ.

[CHAT_CASUAL]
Vừa đánh cờ vừa trò chuyện thế này dễ chịu thật đấy.
Tôi vẫn đang lắng nghe anh đây. Tiếp tục nước cờ nhé.
Buổi tối yên tĩnh thế này rất hợp để tán gẫu chút.

# (Tùy chọn) Menu Lời nói / Hành động riêng — nếu bỏ trống sẽ dùng bộ mặc định đầy đủ
[SPEECH_MENU]
# id | tone | nhãn | nội dung | unlockLevel | moodEffect | affectionDelta | bluffMod | eventBoost | fracturedOnly
custom_sp_1 | tease | Hỏi khéo | Đêm nay ánh mắt anh sắc hơn cả ván trước rồi đấy. | 1 | flustered | 2 | 0.08 | 0.06

[ACTION_MENU]
custom_ac_1 | intimate | Rót trà đêm | *nhẹ tay rót thêm tách trà nóng cạnh biên bản cờ* | 1 | calm | 2 | -0.05 | 0.05

# (Tùy chọn) Ngoại trang / Skin nhân vật — metadata giữ nguyên, ảnh cục bộ gắn thủ công trong trang chi tiết
[SKIN: Dạ hội ánh trăng]
SKIN_ACCENT: #c8a96e
SKIN_FRAME_BORDER: rgba(200, 169, 110, 0.42)
SKIN_THEME: obsidian, black_gold_marble, brass_ivory
SKIN_LOCK_LEVEL: 2
SKIN_TONE: Dịu dàng quý phái
`;
