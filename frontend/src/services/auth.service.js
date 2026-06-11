import api from "./api";

// Keep Next.js middleware-compatible cookie in sync with Zustand/localStorage.
const setAuthCookie = (token) => {
  // Client-side cookie (httpOnly possible only from server; using secure/ssr-safe flags where possible)
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax;${location.protocol === "https:" ? " secure" : ""}`;
};

const clearAuthCookie = () => {
  document.cookie = "token=; path=/; max-age=0; samesite=lax";
};

export const authService = {
  /**
   * Register a new user account.
   */
  signup: async (data) => {
    const response = await api.post("/auth/signup", data);

    const { token, user } = response.data;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setAuthCookie(token);

    return response.data;
  },

  /**
   * Log in with email and password.
   */
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const { token, user } = response.data;

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setAuthCookie(token);

    return response.data;
  },

  /**
   * Log out.
   */
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    clearAuthCookie();
  },

  /**
   * Fetch currently authenticated user from the server.
   */
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};
