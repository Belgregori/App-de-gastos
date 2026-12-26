export type EmploymentStatus = 'en-blanco' | 'informal' | 'monotributo' | 'no-trabaja' | 'jubilado' | 'otro';

export interface UserProfile {
  name: string;
  photoUri: string | null;
  city: string;
  employment: EmploymentStatus | null;
  occupation: string;
  createdAt: string;
}

export interface UserPreferences {
  biometricsEnabled: boolean;
}
