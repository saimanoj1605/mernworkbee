const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (path, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Network error. Please check your connection and try again.');
  }

  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const detail =
      payload?.message ||
      (response.status === 401
        ? 'Session expired. Please log in again.'
        : response.status === 403
          ? 'You are not allowed to perform this action.'
          : response.status === 404
            ? 'API route not found. Is the backend running on port 5000?'
            : response.status >= 500
              ? 'Server error. Check that MongoDB Atlas is connected and the backend is running.'
              : `Request failed (${response.status})`);
    throw new Error(detail);
  }

  return payload?.data ?? payload;
};

export default request;
