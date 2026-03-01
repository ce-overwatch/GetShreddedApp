export interface Badge {
  id: string;
  label: string;
  description: string;
  earned: boolean;
  icon: string;
}

export interface EnergyBalance {
  tdee: number;
  consumed: number;
  balance: number;
  isDeficit: boolean;
}

export interface DailyBadgesData {
  badges: Badge[];
  streak: number;
  coachingNote: string | null;
  energyBalance?: EnergyBalance;
}
