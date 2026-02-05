import { appTheme } from "../components/theme";

export type AppPage = {
  key: string;
  title: string;
  description: string;
  modules: string[];
};

export const corePages: AppPage[] = [
  {
    key: "feed",
    title: "Feed",
    description: "Follower posts plus AI-ranked recommendations with multilingual captions.",
    modules: ["PostCard", "StoryRail", "FollowSuggestions", "AIHighlights"]
  },
  {
    key: "explore",
    title: "Explore / Search",
    description: "Unified search for users, reels, hashtags, music, and places.",
    modules: ["SearchBar", "TrendingGrid", "SmartFilters", "InstantTranslate"]
  },
  {
    key: "create",
    title: "Create",
    description: "Upload photo/video, trim, merge, filters, overlays, music, and post preview.",
    modules: ["MediaUploader", "VideoEditor", "HashtagAssistant", "QualityEnhancer"]
  },
  {
    key: "reels",
    title: "Reels",
    description: "Vertical short videos with engagement controls and AI-safe moderation.",
    modules: ["VerticalPlayer", "AudioMeta", "QuickActions", "SmartCaptions"]
  },
  {
    key: "chat",
    title: "Chat / Messages",
    description: "Text, media, voice notes, voice/video calls with AI generated smart replies.",
    modules: ["ConversationList", "MessageComposer", "MediaAttachments", "LiveCall"]
  },
  {
    key: "profile",
    title: "Profile",
    description: "User bio, counters, and tabs for posts, stories, reels, and mentions.",
    modules: ["ProfileHeader", "InsightsBadges", "ContentTabs", "ArchiveControls"]
  },
  {
    key: "admin",
    title: "Admin Dashboard",
    description: "Manage users, content reports, translations, moderation, and analytics.",
    modules: ["UserControls", "ReportQueue", "LocaleCenter", "SafetyAnalytics"]
  }
];

export const shellStyle = {
  backgroundColor: appTheme.colors.background,
  color: appTheme.colors.textPrimary,
  minHeight: "100vh"
};
