import { View } from 'react-native';

import { useThemeTokens } from '@/theme/ThemeProvider';

export function Divider() {
  const theme = useThemeTokens();
  return <View style={{ height: 1, backgroundColor: theme.line }} />;
}
