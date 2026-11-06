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
    return apiClient.get(`/api/passport/${encodeURIComponent(userId)}`);
  },

  /**
   * Downloads verified Impact Passport as a PDF certificate blob.
   * @param {string} userId - Student ID, passport reference ID, or 'me'
   * @returns {Promise<Blob>}
   */
  async downloadPdf(userId = 'me') {
    const response = await fetch(`/api/passport/${encodeURIComponent(userId)}/pdf`, {
      method: 'GET',
      headers: {
        Accept: 'application/pdf',
      },
    });

    if (!response.ok) {
      let errorMessage = 'Failed to download passport PDF.';
      try {
        const errorJson = await response.json();
        errorMessage = errorJson?.error?.message || errorMessage;
      } catch {
        // Response was not JSON
      }
      throw new Error(errorMessage);
    }

    return response.blob();
  },
};

export default passportApi;

