import { hasFirebaseConfig } from './firebase';
import type { RepositoryStatus } from '../types';

export const REQUIRED_FIREBASE_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

export function getRepositoryStatus(): RepositoryStatus {
  if (hasFirebaseConfig) {
    return {
      state: 'connected',
      missingEnvKeys: [],
      message: 'Connected to Cloud Firestore (Spark free-tier database) and Firebase Authentication.',
    };
  }

  return {
    state: 'unconfigured',
    missingEnvKeys: [...REQUIRED_FIREBASE_ENV_KEYS],
    message:
      'Firebase configuration is missing. Provide VITE_FIREBASE_* environment variables or firebase-applet-config.json.',
  };
}
