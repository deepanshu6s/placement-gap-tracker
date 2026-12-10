import { create } from 'zustand';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('pt-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
};

const applyThemeToDOM = (theme) => {
  try {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);
    localStorage.setItem('pt-theme', theme);
  } catch {
    // ignore storage errors
  }
};

applyThemeToDOM(getInitialTheme());

let toastCounter = 0;

export const useUiStore = create((set) => ({
  isSidebarOpen: false,
  theme: getInitialTheme(),
  toasts: [],
  onboardingVisible: false,

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),
  openSidebar: () => set({ isSidebarOpen: true }),

  toggleTheme: () =>
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeToDOM(nextTheme);
      return { theme: nextTheme };
    }),

  setTheme: (theme) => {
    applyThemeToDOM(theme);
    set({ theme });
  },

  addToast: ({ type = 'info', title, message, duration = 4000 }) => {
    const id = ++toastCounter;
    set((state) => ({
      toasts: [...state.toasts, { id, type, title, message }],
    }));
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  hasSeenOnboarding: (userId) => {
    try {
      if (!userId) return true;
      return localStorage.getItem(`pt-onboarding-seen-${userId}`) === 'true';
    } catch {
      return true;
    }
  },

  checkAndShowOnboarding: (userId) => {
    try {
      if (!userId) return;
      const seen = localStorage.getItem(`pt-onboarding-seen-${userId}`) === 'true';
      if (!seen) set({ onboardingVisible: true });
    } catch {
      // ignore
    }
  },

  hideOnboarding: (userId) => {
    try {
      if (userId) localStorage.setItem(`pt-onboarding-seen-${userId}`, 'true');
    } catch {
      // ignore
    }
    set({ onboardingVisible: false });
  },
}));

export default useUiStore;
