import { apiClient } from '../../../lib/api/client.js';

/**
 * API client methods for SkillBridge Verified Impact Passport.
 */
export const passportApi = {
  /**
   * Fetches full verified passport data for a student.
   * @param {string} userId - Student ID, passport reference ID, or 'me'
   */
  async getPassport(userId = 'me') {
    const endpoint = userId === 'me' ? '/passport/me' : `/passport/${encodeURIComponent(userId)}`;
    return apiClient.get(endpoint);
  },

  /**
   * Downloads verified Impact Passport as a PDF certificate blob.
   * @param {string} userId - Student ID, passport reference ID, or 'me'
   * @returns {Promise<Blob>}
   */
  async downloadPdf(userId = 'me') {
    const endpoint = userId === 'me' ? '/passport/me/pdf' : `/passport/${encodeURIComponent(userId)}/pdf`;
    return apiClient(endpoint, {
      method: 'GET',
      responseType: 'blob',
      headers: {
        Accept: 'application/pdf',
      },
    });
  },
};

export default passportApi;

