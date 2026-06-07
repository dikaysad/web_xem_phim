import { create } from "zustand";
import { AuthState, User } from "../types";
import axios from "axios";

// Helper to determine role and avatar based on username and email
const processUser = (backendUser: any): User => {
  const email = backendUser.email || "";
  const username = backendUser.username || "User";
  const role = email.toLowerCase().includes("admin") || username.toLowerCase().includes("admin") ? "admin" : "user";
  return {
    id: backendUser.id || backendUser._id,
    name: username,
    email: email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
    role: role,
  };
};

const savedUser = localStorage.getItem("user");
const savedToken = localStorage.getItem("token");

let initialUser: User | null = null;
let initialIsAuthenticated = false;

if (savedUser && savedToken) {
  try {
    initialUser = JSON.parse(savedUser);
    initialIsAuthenticated = true;
  } catch (e) {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: initialUser,
  isAuthenticated: initialIsAuthenticated,
  isAuthModalOpen: false,
  authModalTab: "login",
  verifyEmail: "",

  login: (user: User) => {
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    const token = localStorage.getItem("token");
    const refreshToken = localStorage.getItem("refreshToken");
    
    // Call backend logout asynchronously if we have tokens (best effort)
    if (token && refreshToken) {
      axios.post("/api/users/logout", { refreshToken }, {
        headers: { Authorization: `Bearer ${token}` }
      }).catch((err) => console.warn("Backend logout failed", err));
    }
    
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    set({ user: null, isAuthenticated: false });
  },

  openAuthModal: (tab = "login", email = "") => set({ 
    isAuthModalOpen: true, 
    authModalTab: tab,
    verifyEmail: email
  }),

  closeAuthModal: () => set({ isAuthModalOpen: false }),

  setVerifyEmail: (email: string) => set({ verifyEmail: email }),

  setAuthModalTab: (tab: "login" | "register" | "verify") => set({ authModalTab: tab }),

  checkAuth: async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      set({ user: null, isAuthenticated: false });
      return;
    }
    try {
      const response = await axios.get("/api/users/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data && response.data.user) {
        const user = processUser(response.data.user);
        set({ user, isAuthenticated: true });
        localStorage.setItem("user", JSON.stringify(user));
      }
    } catch (error) {
      console.error("Token verification failed, logging out:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      set({ user: null, isAuthenticated: false });
    }
  }
}));
