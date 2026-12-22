import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export interface BiometricCapability {
  available: boolean;
  enrolled: boolean;
  hardware: boolean;
  types: LocalAuthentication.AuthenticationType[];
  reason: string | null;
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  if (Platform.OS === 'web') {
    return {
      available: false,
      enrolled: false,
      hardware: false,
      types: [],
      reason: 'La biometría está disponible en la app móvil.',
    };
  }

  const hardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

  if (!hardware) {
    return {
      available: false,
      enrolled,
      hardware,
      types,
      reason: 'Este dispositivo no tiene sensor biométrico.',
    };
  }

  if (!enrolled) {
    return {
      available: false,
      enrolled,
      hardware,
      types,
      reason: 'No hay huella o rostro configurado en el sistema.',
    };
  }

  return {
    available: true,
    enrolled,
    hardware,
    types,
    reason: null,
  };
}

export async function authenticateWithBiometrics(prompt = 'Desbloqueá Libro'): Promise<boolean> {
  const capability = await getBiometricCapability();
  if (!capability.available) {
    return false;
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: prompt,
    cancelLabel: 'Cancelar',
    disableDeviceFallback: false,
  });

  return result.success;
}
