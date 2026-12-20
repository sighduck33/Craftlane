import type { RepositoryStatus } from '../types';

/**
 * Required public Vite environment variables for connecting Craftlane to Firebase.
 * Values are loaded strictly from environment variables (never hardcoded).
 */
export const REQUIRED_FIREBASE_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function getFirebaseEnvValues() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
    databaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim() ?? '',
  };
}

export function getRepositoryStatus(): RepositoryStatus {
  const envMap: Record<string, string> = {
    VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '',
    VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
    VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
    VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '',
  };

  const missingEnvKeys = REQUIRED_FIREBASE_ENV_KEYS.filter((key) => !envMap[key]);

  if (missingEnvKeys.length > 0) {
    return {
      state: 'unconfigured',
      missingEnvKeys: [...missingEnvKeys],
      message:
        'Firebase is not connected yet. Complete the Firebase setup approval or add the required VITE_FIREBASE_* variables to .env to enable live content and admin authentication.',
    };
  }

  return {
    state: 'connected',
    missingEnvKeys: [],
    message: 'Firebase environment variables detected. Approve Firestore provisioning and rules deployment to activate live reads and writes.',
  };
}

export const isFirebaseEnvReady = (): boolean =>
  getRepositoryStatus().missingEnvKeys.length === 0;
