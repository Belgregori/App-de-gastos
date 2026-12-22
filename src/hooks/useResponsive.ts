import { useWindowDimensions } from 'react-native';

import { layout } from '@/theme/tokens';

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;

  return {
    width,
    height,
    isDesktop,
    isMobile: !isDesktop,
  };
}
