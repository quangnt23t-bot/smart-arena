export type OfficerRankId =
  | 'recruit'
  | 'cadet'
  | 'junior_officer'
  | 'officer'
  | 'senior_officer'
  | 'lieutenant'
  | 'captain'
  | 'major'
  | 'colonel'
  | 'commander'
  | 'director';

export interface RankDefinition {
  id: OfficerRankId;
  name: string;
  order: number;
  requiredLevel: number;
  requiredMissions: number;
  requiredTrainingMinutes: number;
  description: string;
  insigniaBars: number;
}

export type OfficerClassId =
  | 'commander'
  | 'engineer'
  | 'analyst'
  | 'specialist'
  | 'medic'
  | 'operative';

export interface OfficerClassInfo {
  id: OfficerClassId;
  name: string;
  roleTitle: string;
  description: string;
  passiveBonus: string;
  expMultiplier: number;
  rpBonus: number;
  scoreBonus: number;
  skills: Array<{ id: string; name: string; effect: string; cost: number }>;
  classMissionTitle: string;
  classAchievementTitle: string;
}

export type OperationCategory =
  | 'Daily'
  | 'Weekly'
  | 'Academic'
  | 'Intelligence'
  | 'Special'
  | 'Emergency'
  | 'Long-term';

export type OperationDifficulty = 'EASY' | 'NORMAL' | 'HARD' | 'EXTREME' | 'CLASSIFIED';
export type OperationStatus = 'active' | 'completed' | 'claimed';

export type OperationObjectiveType =
  | 'training_minutes'
  | 'quiz_questions'
  | 'lessons_completed'
  | 'assignments_completed'
  | 'simulations_completed'
  | 'bosses_defeated'
  | 'flashcards_reviewed'
  | 'tech_unlocked'
  | 'missions_completed'
  | 'level_reached';

export interface Operation {
  id: string;
  codename: string;
  title: string;
  briefing: string;
  objective: string;
  category: OperationCategory;
  difficulty: OperationDifficulty;
  objectiveType: OperationObjectiveType;
  target: number;
  progress: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  rewardItemId?: string;
  timeLimitLabel?: string;
  intelNote: string;
  completionReport: string;
  status: OperationStatus;
}

export interface CampaignMission {
  id: string;
  title: string;
  objective: string;
  objectiveType: OperationObjectiveType;
  target: number;
  progress: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  completed: boolean;
  claimed: boolean;
}

export interface Campaign {
  id: string;
  code: string;
  title: string;
  focusArea: string;
  description: string;
  requiredLevel: number;
  requiredRankOrder: number;
  unlocked: boolean;
  missions: CampaignMission[];
}

export interface TrainingLesson {
  id: string;
  moduleId: string;
  title: string;
  content: string;
  notes: string;
  durationMinutes: number;
  completed: boolean;
}

export interface TrainingAssignment {
  id: string;
  moduleId: string;
  title: string;
  completed: boolean;
  rewardExp: number;
  rewardRp: number;
}

export interface TrainingFlashcard {
  id: string;
  moduleId: string;
  front: string;
  back: string;
  reviews: number;
  mastered: boolean;
}

export interface TrainingModule {
  id: string;
  name: string;
  code: string;
  category: string;
  description: string;
  level: number;
  exp: number;
  mastery: number;
  trainingMinutes: number;
  isCustom?: boolean;
}

export type QuizQuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'short_answer';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  moduleId: string;
  type: QuizQuestionType;
  difficulty: QuizDifficulty;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  rewardExp: number;
}

export interface QuizReportEntry {
  id: string;
  date: string;
  moduleId: string;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  durationSeconds: number;
  expEarned: number;
  creditsEarned: number;
  rpEarned: number;
}

export type TrainingDifficulty =
  | 'BASIC'
  | 'INTERMEDIATE'
  | 'ADVANCED'
  | 'EXPERT'
  | 'ELITE';

export type TrainingProgramStatus =
  | 'AVAILABLE'
  | 'LOCKED'
  | 'IN PROGRESS'
  | 'COMPLETED'
  | 'FAILED';

export type ExamQuestionType =
  | 'mcq'
  | 'short_answer'
  | 'essay'
  | 'numerical'
  | 'true_false'
  | 'matching'
  | 'fill_blank'
  | 'analysis'
  | 'case_study';

export type EducationLevel =
  | 'PRIMARY'
  | 'LOWER_SECONDARY'
  | 'UPPER_SECONDARY'
  | 'UNIVERSITY'
  | 'CUSTOM';

export type TrainingType =
  | 'PRACTICE'
  | 'QUICK_TEST'
  | 'PERIODIC_EXAM'
  | 'MIDTERM_EXAM'
  | 'FINAL_EXAM'
  | 'ADVANCED_CHALLENGE'
  | 'CUSTOM_ASSESSMENT';

export type ExamDifficultyTier = 'EASY' | 'NORMAL' | 'HARD' | 'EXPERT' | 'ELITE';

export type PeriodicExamType =
  | 'WEEKLY_TEST'
  | 'MONTHLY_TEST'
  | 'MIDTERM'
  | 'FINAL'
  | 'SEMESTER_ASSESSMENT'
  | 'CUSTOM_PERIODIC_TEST';

export type PeriodicStatus =
  | 'SCHEDULED'
  | 'AVAILABLE'
  | 'IN PROGRESS'
  | 'SUBMITTED'
  | 'GRADED'
  | 'EXPIRED';

export type UserRole = 'student' | 'teacher';

export type ExamDiagramType =
  | 'circuit_logic'
  | 'vector_mechanics'
  | 'data_network'
  | 'supply_demand'
  | 'cell_mitochondria'
  | 'orbital_arc';

export interface ExamDataTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ExamMatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface ExamQuestion {
  id: string;
  type: ExamQuestionType;
  points: number;
  prompt: string;
  supportingInfo?: string;
  imageUrl?: string;
  diagramType?: ExamDiagramType;
  dataTable?: ExamDataTable;
  // For mcq
  options?: string[];
  // For numerical
  unit?: string;
  numericAnswer?: number;
  tolerance?: number;
  // For matching
  matchingPairs?: ExamMatchingPair[];
  // For mcq, true_false, fill_blank, short_answer
  correctAnswer?: string;
  acceptedAnswers?: string[];
  // For essay & analysis rubric
  rubricKeywords?: string[];
  minWords?: number;
  sampleKeyPoints?: string;
  explanation: string;
}

export interface TrainingProgram {
  id: string;
  trainingId: string;
  name: string;
  subject: string;
  moduleId: string;
  classification: string;
  difficulty: TrainingDifficulty;
  durationMinutes: number;
  passingScore: number;
  description: string;
  instructions: string[];
  rules: string[];
  requiredLevel: number;
  requiredRankOrder: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  isCustom?: boolean;
  questions: ExamQuestion[];
}

export interface ExamConfigOptions {
  timeLimitMinutes: number;
  questionCount: number;
  passingScore: number;
  randomOrder: boolean;
  allowPrevious: boolean;
  allowFlag: boolean;
  autoSubmit: boolean;
  showResultsAfterSubmission: boolean;
  lockedByTeacher?: boolean;
}

export interface ActiveTrainingSession {
  programId: string;
  assessmentId?: string;
  titleOverride?: string;
  trainingIdOverride?: string;
  subjectOverride?: string;
  educationLevel?: EducationLevel;
  grade?: string;
  className?: string;
  trainingType?: TrainingType | PeriodicExamType;
  difficultyOverride?: ExamDifficultyTier | TrainingDifficulty;
  examConfig: ExamConfigOptions;
  questionsSnapshot: ExamQuestion[];
  startedAt: number;
  endsAt: number; // 0 = untimed (e.g. practice)
  currentIndex: number;
  answers: Record<string, string>;
  flaggedIds: string[];
}

export interface QuestionEvaluationResult {
  questionId: string;
  type: ExamQuestionType;
  prompt: string;
  userAnswer: string;
  expectedDisplay: string;
  earnedPoints: number;
  maxPoints: number;
  isCorrect: boolean;
  needsManualGrading?: boolean;
  feedback: string;
  explanation: string;
}

export interface TrainingAttemptRecord {
  id: string;
  programId: string;
  assessmentId?: string;
  trainingId: string;
  programName: string;
  subject: string;
  educationLevel?: EducationLevel;
  grade?: string;
  className?: string;
  examType?: string;
  difficulty: string;
  completedAt: string;
  durationSeconds: number;
  scorePercent: number;
  passingScore: number;
  passed: boolean;
  earnedPoints: number;
  maxPoints: number;
  expEarned: number;
  creditsEarned: number;
  rpEarned: number;
  showResultsAfterSubmission?: boolean;
  evaluations: QuestionEvaluationResult[];
}

export type SimulationType =
  | 'logic'
  | 'data_analysis'
  | 'cyber_defense'
  | 'command_decision'
  | 'resource_management'
  | 'crisis_response';

export interface SimulationRound {
  id?: string;
  prompt: string;
  dataTable?: Array<{ label: string; value: string; status?: string }>;
  options: Array<{ text: string; scoreDelta: number; feedback: string; isOptimal: boolean }>;
}

export interface TacticalSimulation {
  id: string;
  type: SimulationType;
  title: string;
  scenario: string;
  difficulty: OperationDifficulty;
  timeSeconds: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  rounds: SimulationRound[];
}

export interface BossEntity {
  id: string;
  name: string;
  designation: string;
  image: string;
  hp: number;
  shield: number;
  level: number;
  difficulty: OperationDifficulty;
  moduleId: string;
  description: string;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  rewardItemId?: string;
}

export interface MapRegion {
  id: string;
  name: string;
  sectorCode: string;
  description: string;
  requiredLevel: number;
  requiredRankOrder: number;
  unlocked: boolean;
  progress: number;
  mapX: number;
  mapY: number;
  activeOperationId?: string;
  bossId?: string;
}

export type TechBranch =
  | 'COMPUTING'
  | 'ARTIFICIAL INTELLIGENCE'
  | 'ENGINEERING'
  | 'ANALYTICS'
  | 'COMMUNICATION'
  | 'MEDICAL SCIENCE'
  | 'LEADERSHIP'
  | 'KNOWLEDGE SYSTEM';

export interface TechNode {
  id: string;
  branch: TechBranch;
  name: string;
  description: string;
  prerequisiteId?: string;
  costRp: number;
  unlocked: boolean;
  rewardLabel: string;
  expBonusPercent?: number;
  unlockTitle?: string;
}

export type ArmorySlot =
  | 'Uniform'
  | 'Helmet'
  | 'Tactical Suit'
  | 'Emblem'
  | 'Drone Cosmetic'
  | 'AI Companion'
  | 'Equipment'
  | 'Accessories';

export type ItemCategory = ArmorySlot | 'Badge' | 'Artifact' | 'Consumable' | 'Title' | 'Boost';
export type ItemRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Prototype';

export interface NexusItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  description: string;
  effect: string;
  priceCredits: number;
  priceRp?: number;
  sellCredits: number;
  requiredLevel: number;
  icon: string;
  expBonusPercent?: number;
  scoreBonusPercent?: number;
  rpBonusFlat?: number;
  grantExp?: number;
  restoreShield?: number;
  unlockTitle?: string;
  unlockAvatar?: string;
}

export interface InventoryItemEntry {
  itemId: string;
  quantity: number;
}

export interface NpcOfficer {
  id: string;
  name: string;
  role: string;
  avatar: string;
  personality: string;
  dialogues: string[];
  recommendedOpId?: string;
}

export interface IntelDocument {
  id: string;
  title: string;
  category: 'Mission Intel' | 'Knowledge Note' | 'Research Archive';
  content: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  conditionType:
    | 'missions_completed'
    | 'perfect_quiz'
    | 'simulations_completed'
    | 'training_minutes'
    | 'bosses_defeated'
    | 'rank_order'
    | 'level_reached'
    | 'tech_unlocked'
    | 'streak_days';
  target: number;
  progress: number;
  rewardExp: number;
  rewardCredits: number;
  rewardRp: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ActivityRecord {
  id: string;
  timestamp: string;
  category: 'OPERATION' | 'TRAINING' | 'SIMULATION' | 'BATTLE' | 'TECH' | 'RANK' | 'ARMORY';
  summary: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'success' | 'alert';
}

export interface NexusSettings {
  theme: 'dark' | 'light';
  soundEnabled: boolean;
  musicEnabled: boolean;
  uiSoundEnabled: boolean;
  animationsEnabled: boolean;
}

export interface AvatarCustomization {
  characterId?: string;
  portraitSrc: string;
  emblemId: string;
  backgroundId: string;
  frameId: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  gender: 'male' | 'female';
  role: string;
  classId: OfficerClassId;
  portrait: string;
  description: string;
  personality: string;
  quote: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlockType: 'free' | 'level' | 'rank' | 'missions' | 'achievement';
  unlockValue?: number;
  unlockLabel: string;
  stats: {
    tactics: number;
    analytics: number;
    discipline: number;
    command: number;
  };
}

export interface AcademySubject {
  id: string;
  code: string;
  name: string;
  educationLevels: EducationLevel[];
  description: string;
  moduleId: string;
  isCustom?: boolean;
}

export interface PeriodicAssessment {
  id: string;
  assessmentId: string;
  name: string;
  subject: string;
  moduleId: string;
  educationLevel: EducationLevel;
  grade: string;
  classId: string;
  className: string;
  examType: PeriodicExamType;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endDate: string; // YYYY-MM-DD
  endTime: string; // HH:mm
  durationMinutes: number;
  difficulty: ExamDifficultyTier;
  passingScore: number;
  attemptLimit: number;
  allowEarlyOrLate: boolean;
  published: boolean;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  instructions: string;
  questions: ExamQuestion[];
}

export interface Classroom {
  id: string;
  classCode: string;
  className: string;
  grade: string;
  educationLevel: EducationLevel;
  subject: string;
  teacherId: string;
  teacherName: string;
  description: string;
  studentIds: string[];
}

export interface ManagedStudent {
  id: string;
  studentId: string;
  name: string;
  avatar: string;
  classId: string;
  educationLevel: EducationLevel;
  grade: string;
  level: number;
  trainingProgress: number;
  averageScore: number;
  examStatus: 'ON TRACK' | 'PENDING EXAM' | 'COMPLETED';
  isCurrentPlayer?: boolean;
}

export interface QuestionBankItem {
  id: string;
  educationLevel: EducationLevel;
  grade: string;
  subject: string;
  topic: string;
  difficulty: ExamDifficultyTier;
  question: ExamQuestion;
  createdBy: string;
  updatedAt: string;
}

export interface ExamSubmission {
  id: string;
  assessmentId: string;
  assessmentName: string;
  classId: string;
  subject: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  submittedAt: string;
  durationSeconds: number;
  answers: Record<string, string>;
  evaluations: QuestionEvaluationResult[];
  manualScores: Record<string, number>;
  questionFeedback: Record<string, string>;
  overallFeedback: string;
  totalScorePercent: number;
  passed: boolean;
  status: 'SUBMITTED' | 'GRADED';
  gradedAt?: string;
}

export interface TeacherProfile {
  id: string;
  instructorId: string;
  name: string;
  role: string;
  subject: string;
  description: string;
  characterId: string;
  avatar: string;
  avatarCustomization: AvatarCustomization;
}

export interface PlayerProfile {
  callsign: string;
  avatar: string;
  characterId: string;
  avatarCustomization: AvatarCustomization;
  educationLevel: EducationLevel;
  grade: string;
  customClassName?: string;
  customEducationLabel?: string;
  currentSubjectId: string;
  classId: OfficerClassId;
  rankId: OfficerRankId;
  title: string;
  level: number;
  exp: number;
  credits: number;
  researchPoints: number;
  skillPoints: number;
  unlockedClassSkills: string[];
  trainingScore: number;
  intelligenceScore: number;
  discipline: number;
  missionsCompleted: number;
  trainingMinutes: number;
  simulationsCompleted: number;
  bossesDefeated: number;
  questionsAnswered: number;
  correctAnswers: number;
  streak: number;
  longestStreak: number;
  lastTrainingDate: string | null;
  trainingDates: string[];
  unlockedTitles: string[];
  unlockedAvatars: string[];
  unlockedCharacters: string[];
  equipped: Partial<Record<ArmorySlot, string>>;
}

export interface LeaderboardMember {
  id: string;
  callsign: string;
  avatar: string;
  rankId: OfficerRankId;
  classId: OfficerClassId;
  level: number;
  exp: number;
  operationsCompleted: number;
  trainingMinutes: number;
  quizScore: number;
  campaignProgress: number;
  isPlayer?: boolean;
}

export interface NexusGameState {
  version: number;
  activeRole: UserRole;
  player: PlayerProfile;
  teacher: TeacherProfile;
  classes: Classroom[];
  students: ManagedStudent[];
  customSubjects: AcademySubject[];
  questionBank: QuestionBankItem[];
  periodicAssessments: PeriodicAssessment[];
  examSubmissions: ExamSubmission[];
  operations: Operation[];
  campaigns: Campaign[];
  modules: TrainingModule[];
  lessons: TrainingLesson[];
  assignments: TrainingAssignment[];
  flashcards: TrainingFlashcard[];
  questions: QuizQuestion[];
  quizReports: QuizReportEntry[];
  trainingPrograms: TrainingProgram[];
  trainingRecords: TrainingAttemptRecord[];
  activeTrainingExam: ActiveTrainingSession | null;
  simulations: TacticalSimulation[];
  bosses: BossEntity[];
  regions: MapRegion[];
  techNodes: TechNode[];
  inventory: InventoryItemEntry[];
  intelDocs: IntelDocument[];
  achievements: Achievement[];
  records: ActivityRecord[];
  notifications: SystemNotification[];
  settings: NexusSettings;
}
