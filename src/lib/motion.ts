import { useEffect, useState } from 'react';
import { AccessibilityInfo, Easing, Platform } from 'react-native';

export const MOTION = {
  spring: {
    stiffness: 100,
    damping: 20,
    mass: 1,
  },
  duration: {
    fast: 120,
    normal: 200,
    progress: 280,
    skeleton: 1400,
  },
  easing: {
    standard: Easing.out(Easing.cubic),
    pulse: Easing.inOut(Easing.ease),
  },
  pressOffset: 1,
  stepShift: 8,
} as const;

/**
 * Подписка на системную настройку уменьшения движения.
 * При включённом режиме анимации должны переходить в мгновенную смену состояния.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;

    const readInitial = async () => {
      try {
        if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          const media = window.matchMedia('(prefers-reduced-motion: reduce)');
          if (mounted) {
            setReduced(media.matches);
          }
          return;
        }
        const enabled = await AccessibilityInfo.isReduceMotionEnabled();
        if (mounted) {
          setReduced(Boolean(enabled));
        }
      } catch {
        // Если платформа не отдаёт флаг, оставляем стандартное поведение
      }
    };

    readInitial();

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onChange = (event: MediaQueryListEvent) => {
        if (mounted) {
          setReduced(event.matches);
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onChange);
        return () => {
          mounted = false;
          media.removeEventListener('change', onChange);
        };
      }
    }

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      if (mounted) {
        setReduced(Boolean(enabled));
      }
    });

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reduced;
}
