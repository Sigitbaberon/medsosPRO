
export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'user' | 'developer';
  coins: number;
  dailyStreak: number;
  lastCompletionDate: string; // ISO date string (e.g., "2023-10-27")
  completedMainTasks?: string[];
  level: number;
  xp: number;
  referralCode: string;
  referredBy?: string;
  tasksCompleted: number;
}

export enum SocialPlatform {
  Facebook = 'Facebook',
  YouTube = 'YouTube',
  Instagram = 'Instagram',
  Twitter = 'Twitter',
  TikTok = 'TikTok',
}

export enum EngagementType {
  Like = 'Like',
  Comment = 'Comment',
  Follow = 'Follow',
  Share = 'Share',
  Subscribe = 'Subscribe',
}

export interface Task {
  id: string;
  creatorId: string;
  creatorUsername: string;
  platform: SocialPlatform;
  engagementType: EngagementType;
  url: string;
  reward: number; // Coins awarded for completion
  totalCost: number; // Total coins spent by creator
  quantity: number; // How many engagements are needed
  completed: number; // How many have been completed
}

export interface ProTip {
  platform: string;
  tip: string;
  difficulty: 'Pemula' | 'Menengah' | 'Ahli';
  steps: {
    title: string;
    description: string;
  }[];
}

export interface ContentIdea {
    title: string;
    description: string;
    hashtags?: string[];
}

export interface CommunityGoal {
  id:string;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  deadline: string; // ISO date string
  donations: {
    userId: string;
    username: string;
    amount: number;
  }[];
}

export interface CommunityRewardClaim {
    goalId: string;
    claimedBy: string[];
}

export interface SystemConfig {
    coinRewards: Record<EngagementType, number>;
    platformFee: number; // e.g., 0.1 for 10%
}

export enum TransactionType {
    TASK_CREATION = 'Buat Tugas',
    TASK_COMPLETION = 'Selesaikan Tugas',
    LEVEL_UP_BONUS = 'Bonus Level Up',
    STREAK_BONUS = 'Bonus Rentetan Harian',
    MAIN_TASK_BONUS = 'Bonus Misi Utama',
    COMMUNITY_GOAL_REWARD = 'Hadiah Misi Komunitas',
    COMMUNITY_DONATION = 'Donasi Komunitas',
    ADMIN_ADJUSTMENT = 'Penyesuaian Admin',
    REFERRAL_BONUS = 'Bonus Referral',
}

export interface Transaction {
    id: string;
    userId: string;
    type: TransactionType;
    description: string;
    amount: number; // Positive for income, negative for expense
    timestamp: string; // ISO date string
}