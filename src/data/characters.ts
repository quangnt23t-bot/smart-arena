import { CharacterProfile } from '../types/game';

export const CHARACTER_ROSTER: CharacterProfile[] = [
  // 8 MALE OFFICERS
  {
    id: 'char_aether',
    name: 'AETHER',
    gender: 'male',
    role: 'Commander',
    classId: 'commander',
    portrait: '/src/assets/images/char_aether_male_1795945989910.jpg',
    description:
      'Chỉ huy chiến lược hàng đầu của Phân khu Điều phối Quỹ đạo NEXUS, chuyên gia lập kế hoạch chiến dịch đa tầng.',
    personality: 'Điềm tĩnh, quyết đoán, luôn nhìn thấy bức tranh toàn cục dưới áp lực cao.',
    quote: 'Kỷ luật chiến thuật biến tri thức rời rạc thành sức mạnh áp đảo.',
    rarity: 'Legendary',
    unlockType: 'rank',
    unlockValue: 3,
    unlockLabel: 'Đạt quân hàm Junior Officer (Rank 3)',
    stats: { tactics: 96, analytics: 88, discipline: 95, command: 98 },
  },
  {
    id: 'char_vanguard',
    name: 'VANGUARD',
    gender: 'male',
    role: 'Officer',
    classId: 'operative',
    portrait: '/src/assets/images/char_vanguard_male_1795945988865.jpg',
    description:
      'Sĩ quan xung kích tuyến đầu của NEXUS Training Division, nổi bật với tinh thần tiên phong và tốc độ thích nghi.',
    personality: 'Kiên định, nhiệt huyết, không bao giờ lùi bước trước bài kiểm tra khó.',
    quote: 'Mỗi thử thách vượt qua là một giới hạn cũ bị phá vỡ.',
    rarity: 'Common',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 84, analytics: 78, discipline: 88, command: 82 },
  },
  {
    id: 'char_vector',
    name: 'VECTOR',
    gender: 'male',
    role: 'Analyst',
    classId: 'analyst',
    portrait: '/src/assets/images/char_vector_male_1795945990252.jpg',
    description:
      'Chuyên gia phân tích dữ liệu lượng tử và mô hình xác suất, phát hiện sai lệch trong tích tắc.',
    personality: 'Sắc sảo, chuẩn xác, tin tuyệt đối vào số liệu thực nghiệm.',
    quote: 'Dữ liệu không bao giờ nói dối—chỉ có giả định sai lệch.',
    rarity: 'Common',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 82, analytics: 96, discipline: 85, command: 76 },
  },
  {
    id: 'char_atlas',
    name: 'ATLAS',
    gender: 'male',
    role: 'Engineer',
    classId: 'engineer',
    portrait: '/src/assets/images/char_atlas_male_1795945990322.jpg',
    description:
      'Kỹ sư hệ thống trọng tải nặng và kiến trúc hạ tầng không gian, xây dựng các trạm tiếp sóng lõi.',
    personality: 'Thực tế, bền bỉ, giải quyết vấn đề từ nền móng kỹ thuật.',
    quote: 'Một hệ thống vững chắc bắt đầu từ phương trình đúng.',
    rarity: 'Rare',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 85, analytics: 90, discipline: 92, command: 80 },
  },
  {
    id: 'char_orion',
    name: 'ORION',
    gender: 'male',
    role: 'Specialist',
    classId: 'specialist',
    portrait: '/src/assets/images/char_orion_male_1795945991414.jpg',
    description:
      'Chuyên gia đa ngành kết nối khoa học tự nhiên với điều phối bản đồ sao và địa chính trị 2189.',
    personality: 'Thông thái, điềm đạm, tư duy liên ngành linh hoạt.',
    quote: 'Mọi lĩnh vực tri thức đều liên kết trên cùng một mạng lưới.',
    rarity: 'Rare',
    unlockType: 'level',
    unlockValue: 2,
    unlockLabel: 'Đạt Level 2',
    stats: { tactics: 88, analytics: 91, discipline: 86, command: 84 },
  },
  {
    id: 'char_raven',
    name: 'RAVEN',
    gender: 'male',
    role: 'Operative',
    classId: 'operative',
    portrait: '/src/assets/images/char_raven_male_1795945991970.jpg',
    description:
      'Đặc vụ phản ứng nhanh chuyên xử lý các cuộc khủng hoảng an ninh mạng và xâm nhập mật.',
    personality: 'Ít nói, tốc độ cao, xử lý tình huống dưới áp lực thời gian cực hạn.',
    quote: 'Tốc độ và sự chính xác quyết định toàn bộ cục diện.',
    rarity: 'Epic',
    unlockType: 'missions',
    unlockValue: 3,
    unlockLabel: 'Hoàn thành 3 Operations',
    stats: { tactics: 95, analytics: 86, discipline: 89, command: 79 },
  },
  {
    id: 'char_helix',
    name: 'HELIX',
    gender: 'male',
    role: 'Researcher',
    classId: 'medic',
    portrait: '/src/assets/images/char_helix_male_1795945991885.jpg',
    description:
      'Nhà nghiên cứu công nghệ sinh học và tối ưu nhận thức con người tại Trung tâm Khoa học Sự sống NEXUS.',
    personality: 'Cẩn trọng, nhân văn, đam mê khám phá giới hạn sinh học và hóa học.',
    quote: 'Bảo vệ sự sống là mục tiêu cao nhất của mọi công nghệ.',
    rarity: 'Rare',
    unlockType: 'level',
    unlockValue: 3,
    unlockLabel: 'Đạt Level 3',
    stats: { tactics: 78, analytics: 94, discipline: 91, command: 81 },
  },
  {
    id: 'char_titan',
    name: 'TITAN',
    gender: 'male',
    role: 'Instructor',
    classId: 'commander',
    portrait: '/src/assets/images/char_titan_male_1795945992527.jpg',
    description:
      'Huấn luyện viên trưởng kỳ cựu phụ trách sát hạch năng lực thực chiến và kỷ luật học viện.',
    personality: 'Nghiêm khắc, công bằng, truyền lửa tinh thần thép cho thế hệ sĩ quan mới.',
    quote: 'Đổ mồ hôi trong phòng mô phỏng để chiến thắng ngoài thực địa.',
    rarity: 'Epic',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định (Cố vấn Học viện)',
    stats: { tactics: 94, analytics: 83, discipline: 98, command: 95 },
  },

  // 8 FEMALE OFFICERS
  {
    id: 'char_nova',
    name: 'NOVA',
    gender: 'female',
    role: 'Engineer',
    classId: 'engineer',
    portrait: '/src/assets/images/char_nova_female_1795946009850.jpg',
    description:
      'Kiến trúc sư trưởng hệ thống Technology Tree và robot tự hành thế hệ mới của NEXUS.',
    personality: 'Nhiệt huyết, sáng tạo bùng nổ, luôn tìm cách tối ưu hóa mọi thuật toán.',
    quote: 'Không có giới hạn nào không thể tái thiết kế bằng kỹ thuật.',
    rarity: 'Rare',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 83, analytics: 95, discipline: 87, command: 82 },
  },
  {
    id: 'char_vega',
    name: 'VEGA',
    gender: 'female',
    role: 'Analyst',
    classId: 'analyst',
    portrait: '/src/assets/images/char_vega_female_1795946010064.jpg',
    description:
      'Trưởng nhóm Tình báo Dữ liệu Quỹ đạo, chuyên giải mã bảng telemetry phức tạp và dự báo xu hướng.',
    personality: 'Lạnh lùng, tinh tế, tư duy logic không kẽ hở.',
    quote: 'Giữa hàng triệu tín hiệu nhiễu, chân lý nằm ở cấu trúc ẩn.',
    rarity: 'Common',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 86, analytics: 97, discipline: 89, command: 80 },
  },
  {
    id: 'char_lyra',
    name: 'LYRA',
    gender: 'female',
    role: 'Officer',
    classId: 'specialist',
    portrait: '/src/assets/images/char_lyra_female_1795946010152.jpg',
    description:
      'Sĩ quan điều phối giao tiếp quốc tế và nhân văn học, xuất sắc trong ngôn ngữ, luật và lãnh đạo trẻ.',
    personality: 'Thân thiện, linh hoạt, gắn kết đồng đội hiệu quả.',
    quote: 'Ngôn ngữ chuẩn xác là cầu nối của mọi liên minh.',
    rarity: 'Common',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định',
    stats: { tactics: 82, analytics: 85, discipline: 90, command: 88 },
  },
  {
    id: 'char_spectra',
    name: 'SPECTRA',
    gender: 'female',
    role: 'Specialist',
    classId: 'specialist',
    portrait: '/src/assets/images/char_spectra_female_1795946011054.jpg',
    description:
      'Chuyên gia tác chiến điện tử và radar phổ rộng, làm chủ công nghệ cảm biến và phân tích phổ.',
    personality: 'Tập trung tuyệt đối, chuẩn xác, phản xạ cực nhanh.',
    quote: 'Khi tầm nhìn bị che phủ, phổ tần sẽ dẫn lối.',
    rarity: 'Epic',
    unlockType: 'level',
    unlockValue: 4,
    unlockLabel: 'Đạt Level 4',
    stats: { tactics: 92, analytics: 93, discipline: 88, command: 85 },
  },
  {
    id: 'char_echo',
    name: 'ECHO',
    gender: 'female',
    role: 'Operative',
    classId: 'operative',
    portrait: '/src/assets/images/char_echo_female_1795946011625.jpg',
    description:
      'Đặc vụ trinh sát công nghệ cao chuyên thu thập tình báo tại các phân khu nhiễu loạn sâu.',
    personality: 'Sắc bén, linh hoạt, hoàn thành nhiệm vụ trong im lặng.',
    quote: 'Hành động trước khi đối phương kịp nhận ra sự hiện diện.',
    rarity: 'Epic',
    unlockType: 'missions',
    unlockValue: 5,
    unlockLabel: 'Hoàn thành 5 Operations',
    stats: { tactics: 96, analytics: 87, discipline: 90, command: 81 },
  },
  {
    id: 'char_aurora',
    name: 'AURORA',
    gender: 'female',
    role: 'Researcher',
    classId: 'medic',
    portrait: '/src/assets/images/char_aurora_female_1795946046399.jpg',
    description:
      'Giám đốc Nghiên cứu Khoa học Sự sống và Y sinh Nhận thức, dẫn dắt các dự án năng lượng sạch.',
    personality: 'Điềm đạm, sâu sắc, luôn hướng tới giá trị bền vững.',
    quote: 'Tri thức khoa học đích thực soi sáng tương lai nhân loại.',
    rarity: 'Rare',
    unlockType: 'level',
    unlockValue: 2,
    unlockLabel: 'Đạt Level 2',
    stats: { tactics: 79, analytics: 96, discipline: 93, command: 86 },
  },
  {
    id: 'char_zenith',
    name: 'ZENITH',
    gender: 'female',
    role: 'Commander',
    classId: 'commander',
    portrait: '/src/assets/images/char_zenith_female_1795946049233.jpg',
    description:
      'Tư lệnh Hạm đội Huấn luyện Tối cao NEXUS, biểu tượng của trí tuệ chiến lược và uy quyền chỉ huy.',
    personality: 'Uy nghi, bản lĩnh, tầm nhìn vượt thời đại.',
    quote: 'Đỉnh cao không phải đích đến—đó là tiêu chuẩn mới.',
    rarity: 'Legendary',
    unlockType: 'achievement',
    unlockValue: 2,
    unlockLabel: 'Mở khóa ít nhất 2 Achievements',
    stats: { tactics: 97, analytics: 94, discipline: 96, command: 99 },
  },
  {
    id: 'char_kira',
    name: 'KIRA',
    gender: 'female',
    role: 'Instructor',
    classId: 'analyst',
    portrait: '/src/assets/images/char_kira_female_1795946077627.jpg',
    description:
      'Giảng viên cao cấp chuyên môn Phân tích, Toán học và Đánh giá Năng lực Định kỳ tại Học viện NEXUS.',
    personality: 'Sắc sảo, tận tâm, đòi hỏi chuẩn mực cao nhưng luôn công minh.',
    quote: 'Hiểu bản chất vấn đề quan trọng gấp vạn lần học thuộc đáp án.',
    rarity: 'Epic',
    unlockType: 'free',
    unlockLabel: 'Mở khóa mặc định (Giảng viên Học viện)',
    stats: { tactics: 90, analytics: 95, discipline: 94, command: 93 },
  },
];

export const AVATAR_EMBLEMS = [
  { id: 'none', label: 'None', code: '—' },
  { id: 'nexus_wing', label: 'NEXUS Wing', code: 'NX-01' },
  { id: 'cyber_shield', label: 'Cyber Shield', code: 'SH-02' },
  { id: 'orbital_star', label: 'Orbital Star', code: 'OR-03' },
  { id: 'quantum_core', label: 'Quantum Core', code: 'QC-04' },
  { id: 'instructor_seal', label: 'Instructor Seal', code: 'IN-05' },
];

export const AVATAR_BACKGROUNDS = [
  { id: 'bg_navy', label: 'Deep Navy Grid', cls: 'bg-[#081224]' },
  { id: 'bg_cyan', label: 'Cyan Hologram', cls: 'bg-gradient-to-br from-cyan-950 to-slate-950' },
  { id: 'bg_steel', label: 'Orbital Steel', cls: 'bg-gradient-to-br from-slate-800 to-slate-950' },
  { id: 'bg_amber', label: 'Command Amber', cls: 'bg-gradient-to-br from-amber-950/80 to-slate-950' },
];

export const AVATAR_FRAMES = [
  { id: 'frame_cyan', label: 'Tactical Cyan', cls: 'border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.28)]' },
  { id: 'frame_amber', label: 'Commander Gold', cls: 'border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.28)]' },
  { id: 'frame_blue', label: 'Electric Blue', cls: 'border-blue-400 shadow-[0_0_16px_rgba(96,165,250,0.28)]' },
  { id: 'frame_steel', label: 'Stealth Steel', cls: 'border-slate-500' },
];

/**
 * Resize and compress uploaded portrait images via Canvas (192x192 JPEG)
 * so LocalStorage quota is safely respected.
 */
export function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ.'));
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}
