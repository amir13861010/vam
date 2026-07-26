import axios from "axios";

const TOKEN_KEY = "vam_token";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Global 401 handler: an invalid/expired token should never silently keep the
// user in a "logged-in" UI state. Clear it and send them back to the auth page.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const url: string | undefined = error?.config?.url;
    const isAuthCall = url?.startsWith("/auth/") || url?.startsWith("/admin/auth/");

    if (status === 401 && !isAuthCall) {
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        // ignore storage errors (SSR / privacy mode)
      }
      setAuthToken(null);
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.replace("/");
      }
    }
    return Promise.reject(error);
  },
);

export default api;
