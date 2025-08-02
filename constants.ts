
import { SocialPlatform, EngagementType } from './contexts/types';

// NOTE: These are now DEFAULT values. The app will prioritize settings from the developer config.
export const DEFAULT_COIN_REWARDS: Record<EngagementType, number> = {
  [EngagementType.Like]: 10,
  [EngagementType.Comment]: 25,
  [EngagementType.Share]: 20,
  [EngagementType.Follow]: 50,
  [EngagementType.Subscribe]: 50,
};

export const DEFAULT_PLATFORM_FEE = 0.1; // 10%

export const PLATFORM_ENGAGEMENTS: Record<SocialPlatform, EngagementType[]> = {
  [SocialPlatform.Facebook]: [EngagementType.Like, EngagementType.Comment, EngagementType.Share, EngagementType.Follow],
  [SocialPlatform.Instagram]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
  [SocialPlatform.YouTube]: [EngagementType.Like, EngagementType.Comment, EngagementType.Subscribe],
  [SocialPlatform.Twitter]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
  [SocialPlatform.TikTok]: [EngagementType.Like, EngagementType.Comment, EngagementType.Follow],
};

export const SOCIAL_PLATFORMS = Object.values(SocialPlatform);