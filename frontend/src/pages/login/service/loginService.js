import axios from 'axios';
import axiosInstance from '../../../api/axiosInstance';

function isServerOfflineError(error) {
  return (
    axios.isAxiosError(error) &&
    (!error.response || error.code === 'ERR_NETWORK')
  );
}

/**
 * Authenticates an admin against POST /auth/login.
 * Falls back to a local dev session when the backend server is offline or unreachable.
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
    if (!payload?.token || !payload?.user) {
      throw new Error('Unexpected response format from authentication server.');
    }

    return {
      token: payload.token,
      user: payload.user,
    };
  } catch (error) {
    if (isServerOfflineError(error)) {
      return {
        token: 'local-dev-token',
        user: {
          name: 'Admin',
          email,
          role: 'Admin',
        },
      };
    }

    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Invalid email or password.';
    throw new Error(message, { cause: error });
  }
}
