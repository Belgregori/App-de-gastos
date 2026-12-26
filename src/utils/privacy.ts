export function maskSensitiveText(value: string): string {
  return value
    .replace(/\b\d{22}\b/g, '**********************')
    .replace(/\b\d{2}-\d{8}-\d\b/g, '**-********-*')
    .replace(/\b\d{7,8}\b/g, '********')
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length < 13) {
        return match;
      }
      return `**** **** **** ${digits.slice(-4)}`;
    });
}
