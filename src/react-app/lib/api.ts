export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const REGISTER_URL = `${API_BASE_URL}/api/auth/register`;
export const LOGIN_URL = `${API_BASE_URL}/api/auth/login`;
export const CURRENT_USER_URL = `${API_BASE_URL}/api/users/me`;

export default API_BASE_URL;
