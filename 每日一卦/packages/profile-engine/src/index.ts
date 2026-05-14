/**
 * 易览客户画像引擎 — @yilan/profile
 * User profile engine with validation, sync, and usage tracking
 */

// Core types
export type { UserProfile, UserPreferences, UsageStats } from './core/types';
export { DEFAULT_PREFERENCES, EMPTY_USAGE_STATS } from './core/types';
export { ThemePreference, Language } from './core/enums';
export type { ThemePreference as ThemePreferenceType, Language as LanguageType } from './core/enums';

// Algorithms
export { validateDisplayName, validatePreferences } from './algorithms/validation';

// Services
export { createDefaultProfile, mergeProfiles, mergePreferences } from './services/ProfileService';
