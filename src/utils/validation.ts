const NAME_PATTERN = /^[\p{L}][\p{L}\s'-]{1,39}$/u;

export function validateDisplayName(value: string): string | null {
  const name = value.trim().replace(/\s+/g, ' ');
  if (name.length < 2) {
    return 'Escribí al menos 2 caracteres.';
  }
  if (!NAME_PATTERN.test(name)) {
    return 'Usá solo letras, espacios, apóstrofes o guiones.';
  }
  return null;
}

export function sanitizeDisplayName(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}
