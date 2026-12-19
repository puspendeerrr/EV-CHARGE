import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { fetchHealthStatus } from '../services/api';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export type InstallMethod = 'prompt' | 'ios' | 'none';

interface PwaContextValue {
  isInstalled: boolean;
  canInstall: boolean;
  installMethod: InstallMethod;
  iosGuideOpen: boolean;
  setIosGuideOpen: (open: boolean) => void;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'ios-guide' | 'unavailable'>;
  isOffline: boolean;
  isRetryingConnection: boolean;
  retryConnection: () => Promise<boolean>;
  needRefresh: boolean;
  offlineReady: boolean;
  isUpdating: boolean;
  applyUpdate: () => Promise<void>;
  dismissUpdate: () => void;
  dismissOfflineReady: () => void;
}

const PwaContext = createContext<PwaContextValue | undefined>(undefined);

function detectStandalone(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const nav = window.navigator as NavigatorWithStandalone;
  if (nav.standalone === true) {
    return true;
  }

  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(display-mode: standalone)').matches;
  }

  return false;
}

function detectIosSafari(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const nav = window.navigator;
  const ua = nav.userAgent || '';
  const isIosDevice =
    /iphone|ipad|ipod/i.test(ua) ||
    (nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1);

  if (!isIosDevice) {
    return false;
  }

  // Exclude Chrome/Firefox/Edge iOS wrappers that cannot use Safari Add to Home Screen directly
  const isNonSafariIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return !isNonSafariIosBrowser;
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    detectStandalone()
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari] = useState<boolean>(() => detectIosSafari());
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isRetryingConnection, setIsRetryingConnection] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) {
        return;
      }

      const intervalId = window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update();
        }
      }, 60 * 60 * 1000);

      registration.addEventListener?.('updatefound', () => {
        // Handled cleanly through needRefresh prompt state
      });

      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          void registration.update();
        }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      window.addEventListener(
        'beforeunload',
        () => {
          window.clearInterval(intervalId);
          document.removeEventListener(
            'visibilitychange',
            handleVisibilityChange
          );
        },
        { once: true }
      );
    },
  });

  useEffect(() => {
    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(display-mode: standalone)')
        : null;

    const handleDisplayModeChange = () => {
      const standalone = detectStandalone();
      setIsInstalled(standalone);
      if (standalone) {
        setDeferredPrompt(null);
        setIosGuideOpen(false);
      }
    };

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIosGuideOpen(false);
    };

    const handleOnline = () => {
      setIsOffline(false);
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    mediaQuery?.addEventListener?.('change', handleDisplayModeChange);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      mediaQuery?.removeEventListener?.('change', handleDisplayModeChange);
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const installMethod: InstallMethod = useMemo(() => {
    if (isInstalled) {
      return 'none';
    }
    if (deferredPrompt) {
      return 'prompt';
    }
    if (isIosSafari) {
      return 'ios';
    }
    return 'none';
  }, [deferredPrompt, isInstalled, isIosSafari]);

  const canInstall = installMethod !== 'none';

  const promptInstall = useCallback(async () => {
    if (isInstalled) {
      return 'unavailable' as const;
    }

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        return 'accepted' as const;
      }
      return 'dismissed' as const;
    }

    if (isIosSafari) {
      setIosGuideOpen(true);
      return 'ios-guide' as const;
    }

    return 'unavailable' as const;
  }, [deferredPrompt, isInstalled, isIosSafari]);

  const retryConnection = useCallback(async (): Promise<boolean> => {
    setIsRetryingConnection(true);
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
        return false;
      }

      const health = await fetchHealthStatus();
      if (health?.status === 'ok' || health?.success) {
        setIsOffline(false);
        return true;
      }
      return false;
    } catch {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
      }
      return false;
    } finally {
      setIsRetryingConnection(false);
    }
  }, []);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      await updateServiceWorker(true);
      setNeedRefresh(false);
    } finally {
      setIsUpdating(false);
    }
  }, [setNeedRefresh, updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const dismissOfflineReady = useCallback(() => {
    setOfflineReady(false);
  }, [setOfflineReady]);

  const value = useMemo<PwaContextValue>(
    () => ({
      isInstalled,
      canInstall,
      installMethod,
      iosGuideOpen,
      setIosGuideOpen,
      promptInstall,
      isOffline,
      isRetryingConnection,
      retryConnection,
      needRefresh,
      offlineReady,
      isUpdating,
      applyUpdate,
      dismissUpdate,
      dismissOfflineReady,
    }),
    [
      applyUpdate,
      canInstall,
      dismissOfflineReady,
      dismissUpdate,
      installMethod,
      iosGuideOpen,
      isInstalled,
      isOffline,
      isRetryingConnection,
      isUpdating,
      needRefresh,
      offlineReady,
      promptInstall,
      retryConnection,
    ]
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

const FALLBACK_PWA_CONTEXT: PwaContextValue = {
  isInstalled: false,
  canInstall: false,
  installMethod: 'none',
  iosGuideOpen: false,
  setIosGuideOpen: () => undefined,
  promptInstall: async () => 'unavailable',
  isOffline: false,
  isRetryingConnection: false,
  retryConnection: async () => true,
  needRefresh: false,
  offlineReady: false,
  isUpdating: false,
  applyUpdate: async () => undefined,
  dismissUpdate: () => undefined,
  dismissOfflineReady: () => undefined,
};

export function usePwa() {
  const ctx = useContext(PwaContext);
  return ctx ?? FALLBACK_PWA_CONTEXT;
}
