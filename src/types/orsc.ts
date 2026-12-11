export interface SocialLink {
  label: string;
  url: string;
}

export interface ClubInfo {
  name: string;
  shortName: string;
  institution: string;
  location: string;
  tagline: string;
  bio: string;
  email: string;
  year: string;
  founded: string;
  socials: SocialLink[];
}

export interface RecruitmentConfig {
  isOpen: boolean;
  cycleLabel: string;
  openCtaText: string;
  formUrl: string;
  closedTitle: string;
  closedMessage: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface FocusMetric {
  label: string;
  value: string;
}

export interface TapeProject {
  id: string;
  slug: string;
  catalogNo: string;
  year: string;
  title: string;
  shortTitle: string;
  summary: string;
  subtitle: string;
  tags: string[];
  accent: string;
  secondaryAccent: string;
  coverImage: string;
  artCrop?: 'center-portrait' | 'full';
  repoUrl?: string;
  nextTapeSlug: string;
  brief: string;
  focusMetrics: FocusMetric[];
  algorithmType: 'routing' | 'knapsack' | 'montecarlo' | 'whale' | 'overview' | 'workshops';
}

export interface CommunityHotspot {
  id: string;
  name: string;
  role: string;
  xPercent: number;
  yPercent: number;
  cursorColor: string;
}

export interface ActivityItem {
  title: string;
  metric: string;
  description: string;
}

export interface MissionPillar {
  index: string;
  title: string;
  description: string;
}

export interface DepartmentItem {
  code: string;
  fullName: string;
  members?: string;
  description: string;
}

export interface HistoryItem {
  title: string;
  period: string;
}

export interface OfficerItem {
  name: string;
  role: string;
  department: string;
  photoUrl: string | null;
}

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  image: string;
  slug: string;
}

export interface ClubConfig {
  club: ClubInfo;
  recruitment: RecruitmentConfig;
  stats: StatItem[];
  tapes: TapeProject[];
  communityHotspots: CommunityHotspot[];
  activities: ActivityItem[];
  missionPillars: MissionPillar[];
  departments: DepartmentItem[];
  achievements: string[];
  history: HistoryItem[];
  officers: OfficerItem[];
  newsItems: NewsItem[];
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'profile' }
  | { name: 'news-watch' }
  | { name: 'contact' }
  | { name: 'work'; slug: string };
