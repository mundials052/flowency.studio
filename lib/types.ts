export interface Profile {
  id: string
  email: string
  full_name: string | null
  is_admin: boolean
  xp: number
  level: number
  avatar_url: string | null
  bio: string | null
  custom_location: string | null
  role: "student" | "admin" | "head_admin"
  subscription_tier: "basic" | "accentia" | "master" | "free"
  subscription_status: "active" | "inactive" | "canceled" | "past_due"
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  preferred_platforms: string[] | null
  instagram_url: string | null
  tiktok_url: string | null
  other_social_url: string | null
  other_social_icon_url: string | null
  profile_header_url: string | null
  profile_link: string | null
  profile_link_icon: string | null
  followers_count: number | null
  following_count: number | null
  username: string | null
  created_at: string
  updated_at: string
}

export interface Accent {
  id: string
  name: string
  region: string
  language: string
  description: string | null
  flag_emoji: string | null
  created_at: string
  updated_at: string
}

export interface Platform {
  id: string
  name: string
  icon_url: string | null
  platform_type: "streaming" | "youtube" | "podcast" | "music" | "other"
  created_at: string
}

export interface UserPreferences {
  user_id: string
  preferred_platforms: string[]
  child_safe_mode: boolean
  preferred_languages: string[]
  preferred_countries: string[]
  preferred_accents: string[]
  created_at: string
  updated_at: string
}

export interface Content {
  id: string
  title: string
  description: string | null
  content_type: string
  accent_id: string | null
  difficulty_level: "beginner" | "intermediate" | "advanced" | null
  duration_minutes: number | null
  thumbnail_url: string | null
  content_url: string | null
  external_url: string
  creator_name: string | null
  platform_id: string | null
  content_category: string | null
  language: string
  country: string | null
  is_child_safe: boolean
  available_platforms: string[]
  cultural_note: string | null
  transcript: string | null
  is_premium: boolean
  created_at: string
  updated_at: string
  accent?: Accent
  platform?: Platform
}

export interface Badge {
  id: string
  name: string
  description: string | null
  icon_url: string | null
  requirement_type: "time_spent" | "content_completed" | "streak" | "accent_mastery"
  requirement_value: number | null
  created_at: string
}

export interface UserProgress {
  id: string
  user_id: string
  content_id: string
  progress_percentage: number
  completed: boolean
  time_spent_minutes: number
  last_accessed: string
  created_at: string
  content?: Content
}

export interface UserBadge {
  id: string
  user_id: string
  badge_id: string
  earned_at: string
  badge?: Badge
}

export interface UserStats {
  user_id: string
  total_time_spent_minutes: number
  current_streak_days: number
  longest_streak_days: number
  last_activity_date: string | null
  total_content_completed: number
  diversity_score: number
  consistency_score: number
  exploration_score: number
  languages_explored: string[]
  countries_explored: string[]
  accents_explored: string[]
  created_at: string
  updated_at: string
}

export interface Quest {
  id: string
  title: string
  description: string | null
  quest_type: "daily" | "weekly" | "achievement" | "special"
  difficulty: "easy" | "medium" | "hard"
  xp_reward: number
  requirement_type: string
  requirement_value: number
  icon: string | null
  is_active: boolean
  created_at: string
}

export interface UserQuest {
  id: string
  user_id: string
  quest_id: string
  progress: number
  completed: boolean
  claimed: boolean
  completed_at: string | null
  created_at: string
  quest?: Quest
}

export interface Favorite {
  id: string
  user_id: string
  content_id: string
  created_at: string
  content?: Content
}

export interface LeaderboardEntry {
  id: string
  full_name: string | null
  avatar_url: string | null
  xp: number
  level: number
  subscription_tier: string
  role: string
  total_content_completed: number
  current_streak_days: number
  rank: number
}

export interface UserPost {
  id: string
  user_id: string
  content: string
  media_urls: string[]
  likes_count: number
  comments_count: number
  created_at: string
  updated_at: string
  profile?: Profile
  has_liked?: boolean
}

export interface PostLike {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface PostComment {
  id: string
  user_id: string
  post_id: string
  content: string
  created_at: string
  updated_at: string
  profile?: Profile
}

export interface ContentReport {
  id: string
  user_id: string
  content_id: string
  report_type: "broken_link" | "offensive" | "incorrect_description" | "copyright"
  description: string | null
  status: "pending" | "reviewed" | "resolved" | "dismissed"
  created_at: string
  updated_at: string
}

export interface SiteSetting {
  id: string
  setting_key: string
  setting_value: string | null
  description: string | null
  created_at: string
  updated_at: string
}
