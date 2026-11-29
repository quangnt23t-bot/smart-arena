import {
  Achievement,
  BossEntity,
  Campaign,
  MapRegion,
  NexusGameState,
  NexusItem,
  NpcOfficer,
  OfficerClassInfo,
  Operation,
  QuizQuestion,
  RankDefinition,
  TacticalSimulation,
  TechNode,
  TrainingAssignment,
  TrainingFlashcard,
  TrainingLesson,
  TrainingModule,
  LeaderboardMember,
} from '../types/game';
import {
  INITIAL_CLASSES,
  INITIAL_EXAM_SUBMISSIONS,
  INITIAL_PERIODIC_ASSESSMENTS,
  INITIAL_QUESTION_BANK,
  INITIAL_STUDENTS,
} from './academyData';
import { CHARACTER_ROSTER } from './characters';
import { INITIAL_TRAINING_PROGRAMS } from './trainingPrograms';

export const NEXUS_HQ_IMAGE = '/src/assets/images/nexus_command_hq_1795944605733.jpg';
export const NEXUS_MAP_IMAGE = '/src/assets/images/nexus_tactical_map_1795944607261.jpg';
export const NEXUS_AVATAR_DEFAULT = '/src/assets/images/char_vanguard_male_1795945988865.jpg';
export const BOSS_TITAN_IMAGE = '/src/assets/images/boss_data_titan_1795944607397.jpg';
export const BOSS_OVERLORD_IMAGE = '/src/assets/images/boss_system_overlord_1795944607630.jpg';
export const BOSS_NULL_IMAGE = '/src/assets/images/boss_null_entity_1795944607839.jpg';

export const AVATAR_OPTIONS = [
  { id: 'av_officer', label: 'Officer Unit 01', src: NEXUS_AVATAR_DEFAULT, unlockedDefault: true },
  { id: 'av_titan', label: 'Titan Protocol', src: BOSS_TITAN_IMAGE, unlockedDefault: true },
  { id: 'av_overlord', label: 'Cyber Sentinel', src: BOSS_OVERLORD_IMAGE, unlockedDefault: true },
  { id: 'av_null', label: 'Stealth Core', src: BOSS_NULL_IMAGE, unlockedDefault: false },
];

export const RANKS: RankDefinition[] = [
  { id: 'recruit', name: 'Recruit', order: 1, requiredLevel: 1, requiredMissions: 0, requiredTrainingMinutes: 0, description: 'Tân binh mới gia nhập Phân khu Huấn luyện NEXUS.', insigniaBars: 1 },
  { id: 'cadet', name: 'Cadet', order: 2, requiredLevel: 2, requiredMissions: 1, requiredTrainingMinutes: 10, description: 'Học viên chính thức vượt qua bài kiểm tra năng lực đầu tiên.', insigniaBars: 2 },
  { id: 'junior_officer', name: 'Junior Officer', order: 3, requiredLevel: 4, requiredMissions: 3, requiredTrainingMinutes: 30, description: 'Sĩ quan tập sự đủ quyền truy cập Data Zone.', insigniaBars: 3 },
  { id: 'officer', name: 'Officer', order: 4, requiredLevel: 6, requiredMissions: 6, requiredTrainingMinutes: 60, description: 'Sĩ quan điều phối các chiến dịch cấp phân khu.', insigniaBars: 4 },
  { id: 'senior_officer', name: 'Senior Officer', order: 5, requiredLevel: 9, requiredMissions: 10, requiredTrainingMinutes: 120, description: 'Chuyên viên cấp cao dẫn dắt phân tích dữ liệu đa ngành.', insigniaBars: 5 },
  { id: 'lieutenant', name: 'Lieutenant', order: 6, requiredLevel: 12, requiredMissions: 15, requiredTrainingMinutes: 200, description: 'Trung úy tác chiến tại các chiến dịch độ khó HARD.', insigniaBars: 6 },
  { id: 'captain', name: 'Captain', order: 7, requiredLevel: 16, requiredMissions: 22, requiredTrainingMinutes: 320, description: 'Đại úy chỉ huy đơn vị mô phỏng và phân khu nghiên cứu.', insigniaBars: 7 },
  { id: 'major', name: 'Major', order: 8, requiredLevel: 20, requiredMissions: 30, requiredTrainingMinutes: 480, description: 'Thiếu tá có quyền tiếp cận hồ sơ CLASSIFIED.', insigniaBars: 8 },
  { id: 'colonel', name: 'Colonel', order: 9, requiredLevel: 26, requiredMissions: 42, requiredTrainingMinutes: 720, description: 'Đại tá điều phối chiến lược liên khu vực toàn cầu.', insigniaBars: 9 },
  { id: 'commander', name: 'Commander', order: 10, requiredLevel: 34, requiredMissions: 60, requiredTrainingMinutes: 1200, description: 'Chỉ huy tối cao của mạng lưới học thuật NEXUS.', insigniaBars: 10 },
  { id: 'director', name: 'Director', order: 11, requiredLevel: 45, requiredMissions: 85, requiredTrainingMinutes: 2400, description: 'Giám đốc Điều hành Toàn cầu kỷ nguyên 2189.', insigniaBars: 11 },
];

export const OFFICER_CLASSES: OfficerClassInfo[] = [
  {
    id: 'commander',
    name: 'COMMANDER',
    roleTitle: 'Điều phối & Lãnh đạo Chiến dịch',
    description: 'Chuyên gia quản lý chiến dịch, tối ưu hóa phần thưởng khi hoàn thành Operations và Campaigns.',
    passiveBonus: '+15% EXP từ Operations & Campaigns',
    expMultiplier: 1.15,
    rpBonus: 2,
    scoreBonus: 5,
    skills: [
      { id: 'cmd_1', name: 'Tactical Briefing', effect: '+10% Credits từ mọi Operation', cost: 1 },
      { id: 'cmd_2', name: 'Command Authority', effect: '+15% tiến độ Campaign', cost: 2 },
      { id: 'cmd_3', name: 'Global Coordination', effect: '+20% EXP khi hoàn thành nhiệm vụ nhóm', cost: 3 },
    ],
    classMissionTitle: 'Hoàn tất 5 Operations điều phối',
    classAchievementTitle: 'Tactical Coordinator',
  },
  {
    id: 'engineer',
    name: 'ENGINEER',
    roleTitle: 'Công nghệ, Logic & Kỹ thuật',
    description: 'Bậc thầy toán học, vật lý và hệ thống số. Tối ưu Research Points cho Technology Tree.',
    passiveBonus: '+20% Research Points từ Training & Tech',
    expMultiplier: 1.1,
    rpBonus: 5,
    scoreBonus: 8,
    skills: [
      { id: 'eng_1', name: 'System Optimization', effect: '+5 Research Points mỗi phiên học', cost: 1 },
      { id: 'eng_2', name: 'Circuit Logic', effect: '+20% sát thương kiến thức ở Simulation Logic', cost: 2 },
      { id: 'eng_3', name: 'Quantum Core', effect: 'Giảm 15% chi phí mở khóa Technology Node', cost: 3 },
    ],
    classMissionTitle: 'Mở khóa 3 Technology Nodes',
    classAchievementTitle: 'Chief Systems Architect',
  },
  {
    id: 'analyst',
    name: 'ANALYST',
    roleTitle: 'Phân tích Dữ liệu & Chiến lược',
    description: 'Phát hiện mẫu hình trong dữ liệu, tối đa hóa độ chính xác Quiz và điểm Simulation.',
    passiveBonus: '+12% EXP & +10% Quiz/Simulation Score',
    expMultiplier: 1.12,
    rpBonus: 4,
    scoreBonus: 12,
    skills: [
      { id: 'ana_1', name: 'Pattern Recognition', effect: '+12% điểm trong Data Analysis & Quiz', cost: 1 },
      { id: 'ana_2', name: 'Predictive Matrix', effect: '+15% tỷ lệ đòn đánh chính xác cao', cost: 2 },
      { id: 'ana_3', name: 'Deep Intelligence', effect: '+25% EXP khi đạt 100% Quiz', cost: 3 },
    ],
    classMissionTitle: 'Đạt 100% chính xác trong một bài Quiz',
    classAchievementTitle: 'Master Data Strategist',
  },
  {
    id: 'specialist',
    name: 'SPECIALIST',
    roleTitle: 'Chuyên môn Tổng hợp Đa ngành',
    description: 'Linh hoạt trên mọi lĩnh vực từ khoa học xã hội đến kinh tế, luật và ngôn ngữ.',
    passiveBonus: '+10% EXP đồng đều trên toàn bộ Modules',
    expMultiplier: 1.1,
    rpBonus: 3,
    scoreBonus: 10,
    skills: [
      { id: 'spc_1', name: 'Cross-Disciplinary', effect: '+15% Mastery mỗi khi học bài mới', cost: 1 },
      { id: 'spc_2', name: 'Adaptive Curriculum', effect: '+10% Credits khi hoàn thành bài tập', cost: 2 },
      { id: 'spc_3', name: 'Polymath Protocol', effect: '+20% sát thương Boss mọi chuyên ngành', cost: 3 },
    ],
    classMissionTitle: 'Học ít nhất 3 Modules khác nhau',
    classAchievementTitle: 'Omni-Discipline Specialist',
  },
  {
    id: 'medic',
    name: 'MEDIC',
    roleTitle: 'Sinh học, Sức khỏe & Khoa học Sự sống',
    description: 'Bảo vệ sự ổn định tinh thần và khả năng hồi phục trong các bài mô phỏng dài hơi.',
    passiveBonus: '+25 Shield & Hồi phục ổn định trong Boss Battle',
    expMultiplier: 1.08,
    rpBonus: 4,
    scoreBonus: 8,
    skills: [
      { id: 'med_1', name: 'Bio-Stabilizer', effect: '+20 Shield khởi đầu mỗi trận Boss', cost: 1 },
      { id: 'med_2', name: 'Cognitive Recovery', effect: 'Hồi +8 HP mỗi câu trả lời đúng', cost: 2 },
      { id: 'med_3', name: 'Cellular Mastery', effect: '+25% EXP cho Sinh học & Hóa học', cost: 3 },
    ],
    classMissionTitle: 'Hoàn thành Crisis Response Simulation',
    classAchievementTitle: 'NEXUS Bio-Guardian',
  },
  {
    id: 'operative',
    name: 'OPERATIVE',
    roleTitle: 'Phản xạ Nhanh & Giải quyết Khủng hoảng',
    description: 'Tốc độ xử lý tình huống cực cao, chuyên gia vượt qua các bài kiểm tra có giới hạn thời gian.',
    passiveBonus: '+18% Combo Multiplier trong Battle & Simulation',
    expMultiplier: 1.12,
    rpBonus: 3,
    scoreBonus: 15,
    skills: [
      { id: 'opr_1', name: 'Hyper Reflex', effect: '+15% điểm khi trả lời nhanh', cost: 1 },
      { id: 'opr_2', name: 'Combo Surge', effect: 'Tăng sát thương theo chuỗi Combo liên tiếp', cost: 2 },
      { id: 'opr_3', name: 'Zero Latency', effect: '+25% Credits khi chiến thắng Boss', cost: 3 },
    ],
    classMissionTitle: 'Đạt chuỗi Combo x4 trong Boss Battle',
    classAchievementTitle: 'Apex Simulation Operative',
  },
];

export const NPC_OFFICERS: NpcOfficer[] = [
  {
    id: 'npc_atlas',
    name: 'Commander Atlas',
    role: 'Chỉ huy Phân khu Huấn luyện NEXUS',
    avatar: BOSS_OVERLORD_IMAGE,
    personality: 'Nghiêm nghị, kỷ luật thép, luôn đặt sự sẵn sàng của học viên lên hàng đầu.',
    dialogues: [
      'Chào Recruit VANGUARD. Năm 2189 không có chỗ cho sự trì hoãn—mỗi bài học bạn hoàn thành là một tuyến phòng thủ tri thức vững chắc hơn.',
      'Hãy bắt đầu với OPERATION ZERO và đạt quân hàm Cadet để mở khóa toàn bộ mạng lưới mô phỏng.',
    ],
    recommendedOpId: 'op_daily_1',
  },
  {
    id: 'npc_vektor',
    name: 'Analyst Vektor',
    role: 'Trưởng ban Phân tích Dữ liệu & Tình báo',
    avatar: NEXUS_AVATAR_DEFAULT,
    personality: 'Sắc bén, tư duy xác suất, thích các bản báo cáo chính xác đến từng phần trăm.',
    dialogues: [
      'Mạng lưới toàn cầu đang xuất hiện nhiều nhiễu loạn dữ liệu. Hãy vào Intelligence Center và Simulation để rèn phản xạ phân tích.',
      'Độ chính xác Quiz 100% sẽ kích hoạt phần thưởng Research Points tối đa cho cây công nghệ.',
    ],
    recommendedOpId: 'op_intel_1',
  },
  {
    id: 'npc_nova',
    name: 'Engineer Nova',
    role: 'Kiến trúc sư Hệ thống & Technology Tree',
    avatar: BOSS_TITAN_IMAGE,
    personality: 'Nhiệt huyết, sáng tạo, say mê kiến trúc máy tính và trí tuệ nhân tạo.',
    dialogues: [
      'Research Points bạn thu thập từ Training Center có thể mở khóa trực tiếp các nút trong Technology Tree.',
      'Tôi đã chuẩn bị sẵn nhánh Computing và Artificial Intelligence chờ bạn kích hoạt.',
    ],
    recommendedOpId: 'op_acad_1',
  },
  {
    id: 'npc_nexus_ai',
    name: 'AI Core NEXUS',
    role: 'Hệ điều hành Trí tuệ Nhân tạo Trung tâm',
    avatar: BOSS_NULL_IMAGE,
    personality: 'Khách quan, toàn tri, điều phối toàn bộ hệ thống mô phỏng và đánh giá năng lực.',
    dialogues: [
      'Hệ thống NEXUS đang hoạt động ở trạng thái NOMINAL. Mọi dữ liệu học tập của bạn được đồng bộ hóa theo thời gian thực.',
      'Khuyến nghị: Duy trì Training Streak hằng ngày để tối ưu hóa tốc độ thăng cấp quân hàm.',
    ],
  },
  {
    id: 'npc_rhea',
    name: 'Chief Medic Rhea',
    role: 'Trưởng bộ phận Sinh học & Phục hồi Nhận thức',
    avatar: NEXUS_AVATAR_DEFAULT,
    personality: 'Điềm tĩnh, thấu cảm, chú trọng cân bằng giữa hiệu suất học tập và sức bền.',
    dialogues: [
      'Đừng quên sử dụng các module Sinh học và Simulation Crisis Response để nâng cao khả năng ra quyết định dưới áp lực.',
    ],
  },
];

export const INITIAL_MODULES: TrainingModule[] = [
  { id: 'mod_math', name: 'Mathematics', code: 'MTH-101', category: 'STEM Core', description: 'Đại số, giải tích, xác suất và mô hình toán học.', level: 1, exp: 0, mastery: 10, trainingMinutes: 0 },
  { id: 'mod_cs', name: 'Computer Science', code: 'CSC-204', category: 'Cyber & Logic', description: 'Thuật toán, cấu trúc dữ liệu, kiến trúc hệ thống số.', level: 1, exp: 0, mastery: 12, trainingMinutes: 0 },
  { id: 'mod_physics', name: 'Physics', code: 'PHY-110', category: 'Applied Science', description: 'Cơ học, điện từ trường, quang học và năng lượng.', level: 1, exp: 0, mastery: 8, trainingMinutes: 0 },
  { id: 'mod_english', name: 'English', code: 'LNG-102', category: 'Communication', description: 'Tiếng Anh học thuật, thuật ngữ kỹ thuật và giao tiếp quốc tế.', level: 1, exp: 0, mastery: 10, trainingMinutes: 0 },
  { id: 'mod_literature', name: 'Literature', code: 'LIT-105', category: 'Humanities', description: 'Phân tích văn bản, lập luận ngôn từ và diễn đạt.', level: 1, exp: 0, mastery: 6, trainingMinutes: 0 },
  { id: 'mod_chemistry', name: 'Chemistry', code: 'CHM-112', category: 'Applied Science', description: 'Cấu trúc phân tử, phản ứng hóa học và vật liệu mới.', level: 1, exp: 0, mastery: 5, trainingMinutes: 0 },
  { id: 'mod_biology', name: 'Biology', code: 'BIO-115', category: 'Life Science', description: 'Sinh học tế bào, di truyền học và hệ sinh thái.', level: 1, exp: 0, mastery: 5, trainingMinutes: 0 },
  { id: 'mod_history', name: 'History', code: 'HIS-120', category: 'Strategic Context', description: 'Lịch sử văn minh, địa chính trị và bài học chiến lược.', level: 1, exp: 0, mastery: 6, trainingMinutes: 0 },
  { id: 'mod_geography', name: 'Geography', code: 'GEO-122', category: 'Earth Systems', description: 'Địa lý tự nhiên, khí hậu và bản đồ học vệ tinh.', level: 1, exp: 0, mastery: 4, trainingMinutes: 0 },
  { id: 'mod_philosophy', name: 'Philosophy', code: 'PHL-130', category: 'Critical Thinking', description: 'Logic hình thức, nhận thức luận và đạo đức công nghệ.', level: 1, exp: 0, mastery: 7, trainingMinutes: 0 },
  { id: 'mod_economics', name: 'Economics', code: 'ECO-201', category: 'Resource Strategy', description: 'Kinh tế vĩ mô, phân bổ nguồn lực và phân tích thị trường.', level: 1, exp: 0, mastery: 5, trainingMinutes: 0 },
  { id: 'mod_law', name: 'Law', code: 'LAW-205', category: 'Governance', description: 'Pháp lý công nghệ, an ninh dữ liệu và điều ước quốc tế.', level: 1, exp: 0, mastery: 4, trainingMinutes: 0 },
];

export const INITIAL_LESSONS: TrainingLesson[] = [
  {
    id: 'les_1',
    moduleId: 'mod_math',
    title: 'Hệ phương trình tuyến tính & Ma trận cơ bản',
    content: 'Ma trận là cấu trúc cốt lõi trong xử lý dữ liệu vệ tinh và đồ họa máy tính năm 2189. Phép nhân ma trận A(m×n) với B(n×p) tạo ra ma trận kích thước m×p, nền tảng cho mọi phép biến đổi không gian.',
    notes: 'Điều kiện nhân ma trận: số cột của A bằng số hàng của B.',
    durationMinutes: 15,
    completed: false,
  },
  {
    id: 'les_2',
    moduleId: 'mod_cs',
    title: 'Độ phức tạp thuật toán Big-O & Tìm kiếm nhị phân',
    content: 'Trong các trung tâm dữ liệu NEXUS chứa hàng tỷ bản ghi, thuật toán O(log n) như Binary Search giúp giảm số phép so sánh từ hàng tỷ xuống còn khoảng 30 bước.',
    notes: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²).',
    durationMinutes: 20,
    completed: false,
  },
  {
    id: 'les_3',
    moduleId: 'mod_physics',
    title: 'Định luật bảo toàn động lượng & Quỹ đạo vệ tinh',
    content: 'Tổng động lượng của một hệ cô lập luôn được bảo toàn. Đây là nguyên lý tính toán lực đẩy điều chỉnh quỹ đạo cho các trạm không gian NEXUS.',
    notes: 'p = m · v (kg·m/s).',
    durationMinutes: 15,
    completed: false,
  },
  {
    id: 'les_4',
    moduleId: 'mod_english',
    title: 'Academic Reporting & Technical Collocations',
    content: 'Sử dụng cấu trúc chính xác trong báo cáo tình báo quốc tế: "Conduct an analysis", "Mitigate potential risks", "Verify empirical evidence".',
    notes: 'Ưu tiên động từ chính xác thay vì cụm từ mơ hồ.',
    durationMinutes: 15,
    completed: false,
  },
  {
    id: 'les_5',
    moduleId: 'mod_economics',
    title: 'Chi phí cơ hội & Tối ưu hóa nguồn lực chiến dịch',
    content: 'Khi phân bổ Credits và Research Points hạn chế, giá trị của phương án tốt nhất bị bỏ qua chính là chi phí cơ hội (Opportunity Cost).',
    notes: 'Luôn so sánh hiệu suất biên trên mỗi đơn vị tài nguyên.',
    durationMinutes: 15,
    completed: false,
  },
];

export const INITIAL_ASSIGNMENTS: TrainingAssignment[] = [
  { id: 'asg_1', moduleId: 'mod_math', title: 'Giải 3 bài tập định thức ma trận 2×2', completed: false, rewardExp: 30, rewardRp: 6 },
  { id: 'asg_2', moduleId: 'mod_cs', title: 'Phân tích độ phức tạp 2 vòng lặp lồng nhau', completed: false, rewardExp: 35, rewardRp: 8 },
  { id: 'asg_3', moduleId: 'mod_english', title: 'Viết tóm tắt 5 câu báo cáo kỹ thuật bằng tiếng Anh', completed: false, rewardExp: 25, rewardRp: 5 },
  { id: 'asg_4', moduleId: 'mod_physics', title: 'Tính vận tốc vũ trụ cấp 1 quanh quỹ đạo Trái Đất', completed: false, rewardExp: 35, rewardRp: 7 },
];

export const INITIAL_FLASHCARDS: TrainingFlashcard[] = [
  { id: 'fc_1', moduleId: 'mod_cs', front: 'Độ phức tạp thời gian của Binary Search trên mảng đã sắp xếp?', back: 'O(log n)', reviews: 0, mastered: false },
  { id: 'fc_2', moduleId: 'mod_math', front: 'Giá trị của sin²(θ) + cos²(θ) với mọi góc θ?', back: '1', reviews: 0, mastered: false },
  { id: 'fc_3', moduleId: 'mod_physics', front: 'Đơn vị đo tần số trong hệ SI?', back: 'Hertz (Hz) = 1 chu kỳ/giây', reviews: 0, mastered: false },
  { id: 'fc_4', moduleId: 'mod_english', front: 'Nghĩa của thuật ngữ "Anomaly" trong báo cáo hệ thống?', back: 'Sự bất thường / Dị thường sai lệch khỏi quy chuẩn', reviews: 0, mastered: false },
  { id: 'fc_5', moduleId: 'mod_economics', front: 'Opportunity Cost (Chi phí cơ hội) là gì?', back: 'Giá trị của lựa chọn thay thế tốt nhất bị bỏ qua khi đưa ra quyết định.', reviews: 0, mastered: false },
];

export const INITIAL_QUESTIONS: QuizQuestion[] = [
  // Computer Science (mod_cs) - 10 unique questions
  { id: 'q_1', moduleId: 'mod_cs', type: 'mcq', difficulty: 'easy', prompt: 'Cấu trúc dữ liệu nào hoạt động theo nguyên tắc LIFO (Vào sau, ra trước)?', options: ['Stack (Ngăn xếp)', 'Queue (Hàng đợi)', 'Linked List', 'Binary Tree'], correctAnswer: 'Stack (Ngăn xếp)', explanation: 'Stack (LIFO) đẩy và lấy phần tử tại cùng một đỉnh.', rewardExp: 20 },
  { id: 'q_5', moduleId: 'mod_cs', type: 'true_false', difficulty: 'easy', prompt: 'Đúng hay Sai: Giao thức HTTPS sử dụng mã hóa TLS/SSL để bảo vệ dữ liệu truyền tải.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'HTTPS kết hợp HTTP với TLS để đảm bảo tính bảo mật và toàn vẹn.', rewardExp: 18 },
  { id: 'q_10', moduleId: 'mod_cs', type: 'mcq', difficulty: 'hard', prompt: 'Thuật toán tìm đường đi ngắn nhất trên đồ thị có trọng số không âm là thuật toán nào?', options: ['Dijkstra', 'Bubble Sort', 'K-Means', 'QuickSelect'], correctAnswer: 'Dijkstra', explanation: 'Thuật toán Dijkstra tìm đường đi ngắn nhất từ một đỉnh nguồn với trọng số >= 0.', rewardExp: 32 },
  { id: 'q_cs_1', moduleId: 'mod_cs', type: 'mcq', difficulty: 'easy', prompt: 'Cấu trúc dữ liệu nào hoạt động theo nguyên tắc FIFO (Vào trước, ra trước)?', options: ['Queue (Hàng đợi)', 'Stack (Ngăn xếp)', 'Heap', 'Trie'], correctAnswer: 'Queue (Hàng đợi)', explanation: 'Queue chèn phần tử ở cuối (enqueue) và lấy ra ở đầu (dequeue) theo thứ tự FIFO.', rewardExp: 20 },
  { id: 'q_cs_2', moduleId: 'mod_cs', type: 'mcq', difficulty: 'medium', prompt: 'Độ phức tạp thời gian trung bình của thuật toán tìm kiếm nhị phân (Binary Search) là gì?', options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary Search chia đôi không gian tìm kiếm sau mỗi bước so sánh.', rewardExp: 24 },
  { id: 'q_cs_3', moduleId: 'mod_cs', type: 'fill_blank', difficulty: 'medium', prompt: 'Số lượng giá trị khác nhau có thể biểu diễn bằng 1 byte (8 bit) là bao nhiêu? (Nhập số)', correctAnswer: '256', explanation: '8 bit có 2^8 = 256 trạng thái từ 0 đến 255.', rewardExp: 24 },
  { id: 'q_cs_4', moduleId: 'mod_cs', type: 'mcq', difficulty: 'medium', prompt: 'Trong hệ quản trị cơ sở dữ liệu quan hệ, khóa nào dùng để liên kết tới khóa chính của bảng khác?', options: ['Foreign Key', 'Primary Key', 'Composite Key', 'Candidate Key'], correctAnswer: 'Foreign Key', explanation: 'Foreign Key (khóa ngoại) thiết lập ràng buộc toàn vẹn tham chiếu giữa hai bảng.', rewardExp: 25 },
  { id: 'q_cs_5', moduleId: 'mod_cs', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Bảng băm (Hash Table) có thời gian truy xuất trung bình O(1) nếu hàm băm phân bố tốt.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'Hàm băm ánh xạ khóa trực tiếp tới chỉ số bucket nên truy xuất trung bình đạt O(1).', rewardExp: 24 },
  { id: 'q_cs_6', moduleId: 'mod_cs', type: 'mcq', difficulty: 'hard', prompt: 'Trong mô hình TCP/IP, giao thức nào hoạt động ở tầng Transport và đảm bảo truyền dữ liệu tin cậy theo thứ tự?', options: ['TCP', 'UDP', 'ICMP', 'ARP'], correctAnswer: 'TCP', explanation: 'TCP cung cấp cơ chế bắt tay 3 bước, xác nhận gói tin và truyền lại khi mất gói.', rewardExp: 30 },
  { id: 'q_cs_7', moduleId: 'mod_cs', type: 'short_answer', difficulty: 'hard', prompt: 'Viết tắt của phương pháp duyệt đồ thị theo chiều sâu trong khoa học máy tính là gì? (3 chữ cái tiếng Anh)', correctAnswer: 'DFS', explanation: 'DFS là viết tắt của Depth-First Search (Tìm kiếm theo chiều sâu).', rewardExp: 30 },

  // Mathematics (mod_math) - 8 unique questions
  { id: 'q_2', moduleId: 'mod_math', type: 'fill_blank', difficulty: 'medium', prompt: 'Định thức của ma trận 2×2 [[4, 2], [1, 3]] bằng bao nhiêu? (Nhập số)', correctAnswer: '10', explanation: 'det = 4×3 - 2×1 = 12 - 2 = 10.', rewardExp: 25 },
  { id: 'q_math_1', moduleId: 'mod_math', type: 'mcq', difficulty: 'easy', prompt: 'Đạo hàm của hàm số f(x) = 3x² + 2x - 5 là gì?', options: ['6x + 2', '3x + 2', '6x² + 2', '6x - 5'], correctAnswer: '6x + 2', explanation: 'Áp dụng quy tắc lũy thừa: (xⁿ)\' = n·xⁿ⁻¹ cho từng hạng tử.', rewardExp: 20 },
  { id: 'q_math_2', moduleId: 'mod_math', type: 'fill_blank', difficulty: 'easy', prompt: 'Giá trị của log₂(64) bằng bao nhiêu? (Nhập số)', correctAnswer: '6', explanation: 'Vì 2⁶ = 64 nên log₂(64) = 6.', rewardExp: 20 },
  { id: 'q_math_3', moduleId: 'mod_math', type: 'mcq', difficulty: 'medium', prompt: 'Tung đồng thời hai đồng xu cân đối. Xác suất để cả hai mặt đều ngửa là bao nhiêu?', options: ['1/4', '1/2', '1/3', '3/4'], correctAnswer: '1/4', explanation: 'Không gian mẫu có 4 kết quả đồng khả năng: {NN, NS, SN, SS}, chỉ có 1 kết quả NN.', rewardExp: 24 },
  { id: 'q_math_4', moduleId: 'mod_math', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Hai vectơ khác vectơ-không vuông góc với nhau khi và chỉ khi tích vô hướng của chúng bằng 0.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'u · v = |u||v|cos(90°) = 0.', rewardExp: 24 },
  { id: 'q_math_5', moduleId: 'mod_math', type: 'fill_blank', difficulty: 'medium', prompt: 'Tổng các góc trong của một ngũ giác lồi bằng bao nhiêu độ? (Nhập số)', correctAnswer: '540', explanation: 'Công thức (n - 2) × 180° với n = 5 cho kết quả 3 × 180° = 540°.', rewardExp: 25 },
  { id: 'q_math_6', moduleId: 'mod_math', type: 'mcq', difficulty: 'hard', prompt: 'Tích phân xác định ∫₀² 3x² dx có giá trị bằng bao nhiêu?', options: ['8', '6', '12', '4'], correctAnswer: '8', explanation: 'Nguyên hàm là x³, thế cận từ 0 đến 2 được 2³ - 0³ = 8.', rewardExp: 30 },
  { id: 'q_math_7', moduleId: 'mod_math', type: 'mcq', difficulty: 'hard', prompt: 'Trong một cấp số cộng có u₁ = 3 và công sai d = 4, số hạng thứ 10 (u₁₀) bằng bao nhiêu?', options: ['39', '43', '35', '40'], correctAnswer: '39', explanation: 'u₁₀ = u₁ + 9d = 3 + 9×4 = 39.', rewardExp: 28 },

  // Physics (mod_physics) - 8 unique questions
  { id: 'q_3', moduleId: 'mod_physics', type: 'mcq', difficulty: 'easy', prompt: 'Đại lượng nào được đo bằng đơn vị Joule (J)?', options: ['Công và Năng lượng', 'Lực', 'Công suất', 'Áp suất'], correctAnswer: 'Công và Năng lượng', explanation: 'Joule là đơn vị chuẩn đo công cơ học và năng lượng trong hệ SI.', rewardExp: 20 },
  { id: 'q_phy_1', moduleId: 'mod_physics', type: 'mcq', difficulty: 'easy', prompt: 'Định luật Ohm cho đoạn mạch thuần điện trở được biểu diễn bởi công thức nào?', options: ['I = U / R', 'I = U × R', 'U = I / R', 'P = U / I'], correctAnswer: 'I = U / R', explanation: 'Cường độ dòng điện tỷ lệ thuận với hiệu điện thế và tỷ lệ nghịch với điện trở.', rewardExp: 20 },
  { id: 'q_phy_2', moduleId: 'mod_physics', type: 'fill_blank', difficulty: 'medium', prompt: 'Một vật khối lượng 4 kg chuyển động với vận tốc 3 m/s. Động lượng của vật là bao nhiêu kg·m/s? (Nhập số)', correctAnswer: '12', explanation: 'Động lượng p = m·v = 4 × 3 = 12 kg·m/s.', rewardExp: 24 },
  { id: 'q_phy_3', moduleId: 'mod_physics', type: 'mcq', difficulty: 'medium', prompt: 'Tốc độ ánh sáng trong chân không xấp xỉ giá trị nào sau đây?', options: ['3 × 10⁸ m/s', '3 × 10⁶ m/s', '3 × 10⁵ m/s', '3 × 10¹⁰ m/s'], correctAnswer: '3 × 10⁸ m/s', explanation: 'c ≈ 299.792.458 m/s ≈ 3 × 10⁸ m/s.', rewardExp: 24 },
  { id: 'q_phy_4', moduleId: 'mod_physics', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Sóng điện từ có thể truyền được trong môi trường chân không.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'Khác với sóng cơ, sóng điện từ không cần môi trường vật chất để lan truyền.', rewardExp: 22 },
  { id: 'q_phy_5', moduleId: 'mod_physics', type: 'mcq', difficulty: 'medium', prompt: 'Động năng của một vật khối lượng 2 kg chuyển động ở vận tốc 5 m/s bằng bao nhiêu Joule?', options: ['25 J', '10 J', '50 J', '5 J'], correctAnswer: '25 J', explanation: 'Wđ = ½·m·v² = ½ × 2 × 25 = 25 J.', rewardExp: 26 },
  { id: 'q_phy_6', moduleId: 'mod_physics', type: 'mcq', difficulty: 'hard', prompt: 'Trong giao thoa ánh sáng, hiện tượng nào chứng minh ánh sáng có tính chất sóng?', options: ['Tạo thành các vân sáng tối xen kẽ', 'Hiệu ứng quang điện', 'Bức xạ nhiệt đen', 'Tán xạ Compton'], correctAnswer: 'Tạo thành các vân sáng tối xen kẽ', explanation: 'Giao thoa và nhiễu xạ là đặc trưng cơ bản của sóng.', rewardExp: 30 },
  { id: 'q_phy_7', moduleId: 'mod_physics', type: 'fill_blank', difficulty: 'hard', prompt: 'Một thiết bị tiêu thụ công suất 600 W hoạt động liên tục trong 10 giây. Năng lượng tiêu thụ bằng bao nhiêu Joule? (Nhập số)', correctAnswer: '6000', explanation: 'A = P × t = 600 × 10 = 6000 J.', rewardExp: 28 },

  // Economics (mod_economics) - 8 unique questions
  { id: 'q_9', moduleId: 'mod_economics', type: 'mcq', difficulty: 'medium', prompt: 'Khi nguồn cung giảm mạnh trong khi cầu không đổi, điểm cân bằng thị trường sẽ dịch chuyển thế nào?', options: ['Giá tăng, sản lượng giảm', 'Giá giảm, sản lượng tăng', 'Giá tăng, sản lượng tăng', 'Không đổi'], correctAnswer: 'Giá tăng, sản lượng giảm', explanation: 'Đường cung dịch chuyển sang trái làm tăng giá cân bằng và giảm lượng giao dịch.', rewardExp: 25 },
  { id: 'q_eco_1', moduleId: 'mod_economics', type: 'mcq', difficulty: 'easy', prompt: 'Khái niệm "Chi phí cơ hội" (Opportunity Cost) dùng để chỉ điều gì?', options: ['Giá trị của lựa chọn thay thế tốt nhất bị bỏ qua', 'Tổng chi phí cố định của doanh nghiệp', 'Thuế suất đánh trên hàng hóa', 'Chi phí khấu hao máy móc'], correctAnswer: 'Giá trị của lựa chọn thay thế tốt nhất bị bỏ qua', explanation: 'Mọi quyết định phân bổ nguồn lực khan hiếm đều đánh đổi phương án thay thế tốt nhất kế tiếp.', rewardExp: 20 },
  { id: 'q_eco_2', moduleId: 'mod_economics', type: 'mcq', difficulty: 'medium', prompt: 'Chỉ số nào thường được dùng để đo lường tổng giá trị hàng hóa và dịch vụ cuối cùng sản xuất trong phạm vi một quốc gia?', options: ['GDP', 'CPI', 'Gini', 'ROI'], correctAnswer: 'GDP', explanation: 'GDP (Gross Domestic Product) đo tổng sản phẩm quốc nội trong một thời kỳ.', rewardExp: 24 },
  { id: 'q_eco_3', moduleId: 'mod_economics', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Lạm phát vừa phải là sự gia tăng liên tục của mức giá chung theo thời gian làm giảm sức mua của đồng tiền.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'Khi mức giá chung tăng, cùng một đơn vị tiền tệ mua được ít hàng hóa hơn.', rewardExp: 22 },
  { id: 'q_eco_4', moduleId: 'mod_economics', type: 'mcq', difficulty: 'medium', prompt: 'Ngân hàng Trung ương sử dụng công cụ nào sau đây thuộc chính sách tiền tệ?', options: ['Điều chỉnh lãi suất điều hành và tỷ lệ dự trữ bắt buộc', 'Tăng thuế thu nhập doanh nghiệp', 'Xây dựng đường cao tốc công cộng', 'Trợ cấp trực tiếp cho nông dân'], correctAnswer: 'Điều chỉnh lãi suất điều hành và tỷ lệ dự trữ bắt buộc', explanation: 'Lãi suất và dự trữ bắt buộc điều tiết cung tiền (chính sách tiền tệ), còn thuế và chi tiêu là chính sách tài khóa.', rewardExp: 26 },
  { id: 'q_eco_5', moduleId: 'mod_economics', type: 'mcq', difficulty: 'hard', prompt: 'Khi độ co giãn của cầu theo giá |Ed| > 1, doanh nghiệp giảm giá bán nhẹ sẽ dẫn đến kết quả nào về tổng doanh thu?', options: ['Tổng doanh thu tăng', 'Tổng doanh thu giảm', 'Tổng doanh thu không đổi', 'Lượng cầu giảm mạnh'], correctAnswer: 'Tổng doanh thu tăng', explanation: 'Cầu co giãn mạnh nên % lượng cầu tăng lớn hơn % giá giảm, giúp doanh thu tăng.', rewardExp: 30 },
  { id: 'q_eco_6', moduleId: 'mod_economics', type: 'fill_blank', difficulty: 'medium', prompt: 'Một dự án đầu tư chi 200 Credits và thu về tổng cộng 260 Credits. Tỷ suất lợi nhuận ROI bằng bao nhiêu phần trăm? (Chỉ nhập số)', correctAnswer: '30', explanation: 'ROI = (260 - 200) / 200 × 100% = 30%.', rewardExp: 26 },
  { id: 'q_eco_7', moduleId: 'mod_economics', type: 'mcq', difficulty: 'hard', prompt: 'Hiện tượng "Quy luật lợi suất cận biên giảm dần" phát biểu điều gì trong ngắn hạn?', options: ['Thêm mãi một yếu tố đầu vào biến đổi vào đầu vào cố định sẽ làm sản lượng tăng thêm giảm dần', 'Chi phí cố định luôn tăng theo sản lượng', 'Giá thị trường luôn giảm khi quy mô tăng', 'Lợi nhuận biên luôn âm'], correctAnswer: 'Thêm mãi một yếu tố đầu vào biến đổi vào đầu vào cố định sẽ làm sản lượng tăng thêm giảm dần', explanation: 'Từ một ngưỡng nhất định, mỗi đơn vị đầu vào bổ sung tạo ra ít sản phẩm tăng thêm hơn.', rewardExp: 32 },

  // Philosophy & Logic (mod_philosophy) - 8 unique questions
  { id: 'q_8', moduleId: 'mod_philosophy', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Trong logic mệnh đề, phép kéo theo (P → Q) chỉ sai khi P đúng và Q sai.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'Bảng chân trị của P → Q trả về Sai duy nhất trong trường hợp P = Đúng, Q = Sai.', rewardExp: 24 },
  { id: 'q_phi_1', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'easy', prompt: 'Trong logic hình thức, quy tắc suy luận Modus Ponens có dạng chuẩn nào?', options: ['Nếu P → Q và P đúng, suy ra Q đúng', 'Nếu P → Q và Q đúng, suy ra P đúng', 'Nếu P hoặc Q đúng, suy ra P sai', 'Nếu P → Q, suy ra Q → P'], correctAnswer: 'Nếu P → Q và P đúng, suy ra Q đúng', explanation: 'Modus Ponens khẳng định tiền đề P để suy ra hệ quả Q.', rewardExp: 22 },
  { id: 'q_phi_2', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'medium', prompt: 'Theo định luật De Morgan, phủ định của mệnh đề (P ∧ Q) tương đương logic với biểu thức nào?', options: ['(¬P ∨ ¬Q)', '(¬P ∧ ¬Q)', '(P ∨ ¬Q)', '(¬P → Q)'], correctAnswer: '(¬P ∨ ¬Q)', explanation: '¬(P ∧ Q) ≡ ¬P ∨ ¬Q.', rewardExp: 26 },
  { id: 'q_phi_3', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'medium', prompt: 'Lỗi ngụy biện "Công kích cá nhân" (Ad Hominem) xảy ra khi nào trong tranh luận?', options: ['Tấn công nhân thân người nói thay vì phản bác lập luận', 'Đưa ra số liệu thống kê thực nghiệm', 'Phân tích giả thiết phản chứng', 'So sánh hai hệ thống tương đồng'], correctAnswer: 'Tấn công nhân thân người nói thay vì phản bác lập luận', explanation: 'Ad Hominem đánh lạc hướng khỏi nội dung logic của luận điểm.', rewardExp: 24 },
  { id: 'q_phi_4', moduleId: 'mod_philosophy', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Phép phản đảo (¬Q → ¬P) luôn có cùng giá trị chân lý với mệnh đề gốc (P → Q).', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'P → Q và ¬Q → ¬P là hai mệnh đề tương đương logic.', rewardExp: 25 },
  { id: 'q_phi_5', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'hard', prompt: 'Nguyên lý "Dao cạo Ockham" (Occam\'s Razor) khuyên chúng ta điều gì khi so sánh các giả thuyết giải thích cùng hiện tượng?', options: ['Ưu tiên giả thuyết đơn giản nhất với ít giả định dư thừa nhất', 'Chọn giả thuyết có nhiều biến số nhất', 'Bác bỏ mọi bằng chứng thực nghiệm', 'Luôn giữ nguyên giả thuyết cũ'], correctAnswer: 'Ưu tiên giả thuyết đơn giản nhất với ít giả định dư thừa nhất', explanation: 'Không nên nhân rộng thực thể hay giả định vượt quá mức cần thiết.', rewardExp: 30 },
  { id: 'q_phi_6', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'hard', prompt: 'Trong đạo đức học công nghệ, khung tiếp cận "Vị lợi" (Utilitarianism) đánh giá hành động dựa trên tiêu chí chính nào?', options: ['Tối đa hóa lợi ích ròng và giảm thiểu tác hại cho số đông', 'Chỉ tuân theo mệnh lệnh bất kể hậu quả', 'Chỉ xét động cơ cá nhân của người viết mã', 'Ưu tiên lợi ích của một nhóm nhỏ'], correctAnswer: 'Tối đa hóa lợi ích ròng và giảm thiểu tác hại cho số đông', explanation: 'Thuyết vị lợi tập trung vào hệ quả phúc lợi tổng thể của quyết định.', rewardExp: 30 },
  { id: 'q_phi_7', moduleId: 'mod_philosophy', type: 'mcq', difficulty: 'hard', prompt: 'Ngụy biện "Lệch hướng giả tạo" (Straw Man) là gì?', options: ['Bóp méo luận điểm của đối phương thành phiên bản yếu hơn để dễ bác bỏ', 'Trích dẫn chính xác toàn bộ lập luận của đối phương', 'Sử dụng suy luận quy nạp từ mẫu lớn', 'Kiểm chứng lại dữ liệu gốc'], correctAnswer: 'Bóp méo luận điểm của đối phương thành phiên bản yếu hơn để dễ bác bỏ', explanation: 'Straw Man thay thế lập luận thật bằng một hình nộm dễ công kích.', rewardExp: 30 },

  // Other Academic Modules (English, Biology, Chemistry, History, Law)
  { id: 'q_4', moduleId: 'mod_english', type: 'mcq', difficulty: 'easy', prompt: 'Choose the correct academic verb: "The team must _____ the telemetry anomalies before launch."', options: ['mitigate', 'mitigating', 'mitigated', 'mitigates'], correctAnswer: 'mitigate', explanation: 'Sau động từ khuyết thiếu "must" dùng động từ nguyên thể không "to".', rewardExp: 20 },
  { id: 'q_eng_1', moduleId: 'mod_english', type: 'mcq', difficulty: 'medium', prompt: 'Select the closest synonym for "empirical" in scientific research reports:', options: ['observational / experimental', 'hypothetical', 'fabricated', 'redundant'], correctAnswer: 'observational / experimental', explanation: '"Empirical" chỉ dữ liệu thu được từ quan sát và thực nghiệm thực tế.', rewardExp: 24 },
  { id: 'q_6', moduleId: 'mod_biology', type: 'mcq', difficulty: 'medium', prompt: 'Phân tử nào mang thông tin di truyền từ nhân ra ribosome để tổng hợp protein?', options: ['mRNA', 'ATP', 'Lipid', 'Hemoglobin'], correctAnswer: 'mRNA', explanation: 'mRNA (ARN thông tin) sao chép mã di truyền từ ADN tới ribosome.', rewardExp: 24 },
  { id: 'q_bio_1', moduleId: 'mod_biology', type: 'mcq', difficulty: 'easy', prompt: 'Bào quan nào trong tế bào nhân thực đóng vai trò chính tạo ra năng lượng ATP qua hô hấp tế bào?', options: ['Ti thể (Mitochondria)', 'Bộ máy Golgi', 'Không bào', 'Trung thể'], correctAnswer: 'Ti thể (Mitochondria)', explanation: 'Ti thể là "nhà máy năng lượng" tổng hợp phần lớn ATP cho tế bào.', rewardExp: 20 },
  { id: 'q_7', moduleId: 'mod_chemistry', type: 'short_answer', difficulty: 'easy', prompt: 'Nguyên tố hóa học nào có ký hiệu là Fe và số hiệu nguyên tử 26? (Ghi tên tiếng Việt)', correctAnswer: 'Sắt', explanation: 'Fe (Ferrum) là nguyên tố Sắt, kim loại nền tảng trong kỹ thuật hợp kim.', rewardExp: 20 },
  { id: 'q_11', moduleId: 'mod_history', type: 'mcq', difficulty: 'easy', prompt: 'Cuộc Cách mạng Công nghiệp lần thứ nhất khởi phát ở quốc gia nào vào thế kỷ XVIII?', options: ['Anh', 'Pháp', 'Đức', 'Hoa Kỳ'], correctAnswer: 'Anh', explanation: 'Nước Anh là nơi khởi nguồn của máy hơi nước và cơ giới hóa sản xuất.', rewardExp: 18 },
  { id: 'q_12', moduleId: 'mod_law', type: 'true_false', difficulty: 'medium', prompt: 'Đúng hay Sai: Nguyên tắc tối thiểu hóa dữ liệu (Data Minimization) yêu cầu chỉ thu thập đúng lượng dữ liệu cần thiết cho mục đích đã công bố.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng', explanation: 'Data Minimization là trụ cột của các khung pháp lý bảo vệ dữ liệu hiện đại.', rewardExp: 22 },
];

export const INITIAL_OPERATIONS: Operation[] = [
  // 10 Daily Operations
  { id: 'op_daily_1', codename: 'OP-D01 // PULSE', title: 'Huấn luyện tập trung 15 phút', briefing: 'Duy trì nhịp độ tiếp thu dữ liệu tại Training Center.', objective: 'Hoàn thành 15 phút học tập.', category: 'Daily', difficulty: 'EASY', objectiveType: 'training_minutes', target: 15, progress: 0, rewardExp: 45, rewardCredits: 60, rewardRp: 10, timeLimitLabel: '24H', intelNote: 'Đồng hồ Training Center tự động ghi nhận thời gian.', completionReport: 'Hiệu suất tiếp thu ổn định.', status: 'active' },
  { id: 'op_daily_2', codename: 'OP-D02 // VERIFY', title: 'Kiểm định 5 câu hỏi Quiz', briefing: 'Xác thực năng lực phản xạ kiến thức đa ngành.', objective: 'Trả lời 5 câu hỏi Quiz hoặc Simulation.', category: 'Daily', difficulty: 'EASY', objectiveType: 'quiz_questions', target: 5, progress: 0, rewardExp: 40, rewardCredits: 50, rewardRp: 8, timeLimitLabel: '24H', intelNote: 'Có thể thực hiện trong Training Quiz hoặc Boss Battle.', completionReport: 'Hoàn tất kiểm định kiến thức.', status: 'active' },
  { id: 'op_daily_3', codename: 'OP-D03 // PROTOCOL', title: 'Hoàn thành 1 bài học Module', briefing: 'Nạp trọn vẹn một tài liệu chuẩn tại Training Center.', objective: 'Đánh dấu hoàn thành 1 Lesson.', category: 'Daily', difficulty: 'EASY', objectiveType: 'lessons_completed', target: 1, progress: 0, rewardExp: 50, rewardCredits: 65, rewardRp: 10, timeLimitLabel: '24H', intelNote: 'Chọn bất kỳ Module nào để học.', completionReport: 'Dữ liệu bài học đã đồng bộ.', status: 'active' },
  { id: 'op_daily_4', codename: 'OP-D04 // DRILL', title: 'Giải quyết 1 Assignment', briefing: 'Thực hành bài tập ứng dụng cho sĩ quan tập sự.', objective: 'Hoàn thành 1 Assignment.', category: 'Daily', difficulty: 'EASY', objectiveType: 'assignments_completed', target: 1, progress: 0, rewardExp: 40, rewardCredits: 55, rewardRp: 8, timeLimitLabel: '24H', intelNote: 'Nằm trong tab Assignments của Training.', completionReport: 'Bài tập thực hành đạt chuẩn.', status: 'active' },
  { id: 'op_daily_5', codename: 'OP-D05 // RECALL', title: 'Ôn tập 3 thẻ Flashcards', briefing: 'Củng cố trí nhớ dài hạn thông qua bộ nhớ đệm.', objective: 'Lật và đánh giá 3 Flashcards.', category: 'Daily', difficulty: 'EASY', objectiveType: 'flashcards_reviewed', target: 3, progress: 0, rewardExp: 35, rewardCredits: 45, rewardRp: 8, timeLimitLabel: '24H', intelNote: 'Mở tab Flashcards tại Training Center.', completionReport: 'Chỉ số ghi nhớ tăng trưởng.', status: 'active' },
  { id: 'op_daily_6', codename: 'OP-D06 // SIM-RUN', title: 'Chạy 1 Tactical Simulation', briefing: 'Kiểm tra khả năng xử lý tình huống mô phỏng.', objective: 'Hoàn thành 1 lượt Simulation bất kỳ.', category: 'Daily', difficulty: 'NORMAL', objectiveType: 'simulations_completed', target: 1, progress: 0, rewardExp: 65, rewardCredits: 85, rewardRp: 14, timeLimitLabel: '24H', intelNote: 'Truy cập mục SIMULATION từ Sidebar.', completionReport: 'Kịch bản mô phỏng được xử lý thành công.', status: 'active' },
  { id: 'op_daily_7', codename: 'OP-D07 // CALIBRATE', title: 'Huấn luyện chuyên sâu 30 phút', briefing: 'Đẩy giới hạn tập trung lên ngưỡng sĩ quan tác chiến.', objective: 'Tích lũy 30 phút học tập.', category: 'Daily', difficulty: 'NORMAL', objectiveType: 'training_minutes', target: 30, progress: 0, rewardExp: 75, rewardCredits: 95, rewardRp: 15, timeLimitLabel: '24H', intelNote: 'Cộng dồn từ mọi bài học và timer.', completionReport: 'Sức bền nhận thức đạt mức cao.', status: 'active' },
  { id: 'op_daily_8', codename: 'OP-D08 // COMBAT-QA', title: 'Chạm trán 1 Boss Tri Thức', briefing: 'Đẩy lùi thực thể lỗi tại Simulation Arena.', objective: 'Đánh bại 1 Boss trong Arcade Battle.', category: 'Daily', difficulty: 'NORMAL', objectiveType: 'bosses_defeated', target: 1, progress: 0, rewardExp: 80, rewardCredits: 110, rewardRp: 16, timeLimitLabel: '24H', intelNote: 'DATA TITAN là mục tiêu phù hợp cho Recruit.', completionReport: 'Thực thể lỗi đã bị thanh tẩy.', status: 'active' },
  { id: 'op_daily_9', codename: 'OP-D09 // QUIZ-10', title: 'Chuỗi 10 câu hỏi kiểm tra', briefing: 'Duy trì độ ổn định qua chuỗi câu hỏi liên hoàn.', objective: 'Trả lời 10 câu hỏi.', category: 'Daily', difficulty: 'NORMAL', objectiveType: 'quiz_questions', target: 10, progress: 0, rewardExp: 70, rewardCredits: 90, rewardRp: 14, timeLimitLabel: '24H', intelNote: 'Áp dụng cho cả Quiz và Battle.', completionReport: 'Chuỗi câu hỏi hoàn tất.', status: 'active' },
  { id: 'op_daily_10', codename: 'OP-D10 // R&D', title: 'Mở khóa 1 nút Công nghệ', briefing: 'Đầu tư Research Points để nâng cấp hạ tầng cá nhân.', objective: 'Nghiên cứu 1 Technology Node.', category: 'Daily', difficulty: 'NORMAL', objectiveType: 'tech_unlocked', target: 1, progress: 0, rewardExp: 60, rewardCredits: 80, rewardRp: 12, timeLimitLabel: '24H', intelNote: 'Kiểm tra nhánh Computing hoặc Analytics.', completionReport: 'Công nghệ mới đã được tích hợp.', status: 'active' },

  // 5 Weekly Objectives
  { id: 'op_week_1', codename: 'WK-01 // MARATHON', title: 'Huấn luyện 120 phút trong tuần', briefing: 'Mục tiêu tích lũy thời gian rèn luyện cấp Phân khu.', objective: 'Đạt 120 phút học tập.', category: 'Weekly', difficulty: 'HARD', objectiveType: 'training_minutes', target: 120, progress: 0, rewardExp: 220, rewardCredits: 300, rewardRp: 45, timeLimitLabel: '7 DAYS', intelNote: 'Duy trì tối thiểu 20 phút mỗi ngày.', completionReport: 'Chỉ tiêu tuần đạt xuất sắc.', status: 'active' },
  { id: 'op_week_2', codename: 'WK-02 // ARSENAL', title: 'Chinh phục 30 câu hỏi tuần', briefing: 'Kiểm tra kiến thức tổng hợp nhiều chuyên ngành.', objective: 'Hoàn thành 30 câu hỏi.', category: 'Weekly', difficulty: 'NORMAL', objectiveType: 'quiz_questions', target: 30, progress: 0, rewardExp: 180, rewardCredits: 220, rewardRp: 35, timeLimitLabel: '7 DAYS', intelNote: 'Khuyến nghị kết hợp nhiều Module.', completionReport: 'Dữ liệu kiểm tra tuần đạt chuẩn.', status: 'active' },
  { id: 'op_week_3', codename: 'WK-03 // TACTICIAN', title: 'Hoàn thành 3 Tactical Simulations', briefing: 'Xử lý thành công chuỗi mô phỏng chiến thuật.', objective: 'Vượt qua 3 Simulations.', category: 'Weekly', difficulty: 'HARD', objectiveType: 'simulations_completed', target: 3, progress: 0, rewardExp: 240, rewardCredits: 320, rewardRp: 50, timeLimitLabel: '7 DAYS', intelNote: 'Thử sức từ Logic đến Crisis Response.', completionReport: 'Năng lực chiến thuật được chứng thực.', status: 'active' },
  { id: 'op_week_4', codename: 'WK-04 // OVERRIDE', title: 'Hạ gục 3 Boss Hệ thống', briefing: 'Quét sạch các dị thường trong Simulation Arena.', objective: 'Đánh bại 3 Boss.', category: 'Weekly', difficulty: 'HARD', objectiveType: 'bosses_defeated', target: 3, progress: 0, rewardExp: 260, rewardCredits: 350, rewardRp: 55, timeLimitLabel: '7 DAYS', intelNote: 'Trang bị thêm item tại Armory để tăng sát thương.', completionReport: 'An ninh mô phỏng được khôi phục.', status: 'active' },
  { id: 'op_week_5', codename: 'WK-05 // ARCHIVE', title: 'Hoàn thành 5 bài học chuyên đề', briefing: 'Mở rộng nền tảng lý thuyết của sĩ quan.', objective: 'Hoàn thành 5 Lessons.', category: 'Weekly', difficulty: 'NORMAL', objectiveType: 'lessons_completed', target: 5, progress: 0, rewardExp: 190, rewardCredits: 240, rewardRp: 40, timeLimitLabel: '7 DAYS', intelNote: 'Có thể tự tạo thêm bài học riêng.', completionReport: 'Hồ sơ học thuật tuần đã hoàn chỉnh.', status: 'active' },

  // Academic / Intelligence / Special / Emergency / Long-term Operations
  { id: 'op_acad_1', codename: 'ACD-01 // FOUNDATION', title: 'Xây dựng Nền tảng Học thuật', briefing: 'Hoàn thành 3 bài tập thực hành tại Training Center.', objective: 'Hoàn thành 3 Assignments.', category: 'Academic', difficulty: 'NORMAL', objectiveType: 'assignments_completed', target: 3, progress: 0, rewardExp: 110, rewardCredits: 150, rewardRp: 25, intelNote: 'Engineer Nova đang theo dõi tiến độ của bạn.', completionReport: 'Nền tảng học thuật vững chắc.', status: 'active' },
  { id: 'op_intel_1', codename: 'INT-01 // DECODE', title: 'Giải mã Mạng lưới Dữ liệu', briefing: 'Analyst Vektor yêu cầu hoàn thành 15 câu hỏi phân tích.', objective: 'Hoàn thành 15 câu hỏi.', category: 'Intelligence', difficulty: 'HARD', objectiveType: 'quiz_questions', target: 15, progress: 0, rewardExp: 140, rewardCredits: 180, rewardRp: 30, intelNote: 'Ưu tiên Computer Science và Mathematics.', completionReport: 'Dữ liệu tình báo đã được giải mã.', status: 'active' },
  { id: 'op_spec_1', codename: 'SPC-01 // AEGIS', title: 'Chiến dịch Đặc biệt: Khai phá Công nghệ', briefing: 'Mở khóa 3 công nghệ mới trong Technology Tree.', objective: 'Mở khóa 3 Tech Nodes.', category: 'Special', difficulty: 'EXTREME', objectiveType: 'tech_unlocked', target: 3, progress: 0, rewardExp: 280, rewardCredits: 400, rewardRp: 60, rewardItemId: 'item_drone_cyan', intelNote: 'Phần thưởng gồm Drone Cosmetic hiếm.', completionReport: 'Trang bị đặc nhiệm đã được cấp phát.', status: 'active' },
  { id: 'op_emg_1', codename: 'EMG-99 // BLACKOUT', title: 'Khẩn cấp: Ngăn chặn DATA TITAN', briefing: 'Cảnh báo đỏ: Data Titan đang làm quá tải máy chủ mô phỏng.', objective: 'Đánh bại Boss DATA TITAN 1 lần.', category: 'Emergency', difficulty: 'HARD', objectiveType: 'bosses_defeated', target: 1, progress: 0, rewardExp: 150, rewardCredits: 220, rewardRp: 35, timeLimitLabel: 'URGENT', intelNote: 'Vào SIMULATION → Arcade Boss Battle.', completionReport: 'Sự cố quá tải đã được ngăn chặn kịp thời.', status: 'active' },
  { id: 'op_long_1', codename: 'LTO-01 // ASCEND', title: 'Mục tiêu Dài hạn: Sĩ quan Cấp 10', briefing: 'Chứng minh cam kết rèn luyện lâu dài tại Học viện NEXUS.', objective: 'Đạt Level 10.', category: 'Long-term', difficulty: 'CLASSIFIED', objectiveType: 'level_reached', target: 10, progress: 1, rewardExp: 600, rewardCredits: 1000, rewardRp: 120, intelNote: 'Tích lũy EXP từ mọi hoạt động.', completionReport: 'Đạt ngưỡng Sĩ quan chủ chốt NEXUS.', status: 'active' },
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'cmp_1',
    code: 'CAMPAIGN 01',
    title: 'OPERATION ZERO',
    focusArea: 'Tuyển quân & Định chuẩn Năng lực',
    description: 'Chiến dịch nhập môn dành cho Recruit mới gia nhập NEXUS Training Division năm 2189.',
    requiredLevel: 1,
    requiredRankOrder: 1,
    unlocked: true,
    missions: [
      { id: 'cm_1_1', title: 'Hoàn tất bài học định hướng đầu tiên', objective: 'Hoàn thành 1 Lesson', objectiveType: 'lessons_completed', target: 1, progress: 0, rewardExp: 60, rewardCredits: 100, rewardRp: 15, completed: false, claimed: false },
      { id: 'cm_1_2', title: 'Kiểm tra năng lực phản xạ', objective: 'Trả lời 5 câu hỏi Quiz', objectiveType: 'quiz_questions', target: 5, progress: 0, rewardExp: 80, rewardCredits: 120, rewardRp: 20, completed: false, claimed: false },
      { id: 'cm_1_3', title: 'Vượt qua mô phỏng đầu tiên', objective: 'Hoàn thành 1 Simulation', objectiveType: 'simulations_completed', target: 1, progress: 0, rewardExp: 100, rewardCredits: 150, rewardRp: 25, completed: false, claimed: false },
    ],
  },
  {
    id: 'cmp_2',
    code: 'CAMPAIGN 02',
    title: 'DIGITAL FRONTIER',
    focusArea: 'Tin học, Logic, Dữ liệu & AI',
    description: 'Bảo vệ biên giới dữ liệu toàn cầu bằng tư duy thuật toán và phân tích logic.',
    requiredLevel: 2,
    requiredRankOrder: 2,
    unlocked: false,
    missions: [
      { id: 'cm_2_1', title: 'Nâng cấp hạ tầng Công nghệ', objective: 'Mở khóa 2 Tech Nodes', objectiveType: 'tech_unlocked', target: 2, progress: 0, rewardExp: 130, rewardCredits: 180, rewardRp: 30, completed: false, claimed: false },
      { id: 'cm_2_2', title: 'Thanh tẩy Data Titan', objective: 'Đánh bại 2 Boss trong Arena', objectiveType: 'bosses_defeated', target: 2, progress: 0, rewardExp: 170, rewardCredits: 240, rewardRp: 40, completed: false, claimed: false },
    ],
  },
  {
    id: 'cmp_3',
    code: 'CAMPAIGN 03',
    title: 'BLACK SIGNAL',
    focusArea: 'Phân tích, Phản biện & Giải mã',
    description: 'Truy vết tín hiệu nhiễu bí ẩn đang làm sai lệch mạng lưới vệ tinh quan sát.',
    requiredLevel: 4,
    requiredRankOrder: 3,
    unlocked: false,
    missions: [
      { id: 'cm_3_1', title: 'Phân tích chuỗi dữ liệu lớn', objective: 'Trả lời 20 câu hỏi', objectiveType: 'quiz_questions', target: 20, progress: 0, rewardExp: 200, rewardCredits: 260, rewardRp: 45, completed: false, claimed: false },
      { id: 'cm_3_2', title: 'Giải quyết khủng hoảng tín hiệu', objective: 'Hoàn thành 3 Simulations', objectiveType: 'simulations_completed', target: 3, progress: 0, rewardExp: 240, rewardCredits: 320, rewardRp: 55, completed: false, claimed: false },
    ],
  },
  {
    id: 'cmp_4',
    code: 'CAMPAIGN 04',
    title: 'HUMAN FACTOR',
    focusArea: 'Ngôn ngữ, Tâm lý & Điều phối',
    description: 'Ổn định yếu tố con người và truyền thông chiến lược giữa các khu tự trị.',
    requiredLevel: 6,
    requiredRankOrder: 4,
    unlocked: false,
    missions: [
      { id: 'cm_4_1', title: 'Ôn luyện trí nhớ chiến lược', objective: 'Ôn 10 Flashcards', objectiveType: 'flashcards_reviewed', target: 10, progress: 0, rewardExp: 210, rewardCredits: 280, rewardRp: 50, completed: false, claimed: false },
      { id: 'cm_4_2', title: 'Hoàn thành hồ sơ chuyên đề', objective: 'Hoàn thành 4 Lessons', objectiveType: 'lessons_completed', target: 4, progress: 0, rewardExp: 260, rewardCredits: 340, rewardRp: 60, completed: false, claimed: false },
    ],
  },
  {
    id: 'cmp_5',
    code: 'CAMPAIGN 05',
    title: 'OPERATION KNOWLEDGE',
    focusArea: 'Thử thách Liên môn',
    description: 'Kết hợp STEM, Kinh tế, Luật và Triết học để giải quyết mô hình khủng hoảng đa chiều.',
    requiredLevel: 8,
    requiredRankOrder: 5,
    unlocked: false,
    missions: [
      { id: 'cm_5_1', title: 'Chiến dịch đào tạo chuyên sâu', objective: 'Tích lũy 120 phút học', objectiveType: 'training_minutes', target: 120, progress: 0, rewardExp: 320, rewardCredits: 450, rewardRp: 75, completed: false, claimed: false },
      { id: 'cm_5_2', title: 'Vô hiệu hóa System Overlord', objective: 'Đánh bại 4 Boss', objectiveType: 'bosses_defeated', target: 4, progress: 0, rewardExp: 380, rewardCredits: 520, rewardRp: 90, completed: false, claimed: false },
    ],
  },
  {
    id: 'cmp_6',
    code: 'CAMPAIGN 06',
    title: 'NEXUS ASCENSION',
    focusArea: 'Tổng hợp Cấp cao',
    description: 'Chiến dịch tối hậu đưa sĩ quan bước vào hàng ngũ chỉ huy cấp cao của NEXUS.',
    requiredLevel: 12,
    requiredRankOrder: 6,
    unlocked: false,
    missions: [
      { id: 'cm_6_1', title: 'Hoàn thành mạng lưới Công nghệ', objective: 'Mở khóa 6 Tech Nodes', objectiveType: 'tech_unlocked', target: 6, progress: 0, rewardExp: 500, rewardCredits: 750, rewardRp: 120, completed: false, claimed: false },
      { id: 'cm_6_2', title: 'Chinh phục bài sát hạch cuối', objective: 'Đạt Level 15', objectiveType: 'level_reached', target: 15, progress: 1, rewardExp: 700, rewardCredits: 1000, rewardRp: 180, completed: false, claimed: false },
    ],
  },
];

export const INITIAL_SIMULATIONS: TacticalSimulation[] = [
  {
    id: 'sim_logic',
    type: 'logic',
    title: 'LOGIC SIMULATION // MẠCH SUY LUẬN',
    scenario: 'Giải mã chuỗi tín hiệu định tuyến của mạng lưới vệ tinh NEXUS.',
    difficulty: 'EASY',
    timeSeconds: 120,
    rewardExp: 65,
    rewardCredits: 90,
    rewardRp: 18,
    rounds: [
      {
        id: 'sim_logic_r1',
        prompt: 'Chuỗi gói tin có quy luật: 2, 6, 12, 20, 30, ___. Giá trị tiếp theo để đồng bộ cổng là gì?',
        options: [
          { text: '42', scoreDelta: 50, feedback: 'Chính xác! Hiệu số tăng dần +4, +6, +8, +10, +12 -> 30 + 12 = 42.', isOptimal: true },
          { text: '40', scoreDelta: 10, feedback: 'Sai lệch hiệu số bậc hai.', isOptimal: false },
          { text: '36', scoreDelta: 10, feedback: 'Không khớp quy luật n(n+1).', isOptimal: false },
        ],
      },
      {
        id: 'sim_logic_r2',
        prompt: 'Nếu mọi nút thuộc Phân khu Alpha đều mã hóa chuẩn AES, và Nút X-9 không mã hóa AES, kết luận logic nào đúng?',
        options: [
          { text: 'Nút X-9 không thuộc Phân khu Alpha', scoreDelta: 50, feedback: 'Chính xác (Phép phản đảo Modus Tollens).', isOptimal: true },
          { text: 'Nút X-9 bị hỏng phần cứng', scoreDelta: 10, feedback: 'Suy diễn vượt quá giả thiết.', isOptimal: false },
          { text: 'Phân khu Alpha ngừng dùng AES', scoreDelta: 5, feedback: 'Mâu thuẫn tiền đề.', isOptimal: false },
        ],
      },
      {
        id: 'sim_logic_r3',
        prompt: 'Cổng logic hệ thống yêu cầu điều kiện: (A AND B) OR (NOT C). Nếu A = Đúng, B = Sai, C = Sai, đầu ra của cổng là gì?',
        options: [
          { text: 'Đúng (TRUE)', scoreDelta: 50, feedback: 'Chính xác! (TRUE AND FALSE) = FALSE, (NOT FALSE) = TRUE -> FALSE OR TRUE = TRUE.', isOptimal: true },
          { text: 'Sai (FALSE)', scoreDelta: 10, feedback: 'Hãy kiểm tra lại nhánh OR (NOT C) khi C = FALSE.', isOptimal: false },
          { text: 'Không xác định', scoreDelta: 0, feedback: 'Mệnh đề nhị phân luôn có giá trị chân lý xác định.', isOptimal: false },
        ],
      },
    ],
  },
  {
    id: 'sim_data',
    type: 'data_analysis',
    title: 'DATA ANALYSIS // KIỂM ĐỊNH TELEMETRY',
    scenario: 'Phát hiện bất thường trong bảng dữ liệu năng lượng trạm quỹ đạo.',
    difficulty: 'NORMAL',
    timeSeconds: 150,
    rewardExp: 80,
    rewardCredits: 110,
    rewardRp: 22,
    rounds: [
      {
        id: 'sim_data_r1',
        prompt: 'Quan sát bảng dữ liệu trạm bên dưới. Module nào đang có tỷ lệ lỗi vượt ngưỡng cho phép (> 2.0%)?',
        dataTable: [
          { label: 'Core-Alpha', value: '0.42% error · 99.4% uptime', status: 'NOMINAL' },
          { label: 'Relay-Delta', value: '4.85% error · 91.2% uptime', status: 'DRIFTING' },
          { label: 'Archive-03', value: '0.18% error · 99.9% uptime', status: 'NOMINAL' },
        ],
        options: [
          { text: 'Cô lập và hiệu chỉnh Relay-Delta', scoreDelta: 50, feedback: 'Chính xác! Relay-Delta có tỷ lệ lỗi 4.85% cần xử lý ngay.', isOptimal: true },
          { text: 'Tắt Core-Alpha để giảm tải', scoreDelta: 10, feedback: 'Core-Alpha đang hoạt động ổn định.', isOptimal: false },
          { text: 'Giữ nguyên toàn bộ hệ thống', scoreDelta: 5, feedback: 'Sẽ gây suy giảm độ tin cậy dữ liệu.', isOptimal: false },
        ],
      },
      {
        id: 'sim_data_r2',
        prompt: 'Sau khi hiệu chỉnh, thông lượng tăng từ 400 TB/s lên 520 TB/s. Mức tăng trưởng phần trăm là bao nhiêu?',
        options: [
          { text: '30%', scoreDelta: 50, feedback: 'Chuẩn xác: (520 - 400) / 400 = 120 / 400 = 30%.', isOptimal: true },
          { text: '23%', scoreDelta: 15, feedback: 'Bạn đã chia nhầm cho mẫu số mới.', isOptimal: false },
          { text: '120%', scoreDelta: 5, feedback: '120 là giá trị tuyệt đối, không phải tỷ lệ %.', isOptimal: false },
        ],
      },
      {
        id: 'sim_data_r3',
        prompt: 'Chuỗi độ trễ đo được trong 5 chu kỳ (ms): [12, 14, 13, 15, 96]. Chỉ số nào phản ánh đúng độ trễ điển hình mà không bị nhiễu bởi outlier 96 ms?',
        options: [
          { text: 'Trung vị (Median) = 14 ms', scoreDelta: 50, feedback: 'Chính xác! Trung vị kháng nhiễu ngoại lai cực tốt so với trung bình cộng (30 ms).', isOptimal: true },
          { text: 'Trung bình cộng (Mean) = 30 ms', scoreDelta: 15, feedback: 'Mean bị kéo lệch mạnh bởi điểm dị thường 96 ms.', isOptimal: false },
          { text: 'Khoảng biến thiên (Range) = 84 ms', scoreDelta: 5, feedback: 'Range chỉ đo độ phân tán cực trị, không đo xu hướng trung tâm.', isOptimal: false },
        ],
      },
    ],
  },
  {
    id: 'sim_cyber',
    type: 'cyber_defense',
    title: 'CYBER DEFENSE // BẢO VỆ DỮ LIỆU',
    scenario: 'Phòng thủ hệ thống lưu trữ học thuật bằng kiến thức an toàn số và quản trị rủi ro.',
    difficulty: 'NORMAL',
    timeSeconds: 150,
    rewardExp: 85,
    rewardCredits: 120,
    rewardRp: 24,
    rounds: [
      {
        id: 'sim_cyber_r1',
        prompt: 'Phát hiện 10.000 yêu cầu đăng nhập thất bại liên tiếp từ cùng một dải địa chỉ vào cổng thư viện. Biện pháp phòng vệ đúng chuẩn là gì?',
        options: [
          { text: 'Áp dụng Rate Limiting & khóa tạm thời theo ngưỡng rủi ro', scoreDelta: 50, feedback: 'Chính xác! Giới hạn tần suất ngăn chặn hiệu quả brute-force.', isOptimal: true },
          { text: 'Xóa toàn bộ tài khoản người dùng', scoreDelta: 5, feedback: 'Gây gián đoạn dịch vụ nghiêm trọng.', isOptimal: false },
          { text: 'Tắt hoàn toàn xác thực mật khẩu', scoreDelta: 0, feedback: 'Mất an toàn nghiêm trọng.', isOptimal: false },
        ],
      },
      {
        id: 'sim_cyber_r2',
        prompt: 'Để đảm bảo dữ liệu sao lưu không bị mất khi hệ thống chính gặp sự cố, mô hình sao lưu chuẩn là gì?',
        options: [
          { text: 'Quy tắc 3-2-1 (3 bản sao, 2 loại lưu trữ, 1 bản ngoài site)', scoreDelta: 50, feedback: 'Chính xác! Quy tắc 3-2-1 là chuẩn mực phục hồi thảm họa.', isOptimal: true },
          { text: 'Chỉ lưu 1 bản ngay trên ổ đĩa chính', scoreDelta: 5, feedback: 'Rủi ro mất trắng khi hỏng phần cứng.', isOptimal: false },
          { text: 'Không cần sao lưu định kỳ', scoreDelta: 0, feedback: 'Vi phạm quy trình an toàn dữ liệu.', isOptimal: false },
        ],
      },
      {
        id: 'sim_cyber_r3',
        prompt: 'Một sĩ quan nhận email giả mạo bộ phận kỹ thuật yêu cầu nhập mã OTP vào đường link lạ. Đây là dạng tấn công gì?',
        options: [
          { text: 'Phishing / Social Engineering', scoreDelta: 50, feedback: 'Chính xác! Tấn công giả mạo đánh lừa người dùng tiết lộ thông tin xác thực.', isOptimal: true },
          { text: 'DDoS ngập băng thông', scoreDelta: 10, feedback: 'DDoS làm quá tải dịch vụ chứ không lừa lấy OTP qua email giả.', isOptimal: false },
          { text: 'SQL Injection', scoreDelta: 10, feedback: 'SQL Injection nhắm vào truy vấn cơ sở dữ liệu.', isOptimal: false },
        ],
      },
    ],
  },
  {
    id: 'sim_command',
    type: 'command_decision',
    title: 'COMMAND DECISION // ĐIỀU PHỐI CHIẾN LƯỢC',
    scenario: 'Đưa ra quyết định tối ưu dựa trên tư duy phản biện và đạo đức công nghệ.',
    difficulty: 'HARD',
    timeSeconds: 150,
    rewardExp: 95,
    rewardCredits: 140,
    rewardRp: 28,
    rounds: [
      {
        id: 'sim_command_r1',
        prompt: 'Hai phân khu cùng cần nguồn điện dự phòng: Trạm Y tế Sinh học (đang bảo quản mẫu nghiên cứu) và Trung tâm Giải trí. Bạn ưu tiên phân bổ thế nào?',
        options: [
          { text: 'Ưu tiên 100% nguồn ổn định cho Trạm Y tế Sinh học, chuyển Trung tâm Giải trí sang chế độ tiết kiệm', scoreDelta: 50, feedback: 'Chính xác! Ưu tiên bảo vệ dữ liệu sinh học và an toàn con người.', isOptimal: true },
          { text: 'Chia đều 50/50 khiến cả hai không đủ điện áp', scoreDelta: 15, feedback: 'Gây sập nguồn cả hai khu vực.', isOptimal: false },
          { text: 'Ưu tiên Trung tâm Giải trí trước', scoreDelta: 5, feedback: 'Sai thứ tự ưu tiên chiến lược.', isOptimal: false },
        ],
      },
      {
        id: 'sim_command_r2',
        prompt: 'Hệ thống AI phân loại học viên đạt độ chính xác 97% trên nhóm A nhưng chỉ 62% trên nhóm B do thiếu dữ liệu huấn luyện. Chỉ huy cần ra quyết định gì trước khi triển khai?',
        options: [
          { text: 'Tạm hoãn tự động hóa, bổ sung dữ liệu đại diện và giữ quy trình xét duyệt có con người giám sát', scoreDelta: 50, feedback: 'Chính xác! Đảm bảo công bằng thuật toán và trách nhiệm giải trình.', isOptimal: true },
          { text: 'Triển khai ngay vì trung bình vẫn cao', scoreDelta: 10, feedback: 'Gây thiên lệch hệ thống nghiêm trọng cho nhóm B.', isOptimal: false },
          { text: 'Ẩn báo cáo độ chính xác của nhóm B', scoreDelta: 0, feedback: 'Vi phạm đạo đức công nghệ và tính minh bạch.', isOptimal: false },
        ],
      },
      {
        id: 'sim_command_r3',
        prompt: 'Chỉ còn 1 đội kỹ thuật cơ động nhưng có 2 cảnh báo: (1) Lỗi giao diện bảng tin, (2) Lỗi rò rỉ khóa truy cập kho dữ liệu. Bạn điều phối thế nào?',
        options: [
          { text: 'Xử lý ngay sự cố rò rỉ khóa truy cập (mức độ nghiêm trọng P0), ghi nhận lỗi giao diện vào hàng đợi sau', scoreDelta: 50, feedback: 'Chuẩn xác! Phân loại ưu tiên theo tác động an ninh và rủi ro hệ thống.', isOptimal: true },
          { text: 'Sửa giao diện trước vì dễ thấy hơn', scoreDelta: 5, feedback: 'Bỏ mặc lỗ hổng an ninh nghiêm trọng.', isOptimal: false },
          { text: 'Tạm dừng toàn bộ học viện 1 tuần', scoreDelta: 15, feedback: 'Phản ứng thiếu cân xứng với mức độ sự cố.', isOptimal: false },
        ],
      },
    ],
  },
  {
    id: 'sim_resource',
    type: 'resource_management',
    title: 'RESOURCE MANAGEMENT // QUẢN TRỊ NGUỒN LỰC',
    scenario: 'Tối ưu hóa ngân sách Credits và năng lượng cho một phân khu nghiên cứu giả tưởng.',
    difficulty: 'NORMAL',
    timeSeconds: 150,
    rewardExp: 85,
    rewardCredits: 130,
    rewardRp: 22,
    rounds: [
      {
        id: 'sim_resource_r1',
        prompt: 'Bạn có 100 đơn vị ngân sách. Phương án A tạo +40 Research Points (tốn 80 ngân sách). Phương án B tạo +30 RP (tốn 40 ngân sách). Nên chọn phương án nào để tối ưu hiệu suất/chi phí?',
        options: [
          { text: 'Chọn Phương án B (0.75 RP/ngân sách) và giữ 60 ngân sách dự phòng', scoreDelta: 50, feedback: 'Chính xác! Tỷ suất hiệu suất của B là 0.75 so với 0.50 của A.', isOptimal: true },
          { text: 'Chọn Phương án A ngay lập tức', scoreDelta: 20, feedback: 'Hiệu suất biên thấp hơn và cạn ngân sách dự phòng.', isOptimal: false },
          { text: 'Không đầu tư gì cả', scoreDelta: 5, feedback: 'Lãng phí cơ hội tăng trưởng.', isOptimal: false },
        ],
      },
      {
        id: 'sim_resource_r2',
        prompt: 'Một máy chủ tính toán tiêu tốn 500 kWh/ngày ở tải 100%, nhưng nếu ghép lịch chạy theo lô (batch) chỉ tốn 320 kWh/ngày với cùng sản lượng. Lượng năng lượng tiết kiệm được trong 10 ngày là bao nhiêu?',
        options: [
          { text: '1.800 kWh', scoreDelta: 50, feedback: 'Chính xác! (500 - 320) × 10 = 180 × 10 = 1.800 kWh.', isOptimal: true },
          { text: '1.500 kWh', scoreDelta: 10, feedback: 'Kiểm tra lại phép trừ 500 - 320.', isOptimal: false },
          { text: '3.200 kWh', scoreDelta: 5, feedback: '3.200 kWh là tổng tiêu thụ mới, không phải phần tiết kiệm.', isOptimal: false },
        ],
      },
      {
        id: 'sim_resource_r3',
        prompt: 'Trong 3 dự án độc lập có vốn đầu tư bằng nhau: Dự án X (lợi ích kỳ vọng 120, rủi ro 10%), Dự án Y (lợi ích 130, rủi ro 50%), Dự án Z (lợi ích 90, rủi ro 5%). Giá trị kỳ vọng ròng cao nhất thuộc về dự án nào?',
        options: [
          { text: 'Dự án X (kỳ vọng điều chỉnh rủi ro = 108)', scoreDelta: 50, feedback: 'Chính xác! 120×0.9 = 108, cao hơn Y (65) và Z (85.5).', isOptimal: true },
          { text: 'Dự án Y (kỳ vọng = 130)', scoreDelta: 15, feedback: 'Bạn chưa chiết khấu rủi ro thất bại 50%.', isOptimal: false },
          { text: 'Dự án Z (kỳ vọng = 90)', scoreDelta: 20, feedback: 'An toàn cao nhưng giá trị kỳ vọng ròng vẫn thấp hơn X.', isOptimal: false },
        ],
      },
    ],
  },
  {
    id: 'sim_crisis',
    type: 'crisis_response',
    title: 'CRISIS RESPONSE // ỨNG PHÓ KHẨN CẤP',
    scenario: 'Xử lý sự cố bão từ mặt trời làm gián đoạn liên lạc vệ tinh trong thời gian ngắn.',
    difficulty: 'EXTREME',
    timeSeconds: 120,
    rewardExp: 110,
    rewardCredits: 160,
    rewardRp: 32,
    rounds: [
      {
        id: 'sim_crisis_r1',
        prompt: 'Bão từ cấp cao sắp quét qua vệ tinh quỹ đạo thấp trong 3 phút. Bước đầu tiên đúng quy trình là gì?',
        options: [
          { text: 'Chuyển vệ tinh sang Safe Mode, đóng lá chắn bức xạ và chuyển lưu lượng sang cáp quang mặt đất', scoreDelta: 50, feedback: 'Tuyệt vời! Bảo vệ phần cứng và duy trì liên lạc qua tuyến dự phòng.', isOptimal: true },
          { text: 'Tăng công suất phát sóng lên tối đa', scoreDelta: 5, feedback: 'Làm tăng nguy cơ cháy mạch thu phát.', isOptimal: false },
          { text: 'Chờ bão đi qua mới kiểm tra', scoreDelta: 10, feedback: 'Phản ứng chậm trễ gây mất dữ liệu.', isOptimal: false },
        ],
      },
      {
        id: 'sim_crisis_r2',
        prompt: 'Trong lúc mất đồng bộ tín hiệu chính, 3 gói dữ liệu định vị báo lệch thời gian 4 giây. Biện pháp kiểm chứng nào an toàn nhất?',
        options: [
          { text: 'Đối chiếu chéo với đồng hồ nguyên tử cục bộ và cảm biến quán tính IMU trước khi hiệu chỉnh quỹ đạo', scoreDelta: 50, feedback: 'Chính xác! Không bao giờ điều chỉnh động cơ chỉ dựa vào một cảm biến đang nhiễu.', isOptimal: true },
          { text: 'Kích hoạt động cơ đẩy ngay theo dữ liệu lệch', scoreDelta: 0, feedback: 'Có thể đẩy vệ tinh lệch khỏi quỹ đạo an toàn.', isOptimal: false },
          { text: 'Xóa toàn bộ nhật ký điều hướng', scoreDelta: 5, feedback: 'Mất dấu vết để phân tích nguyên nhân.', isOptimal: false },
        ],
      },
      {
        id: 'sim_crisis_r3',
        prompt: 'Sau khi bão từ đi qua, quy trình khôi phục chuẩn (Post-Incident Recovery) yêu cầu bước nào trước khi mở lại 100% tải?',
        options: [
          { text: 'Chạy tự kiểm tra phần cứng (POST), xác minh tính toàn vẹn checksum dữ liệu rồi tăng tải từng bậc', scoreDelta: 50, feedback: 'Hoàn hảo! Khôi phục theo từng giai đoạn giúp tránh sụp đổ thứ cấp.', isOptimal: true },
          { text: 'Bật toàn bộ tải cùng lúc để bù thời gian', scoreDelta: 10, feedback: 'Dễ gây sốc dòng và lỗi dây chuyền.', isOptimal: false },
          { text: 'Bỏ qua bước kiểm tra vì đã hết bão', scoreDelta: 5, feedback: 'Rủi ro tiềm ẩn hư hại bức xạ chưa được phát hiện.', isOptimal: false },
        ],
      },
    ],
  },
];

export const INITIAL_BOSSES: BossEntity[] = [
  { id: 'boss_data_titan', name: 'DATA TITAN', designation: 'Anomaly Construct Class-I', image: BOSS_TITAN_IMAGE, hp: 120, shield: 30, level: 1, difficulty: 'EASY', moduleId: 'mod_cs', description: 'Khối dữ liệu quá tải chặn đứng cổng mô phỏng Computer Science.', rewardExp: 90, rewardCredits: 120, rewardRp: 20, rewardItemId: 'item_chip_focus' },
  { id: 'boss_archive_guardian', name: 'ARCHIVE GUARDIAN', designation: 'Protocol Sentinel Class-II', image: BOSS_OVERLORD_IMAGE, hp: 160, shield: 45, level: 3, difficulty: 'NORMAL', moduleId: 'mod_math', description: 'Hệ thống kiểm định toán học bảo vệ phân khu lưu trữ cổ điển.', rewardExp: 130, rewardCredits: 170, rewardRp: 28, rewardItemId: 'item_suit_cobalt' },
  { id: 'boss_unknown_variable', name: 'THE UNKNOWN VARIABLE', designation: 'Quantum Paradox Entity', image: BOSS_NULL_IMAGE, hp: 200, shield: 50, level: 5, difficulty: 'HARD', moduleId: 'mod_physics', description: 'Biến số bất định gây sai số trong các phép đo vật lý và dữ liệu.', rewardExp: 175, rewardCredits: 230, rewardRp: 36 },
  { id: 'boss_system_overlord', name: 'SYSTEM OVERLORD', designation: 'Rogue Heuristic Core', image: BOSS_OVERLORD_IMAGE, hp: 250, shield: 65, level: 8, difficulty: 'HARD', moduleId: 'mod_economics', description: 'Lõi điều phối tự trị chiếm quyền quản trị tài nguyên toàn khu vực.', rewardExp: 230, rewardCredits: 310, rewardRp: 48, rewardItemId: 'item_ai_sentinel' },
  { id: 'boss_null_entity', name: 'NULL ENTITY', designation: 'Classified Void Signal', image: BOSS_NULL_IMAGE, hp: 310, shield: 80, level: 11, difficulty: 'EXTREME', moduleId: 'mod_philosophy', description: 'Tín hiệu rỗng xóa nhòa ranh giới logic và nhận thức phản biện.', rewardExp: 310, rewardCredits: 420, rewardRp: 65 },
  { id: 'boss_final_examiner', name: 'THE FINAL EXAMINER', designation: 'Apex Evaluation Protocol', image: BOSS_TITAN_IMAGE, hp: 400, shield: 100, level: 15, difficulty: 'CLASSIFIED', moduleId: 'mod_cs', description: 'Bài kiểm tra tổng hợp tối thượng của Học viện NEXUS.', rewardExp: 450, rewardCredits: 650, rewardRp: 100, rewardItemId: 'item_title_apex' },
];

export const INITIAL_REGIONS: MapRegion[] = [
  { id: 'reg_hq', name: 'NEXUS HQ', sectorCode: 'SEC-01', description: 'Trung tâm chỉ huy quỹ đạo năm 2189, điểm xuất phát của mọi sĩ quan.', requiredLevel: 1, requiredRankOrder: 1, unlocked: true, progress: 40, mapX: 48, mapY: 46, activeOperationId: 'op_daily_1' },
  { id: 'reg_training', name: 'Training Sector', sectorCode: 'SEC-02', description: 'Khu vực huấn luyện STEM, ngôn ngữ và kỹ năng nền tảng.', requiredLevel: 1, requiredRankOrder: 1, unlocked: true, progress: 20, mapX: 25, mapY: 36, activeOperationId: 'op_daily_3' },
  { id: 'reg_data', name: 'Data Zone', sectorCode: 'SEC-03', description: 'Cụm máy chủ phân tích dữ liệu nơi DATA TITAN đang hoạt động.', requiredLevel: 1, requiredRankOrder: 1, unlocked: true, progress: 10, mapX: 70, mapY: 34, activeOperationId: 'op_emg_1', bossId: 'boss_data_titan' },
  { id: 'reg_research', name: 'Research District', sectorCode: 'SEC-04', description: 'Phòng thí nghiệm vật lý lượng tử, sinh học và công nghệ mới.', requiredLevel: 3, requiredRankOrder: 2, unlocked: false, progress: 0, mapX: 30, mapY: 66, bossId: 'boss_unknown_variable' },
  { id: 'reg_sim_arena', name: 'Simulation Arena', sectorCode: 'SEC-05', description: 'Đấu trường mô phỏng chiến thuật đa tầng dành cho sĩ quan.', requiredLevel: 5, requiredRankOrder: 3, unlocked: false, progress: 0, mapX: 60, mapY: 68, bossId: 'boss_system_overlord' },
  { id: 'reg_archive', name: 'Archive Station', sectorCode: 'SEC-06', description: 'Trạm lưu trữ tri thức nhân loại từ thế kỷ XXI đến XXII.', requiredLevel: 7, requiredRankOrder: 4, unlocked: false, progress: 0, mapX: 16, mapY: 24, bossId: 'boss_archive_guardian' },
  { id: 'reg_frontier', name: 'Frontier Zone', sectorCode: 'SEC-07', description: 'Vành đai ngoại vi chịu ảnh hưởng của nhiễu loạn Black Signal.', requiredLevel: 10, requiredRankOrder: 5, unlocked: false, progress: 0, mapX: 83, mapY: 58, bossId: 'boss_null_entity' },
  { id: 'reg_classified', name: 'Classified Sector', sectorCode: 'SEC-99', description: 'Khu vực tuyệt mật chỉ mở cho Sĩ quan cấp cao đạt chuẩn Ascension.', requiredLevel: 14, requiredRankOrder: 7, unlocked: false, progress: 0, mapX: 84, mapY: 22, bossId: 'boss_final_examiner' },
];

export const INITIAL_TECH_NODES: TechNode[] = [
  { id: 'tech_comp_1', branch: 'COMPUTING', name: 'Quantum Indexing I', description: 'Tối ưu hóa tốc độ truy xuất kiến thức tại Training Center.', costRp: 15, unlocked: false, rewardLabel: '+8% EXP từ mọi bài học', expBonusPercent: 8 },
  { id: 'tech_ai_1', branch: 'ARTIFICIAL INTELLIGENCE', name: 'NEXUS Heuristic Core', description: 'Mở rộng khả năng phân tích gợi ý của AI Core NEXUS.', prerequisiteId: 'tech_comp_1', costRp: 30, unlocked: false, rewardLabel: '+10% Simulation Score & Danh hiệu AI Architect', expBonusPercent: 5, unlockTitle: 'AI Architect' },
  { id: 'tech_eng_1', branch: 'ENGINEERING', name: 'Modular Telemetry Grid', description: 'Cải thiện hiệu suất hệ thống giáp và khiên mô phỏng.', costRp: 20, unlocked: false, rewardLabel: '+20 Shield khởi đầu trong Battle' },
  { id: 'tech_ana_1', branch: 'ANALYTICS', name: 'Predictive Data Matrix', description: 'Tăng lượng Research Points thu được sau mỗi Quiz.', costRp: 18, unlocked: false, rewardLabel: '+25% Research Points từ Quiz' },
  { id: 'tech_comm_1', branch: 'COMMUNICATION', name: 'Orbital Link Protocol', description: 'Đồng bộ hóa thông tin liên phân khu không độ trễ.', costRp: 18, unlocked: false, rewardLabel: '+10% Credits từ Operations' },
  { id: 'tech_med_1', branch: 'MEDICAL SCIENCE', name: 'Cognitive Recovery Matrix', description: 'Giảm mệt mỏi nhận thức khi luyện tập liên tục.', costRp: 22, unlocked: false, rewardLabel: '+8% EXP khi học trên 15 phút', expBonusPercent: 8 },
  { id: 'tech_lead_1', branch: 'LEADERSHIP', name: 'Command Matrix Uplink', description: 'Nâng cao hiệu suất điều phối nhiệm vụ Campaign.', prerequisiteId: 'tech_comm_1', costRp: 35, unlocked: false, rewardLabel: '+15% EXP từ Campaign Missions', expBonusPercent: 6 },
  { id: 'tech_know_1', branch: 'KNOWLEDGE SYSTEM', name: 'Unified Omni-Archive', description: 'Hợp nhất toàn bộ dữ liệu liên môn thế hệ 2189.', prerequisiteId: 'tech_ana_1', costRp: 45, unlocked: false, rewardLabel: '+15% EXP toàn hệ thống & Danh hiệu Grand Analyst', expBonusPercent: 15, unlockTitle: 'Grand Analyst' },
];

export const ITEM_CATALOG: NexusItem[] = [
  { id: 'item_uniform_cadet', name: 'NEXUS Tactical Uniform Mk.I', category: 'Uniform', rarity: 'Common', description: 'Quân phục tiêu chuẩn của Phân khu Huấn luyện NEXUS.', effect: '+5% EXP học tập', priceCredits: 120, sellCredits: 50, requiredLevel: 1, icon: 'Shield', expBonusPercent: 5 },
  { id: 'item_helmet_visor', name: 'Holo-Visor Telemetry Mk.I', category: 'Helmet', rarity: 'Uncommon', description: 'Mũ chiến thuật tích hợp màn hình hiển thị dữ liệu trực tiếp.', effect: '+8% Score trong Quiz & Simulation', priceCredits: 180, sellCredits: 75, requiredLevel: 1, icon: 'Cpu', scoreBonusPercent: 8 },
  { id: 'item_suit_cobalt', name: 'Cobalt Exo-Suit', category: 'Tactical Suit', rarity: 'Rare', description: 'Bộ giáp nhẹ hợp kim titan xanh cobalt tăng sức bền mô phỏng.', effect: '+10% EXP · +10% Score', priceCredits: 360, priceRp: 15, sellCredits: 150, requiredLevel: 2, icon: 'ShieldCheck', expBonusPercent: 10, scoreBonusPercent: 10 },
  { id: 'item_emblem_vanguard', name: 'Vanguard Division Emblem', category: 'Emblem', rarity: 'Uncommon', description: 'Phù hiệu danh dự của đơn vị tiên phong năm 2189.', effect: '+3 Research Points thưởng khi hoàn thành Quiz', priceCredits: 150, sellCredits: 60, requiredLevel: 1, icon: 'Award', rpBonusFlat: 3 },
  { id: 'item_drone_cyan', name: 'Scout Drone: Cyan Echo', category: 'Drone Cosmetic', rarity: 'Epic', description: 'Drone trinh sát dữ liệu bay đồng hành trong Command Center.', effect: '+12% EXP · Hiệu ứng đồng hành Drone', priceCredits: 480, priceRp: 25, sellCredits: 200, requiredLevel: 3, icon: 'Radio', expBonusPercent: 12 },
  { id: 'item_ai_sentinel', name: 'AI Companion: ARIA-7', category: 'AI Companion', rarity: 'Legendary', description: 'Trợ lý AI chiến thuật thế hệ 7 hỗ trợ tính toán xác suất.', effect: '+15% EXP · +15% Simulation Score', priceCredits: 850, priceRp: 45, sellCredits: 360, requiredLevel: 5, icon: 'Bot', expBonusPercent: 15, scoreBonusPercent: 15 },
  { id: 'item_chip_focus', name: 'Neural Focus Module', category: 'Equipment', rarity: 'Rare', description: 'Module tăng cường tập trung cho sĩ quan phân tích.', effect: '+10% EXP học tập', priceCredits: 260, sellCredits: 110, requiredLevel: 2, icon: 'Zap', expBonusPercent: 10 },
  { id: 'item_ring_chronos', name: 'Tactical Chrono-Band', category: 'Accessories', rarity: 'Uncommon', description: 'Vòng đeo tay đồng bộ thời gian chuẩn quỹ đạo.', effect: '+5% Quiz Score', priceCredits: 140, sellCredits: 55, requiredLevel: 1, icon: 'Compass', scoreBonusPercent: 5 },
  { id: 'item_boost_stim', name: 'Cognitive Data Pack (+75 EXP)', category: 'Consumable', rarity: 'Common', description: 'Gói dữ liệu tổng hợp nạp trực tiếp +75 EXP cho sĩ quan.', effect: 'Nhận ngay +75 EXP khi sử dụng', priceCredits: 100, sellCredits: 40, requiredLevel: 1, icon: 'Database', grantExp: 75 },
  { id: 'item_shield_cell', name: 'Emergency Shield Cell', category: 'Consumable', rarity: 'Uncommon', description: 'Tế bào năng lượng khôi phục tức thì +45 HP/Shield trong chiến đấu.', effect: 'Hồi +45 HP/Shield khi sử dụng', priceCredits: 90, sellCredits: 35, requiredLevel: 1, icon: 'BatteryCharging', restoreShield: 45 },
  { id: 'item_title_apex', name: 'Clearance Title: NEXUS Vanguard', category: 'Title', rarity: 'Prototype', description: 'Mở khóa danh hiệu tối cao "NEXUS Vanguard" và Avatar Stealth Core.', effect: 'Mở khóa Danh hiệu & Avatar đặc biệt', priceCredits: 600, priceRp: 30, sellCredits: 250, requiredLevel: 1, icon: 'Crown', unlockTitle: 'NEXUS Vanguard', unlockAvatar: BOSS_NULL_IMAGE },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_1', name: 'FIRST DEPLOYMENT', description: 'Hoàn thành Operation đầu tiên tại NEXUS.', icon: 'Rocket', conditionType: 'missions_completed', target: 1, progress: 0, rewardExp: 50, rewardCredits: 100, rewardRp: 15, unlocked: false },
  { id: 'ach_2', name: 'PERFECT ANALYST', description: 'Đạt độ chính xác 100% trong một lượt Quiz (>= 3 câu).', icon: 'Target', conditionType: 'perfect_quiz', target: 1, progress: 0, rewardExp: 100, rewardCredits: 150, rewardRp: 25, unlocked: false },
  { id: 'ach_3', name: 'DATA MASTER', description: 'Hoàn thành 5 lượt Tactical Simulation.', icon: 'Cpu', conditionType: 'simulations_completed', target: 5, progress: 0, rewardExp: 160, rewardCredits: 220, rewardRp: 35, unlocked: false },
  { id: 'ach_4', name: 'KNOWLEDGE OFFICER', description: 'Đánh bại tổng cộng 5 Boss trong Simulation Arena.', icon: 'Swords', conditionType: 'bosses_defeated', target: 5, progress: 0, rewardExp: 220, rewardCredits: 300, rewardRp: 45, unlocked: false },
  { id: 'ach_5', name: 'MISSION COMPLETED', description: 'Hoàn thành tổng cộng 15 Operations.', icon: 'CheckCircle2', conditionType: 'missions_completed', target: 15, progress: 0, rewardExp: 250, rewardCredits: 350, rewardRp: 50, unlocked: false },
  { id: 'ach_6', name: 'ELITE CADET', description: 'Thăng quân hàm lên Cadet hoặc cao hơn.', icon: 'Shield', conditionType: 'rank_order', target: 2, progress: 1, rewardExp: 90, rewardCredits: 150, rewardRp: 20, unlocked: false },
  { id: 'ach_7', name: 'COMMANDER', description: 'Đạt quân hàm Commander (Rank bậc 10).', icon: 'Award', conditionType: 'rank_order', target: 10, progress: 1, rewardExp: 600, rewardCredits: 1000, rewardRp: 150, unlocked: false },
  { id: 'ach_8', name: 'NEXUS LEGEND', description: 'Đạt Level 25 tại Học viện NEXUS.', icon: 'Crown', conditionType: 'level_reached', target: 25, progress: 1, rewardExp: 800, rewardCredits: 1500, rewardRp: 200, unlocked: false },
  { id: 'ach_9', name: '100 HOURS OF TRAINING', description: 'Tích lũy 6.000 phút (100 giờ) rèn luyện.', icon: 'Clock', conditionType: 'training_minutes', target: 6000, progress: 0, rewardExp: 1000, rewardCredits: 2000, rewardRp: 250, unlocked: false },
  { id: 'ach_10', name: 'MASTER OF LOGIC', description: 'Mở khóa 4 Technology Nodes trong cây công nghệ.', icon: 'Network', conditionType: 'tech_unlocked', target: 4, progress: 0, rewardExp: 240, rewardCredits: 320, rewardRp: 50, unlocked: false },
];

export const RIVAL_OFFICERS: LeaderboardMember[] = [
  { id: 'riv_1', callsign: 'AETHER-01', avatar: BOSS_OVERLORD_IMAGE, rankId: 'major', classId: 'commander', level: 21, exp: 420, operationsCompleted: 48, trainingMinutes: 640, quizScore: 95, campaignProgress: 85 },
  { id: 'riv_2', callsign: 'CIPHER-9', avatar: NEXUS_AVATAR_DEFAULT, rankId: 'captain', classId: 'analyst', level: 16, exp: 310, operationsCompleted: 36, trainingMinutes: 490, quizScore: 93, campaignProgress: 72 },
  { id: 'riv_3', callsign: 'VECTOR-X', avatar: BOSS_TITAN_IMAGE, rankId: 'lieutenant', classId: 'engineer', level: 12, exp: 180, operationsCompleted: 25, trainingMinutes: 330, quizScore: 90, campaignProgress: 58 },
  { id: 'riv_4', callsign: 'PULSE-7', avatar: BOSS_NULL_IMAGE, rankId: 'officer', classId: 'operative', level: 7, exp: 95, operationsCompleted: 14, trainingMinutes: 190, quizScore: 87, campaignProgress: 40 },
  { id: 'riv_5', callsign: 'HELIX-3', avatar: NEXUS_AVATAR_DEFAULT, rankId: 'cadet', classId: 'medic', level: 3, exp: 45, operationsCompleted: 5, trainingMinutes: 75, quizScore: 84, campaignProgress: 22 },
];

export function createInitialNexusState(): NexusGameState {
  const today = new Date().toISOString().slice(0, 10);
  const vanguardChar = CHARACTER_ROSTER.find((c) => c.id === 'char_vanguard') || CHARACTER_ROSTER[1];
  const kiraChar = CHARACTER_ROSTER.find((c) => c.id === 'char_kira') || CHARACTER_ROSTER[15];
  const defaultUnlockedChars = CHARACTER_ROSTER.filter((c) => c.unlockType === 'free').map(
    (c) => c.id
  );

  return {
    version: 3,
    activeRole: 'student',
    player: {
      callsign: 'VANGUARD',
      avatar: vanguardChar.portrait,
      characterId: vanguardChar.id,
      avatarCustomization: {
        characterId: vanguardChar.id,
        portraitSrc: vanguardChar.portrait,
        emblemId: 'nexus_wing',
        backgroundId: 'bg_navy',
        frameId: 'frame_cyan',
      },
      educationLevel: 'UPPER_SECONDARY',
      grade: 'Grade 10',
      currentSubjectId: 'subj_math',
      classId: 'analyst',
      rankId: 'recruit',
      title: 'NEXUS Recruit',
      level: 1,
      exp: 0,
      credits: 500,
      researchPoints: 0,
      skillPoints: 2,
      unlockedClassSkills: [],
      trainingScore: 100,
      intelligenceScore: 100,
      discipline: 100,
      missionsCompleted: 0,
      trainingMinutes: 0,
      simulationsCompleted: 0,
      bossesDefeated: 0,
      questionsAnswered: 0,
      correctAnswers: 0,
      streak: 1,
      longestStreak: 1,
      lastTrainingDate: today,
      trainingDates: [today],
      unlockedTitles: ['NEXUS Recruit', 'Data Initiate', 'Sector Cadet'],
      unlockedAvatars: [vanguardChar.portrait, BOSS_TITAN_IMAGE, BOSS_OVERLORD_IMAGE],
      unlockedCharacters: defaultUnlockedChars,
      equipped: {
        Uniform: 'item_uniform_cadet',
      },
    },
    teacher: {
      id: 'tch_kira',
      instructorId: 'TCH-2189-01',
      name: 'Instructor Kira',
      role: 'Senior Tactical Instructor & Examiner',
      subject: 'Informatics & Quantitative Systems',
      description:
        'Giảng viên cao cấp điều phối các lớp học, ngân hàng đề thi và đánh giá năng lực định kỳ tại Học viện NEXUS.',
      characterId: kiraChar.id,
      avatar: kiraChar.portrait,
      avatarCustomization: {
        characterId: kiraChar.id,
        portraitSrc: kiraChar.portrait,
        emblemId: 'instructor_seal',
        backgroundId: 'bg_amber',
        frameId: 'frame_amber',
      },
    },
    classes: INITIAL_CLASSES,
    students: INITIAL_STUDENTS,
    customSubjects: [],
    questionBank: INITIAL_QUESTION_BANK,
    periodicAssessments: INITIAL_PERIODIC_ASSESSMENTS,
    examSubmissions: INITIAL_EXAM_SUBMISSIONS,
    operations: INITIAL_OPERATIONS,
    campaigns: INITIAL_CAMPAIGNS,
    modules: INITIAL_MODULES,
    lessons: INITIAL_LESSONS,
    assignments: INITIAL_ASSIGNMENTS,
    flashcards: INITIAL_FLASHCARDS,
    questions: INITIAL_QUESTIONS,
    quizReports: [],
    trainingPrograms: INITIAL_TRAINING_PROGRAMS,
    trainingRecords: [],
    activeTrainingExam: null,
    simulations: INITIAL_SIMULATIONS,
    bosses: INITIAL_BOSSES,
    regions: INITIAL_REGIONS,
    techNodes: INITIAL_TECH_NODES,
    inventory: [
      { itemId: 'item_uniform_cadet', quantity: 1 },
      { itemId: 'item_helmet_visor', quantity: 1 },
      { itemId: 'item_boost_stim', quantity: 2 },
      { itemId: 'item_shield_cell', quantity: 2 },
      { itemId: 'item_emblem_vanguard', quantity: 1 },
      { itemId: 'item_ring_chronos', quantity: 1 },
      { itemId: 'item_chip_focus', quantity: 1 },
      { itemId: 'item_suit_cobalt', quantity: 1 },
      { itemId: 'item_drone_cyan', quantity: 1 },
      { itemId: 'item_ai_sentinel', quantity: 1 },
    ],
    intelDocs: [
      {
        id: 'doc_1',
        title: 'Báo cáo Tình hình Toàn cầu 2189',
        category: 'Mission Intel',
        content: 'Mạng lưới vệ tinh quan trắc ghi nhận sự gia tăng các nhiễu loạn dữ liệu tại Data Zone và Frontier Zone. Sĩ quan mới được yêu cầu nâng cao năng lực STEM và phân tích trước khi nhận nhiệm vụ CLASSIFIED.',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'doc_2',
        title: 'Sổ tay Nghiên cứu Công nghệ NEXUS',
        category: 'Research Archive',
        content: 'Research Points thu thập từ Quiz, Simulations và Operations dùng để mở khóa các nút trong Technology Tree, tăng trực tiếp tốc độ tăng trưởng EXP.',
        updatedAt: new Date().toISOString(),
      },
    ],
    achievements: INITIAL_ACHIEVEMENTS,
    records: [
      {
        id: 'rec_init_1',
        timestamp: new Date().toISOString(),
        category: 'RANK',
        summary: 'Sĩ quan VANGUARD gia nhập NEXUS Training Division với quân hàm Recruit (Class: ANALYST).',
      },
      {
        id: 'rec_init_2',
        timestamp: new Date().toISOString(),
        category: 'OPERATION',
        summary: 'Kích hoạt 10 Daily Operations, 5 Weekly Objectives và Campaign OPERATION ZERO.',
      },
    ],
    notifications: [
      {
        id: 'notif_init',
        title: 'COMMAND UPLINK ESTABLISHED',
        message: 'Chào mừng Recruit VANGUARD đến với NEXUS: Tactical Academy 2189. Hoàn thành OPERATION ZERO để thăng cấp Cadet.',
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'info',
      },
    ],
    settings: {
      theme: 'dark',
      soundEnabled: true,
      musicEnabled: false,
      uiSoundEnabled: true,
      animationsEnabled: true,
    },
  };
}
