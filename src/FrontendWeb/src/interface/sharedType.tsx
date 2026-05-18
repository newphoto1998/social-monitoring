interface BotStatus {
  id: number;
  name: string;
  url: string;
  status: 'Active' | 'Error' | 'Idle';
  platform: 'Facebook' | 'Pantip';
}

interface EngagementData {
  day: string;
  engagement: number;
  posts: number;
}

interface TopPost {
  id: number;
  title: string;
  engagement: string;
  type: string;
}

interface PlatformConfig {
  color: string;
  botStatus: BotStatus[];
  weeklyTrend: EngagementData[];
  postType: { name: string; value: number }[];
  topPosts: TopPost[];
}