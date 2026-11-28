/**
 * Site configuration and centralized contact details.
 * Reads from Vite environment variables with sensible defaults.
 */
export const siteConfig = {
  name: import.meta.env.VITE_SITE_NAME || 'SkillBridge',
  apiUrl:
    import.meta.env.VITE_API_URL ||
    (import.meta.env?.DEV ? 'http://localhost:5001/api' : '/api'),
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
  isDemoMode: import.meta.env.VITE_DEMO_MODE === 'true',
  effectiveDate: 'October 2026',
  contact: {
    generalEmail: import.meta.env.VITE_CONTACT_EMAIL || 'contact@skillbridge.edu',
    accessibilityEmail: import.meta.env.VITE_ACCESSIBILITY_EMAIL || 'accessibility@skillbridge.edu',
    privacyEmail: import.meta.env.VITE_PRIVACY_EMAIL || 'privacy@skillbridge.edu',
    address: {
      desk: import.meta.env.VITE_CAMPUS_DESK || 'SkillBridge Campus Desk',
      institution: import.meta.env.VITE_CAMPUS_INSTITUTION || 'BMS College of Engineering',
      street: import.meta.env.VITE_CAMPUS_STREET || 'Bull Temple Road, Basavanagudi',
      city: import.meta.env.VITE_CAMPUS_CITY || 'Bengaluru, Karnataka 560019',
      // In dev and test, provide placeholder notice; in production builds, this remains empty and never renders
      roomNote:
        import.meta.env.DEV || import.meta.env.MODE === 'test'
          ? (import.meta.env.VITE_CAMPUS_ROOM_NOTE || 'TODO: Replace with official campus office room address')
          : '',
    },
  },
};

export const EFFECTIVE_DATE = siteConfig.effectiveDate;

export default siteConfig;
