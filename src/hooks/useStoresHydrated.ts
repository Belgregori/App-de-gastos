import { useLedgerStore } from '@/store/ledgerStore';
import { useThemeStore } from '@/store/themeStore';
import { useUserStore } from '@/store/userStore';

export function useStoresHydrated(): boolean {
  const userHydrated = useUserStore((state) => state.hydrated);
  const themeHydrated = useThemeStore((state) => state.hydrated);
  const ledgerHydrated = useLedgerStore((state) => state.hydrated);
  return userHydrated && themeHydrated && ledgerHydrated;
}
