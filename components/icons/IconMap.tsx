
import React from 'react';
import { SocialPlatform, EngagementType } from '../../contexts/types';
import { FacebookIcon, InstagramIcon, TikTokIcon, TwitterIcon, YouTubeIcon } from './SocialIcons';
import { LikeIcon, CommentIcon, ShareIcon, FollowIcon, SubscribeIcon } from '../../EngagementIcons';

export const SocialPlatformIcon: React.FC<{ platform: SocialPlatform; className?: string }> = ({ platform, className = 'w-6 h-6' }) => {
  switch (platform) {
    case SocialPlatform.Facebook:
      return <FacebookIcon className={className} />;
    case SocialPlatform.Instagram:
      return <InstagramIcon className={className} />;
    case SocialPlatform.TikTok:
      return <TikTokIcon className={className} />;
    case SocialPlatform.Twitter:
      return <TwitterIcon className={className} />;
    case SocialPlatform.YouTube:
      return <YouTubeIcon className={className} />;
    default:
      return null;
  }
};


export const EngagementTypeIcon: React.FC<{ type: EngagementType; className?: string }> = ({ type, className = 'w-5 h-5' }) => {
    switch (type) {
      case EngagementType.Like:
        return <LikeIcon className={className} />;
      case EngagementType.Comment:
        return <CommentIcon className={className} />;
      case EngagementType.Share:
        return <ShareIcon className={className} />;
      case EngagementType.Follow:
        return <FollowIcon className={className} />;
      case EngagementType.Subscribe:
        return <SubscribeIcon className={className} />;
      default:
        return null;
    }
  };