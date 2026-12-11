import axiosInstance from '../../../api/axiosInstance';

/**
 * Authenticates an admin against POST /api/auth/login.
 * The backend sets the httpOnly `cleverpe_token` cookie and returns `{ success, user }`.
 */
export async function loginAdmin(credentials) {
  const email = credentials?.email?.trim() || '';
  const password = credentials?.password || '';

  try {
    const response = await axiosInstance.post('/auth/login', {
      email,
      password,
    });

    const payload = response.data?.data ?? response.data;
    if (!payload?.user) {
      throw new Error('Unexpected response format from authentication server.');
    }

    return {
      token: payload.token || null,
      user: payload.user,
    };
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Unable to sign in. Please check your credentials and try again.';
    throw new Error(message, { cause: error });
  }
}

export async function fetchCurrentUser() {
  const response = await axiosInstance.get('/auth/me');
  const payload = response.data?.data ?? response.data;
  return payload?.user || null;
}
//could have been added to sidebar-service as its not used in this page
export async function logoutAdmin() {
  try {
    await axiosInstance.post('/auth/logout');
  } catch {
    // Clear client session even if server request fails
  }
}
