import { useThemeStore } from '@/store/themeStore';
import { useUserStore } from '@/store/userStore';

export function useStoresHydrated(): boolean {
  const userHydrated = useUserStore((state) => state.hydrated);
  const themeHydrated = useThemeStore((state) => state.hydrated);
  return userHydrated && themeHydrated;
}
