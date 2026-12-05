export { CompletenessBar } from './components/CompletenessBar.jsx';
export { ProfileSkillsManager } from './components/ProfileSkillsManager.jsx';
export { SdgSelector, SDG_METADATA } from './components/SdgSelector.jsx';
export { LinksEditor, isValidHttpUrl } from './components/LinksEditor.jsx';
export { WeeklyHoursSlider } from './components/WeeklyHoursSlider.jsx';
export { PrivacyToggles } from './components/PrivacyToggles.jsx';
export { calculateProfileCompleteness } from './lib/completeness.js';
export {
  normalizeStudentProfile,
  toStudentProfilePayload,
  toProfileStringArray,
} from './lib/profileAdapter.js';
export {
  getProfileDraft,
  setProfileDraft,
  clearProfileDraft,
} from './lib/profileDraftStore.js';

