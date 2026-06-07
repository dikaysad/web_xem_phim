export interface Movie {
  id: string;
  title: string;
  description: string;
  backdrop: string;
  poster: string;
  rating: number;
  year: number;
  duration: string;
  category: string;
  videoUrl: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "user" | "admin";
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authModalTab: "login" | "register" | "verify";
  verifyEmail: string;
  login: (user: User) => void;
  logout: () => void;
  openAuthModal: (tab?: "login" | "register" | "verify", email?: string) => void;
  closeAuthModal: () => void;
  setVerifyEmail: (email: string) => void;
  setAuthModalTab: (tab: "login" | "register" | "verify") => void;
  checkAuth: () => Promise<void>;
}

export interface PlayerState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  quality: string;
  setPlaying: (playing: boolean) => void;
  setMuted: (muted: boolean) => void;
}
