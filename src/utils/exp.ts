// NEXUS: TACTICAL ACADEMY — Configurable Level, Milestone & Rank Progression Engine

export const NEXUS_EXP_CONFIG = {
  baseExp: 120,
  growthFactor: 1.22,
  linearStep: 45,
  creditsPerLevel: 100,
  rpPerLevel: 15,
  skillPointPerLevel: 1,
  milestoneInterval: 5,
  milestoneBonusCredits: 250,
  milestoneBonusRp: 40,
  unlockInterval: 10,
};

export function expRequiredForLevel(level: number): number {
  if (level <= 1) return NEXUS_EXP_CONFIG.baseExp;
  const raw =
    NEXUS_EXP_CONFIG.baseExp * Math.pow(NEXUS_EXP_CONFIG.growthFactor, level - 1) +
    (level - 1) * NEXUS_EXP_CONFIG.linearStep;
  return Math.round(raw / 5) * 5;
}

export function moduleExpRequiredForLevel(level: number): number {
  return 75 + (level - 1) * 50;
}

export interface LevelProgressResult {
  newLevel: number;
  newExp: number;
  levelsGained: number;
  creditsGained: number;
  rpGained: number;
  skillPointsGained: number;
  milestones: string[];
}

export function applyNexusExp(
  currentLevel: number,
  currentExp: number,
  gainedExp: number
): LevelProgressResult {
  let level = currentLevel;
  let exp = Math.max(0, currentExp + gainedExp);
  let levelsGained = 0;
  let creditsGained = 0;
  let rpGained = 0;
  let skillPointsGained = 0;
  const milestones: string[] = [];

  while (exp >= expRequiredForLevel(level)) {
    exp -= expRequiredForLevel(level);
    level += 1;
    levelsGained += 1;
    creditsGained += NEXUS_EXP_CONFIG.creditsPerLevel;
    rpGained += NEXUS_EXP_CONFIG.rpPerLevel;
    skillPointsGained += NEXUS_EXP_CONFIG.skillPointPerLevel;

    if (level % NEXUS_EXP_CONFIG.milestoneInterval === 0) {
      creditsGained += NEXUS_EXP_CONFIG.milestoneBonusCredits;
      rpGained += NEXUS_EXP_CONFIG.milestoneBonusRp;
      milestones.push(
        `MILESTONE LEVEL ${level}: +${NEXUS_EXP_CONFIG.milestoneBonusCredits} Credits & +${NEXUS_EXP_CONFIG.milestoneBonusRp} Research Points`
      );
    }

    if (level % NEXUS_EXP_CONFIG.unlockInterval === 0) {
      milestones.push(
        `CLEARANCE TIER ${level}: Mở khóa chiến dịch & phân khu tác chiến mới`
      );
    }
  }

  return {
    newLevel: level,
    newExp: exp,
    levelsGained,
    creditsGained,
    rpGained,
    skillPointsGained,
    milestones,
  };
}
