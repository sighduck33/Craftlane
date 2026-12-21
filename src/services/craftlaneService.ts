import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  hasFirebaseConfig,
  isPermissionDeniedError,
  OperationType,
} from '../config/firebase';
import type {
  EnquirySubmission,
  PricingItem,
  Project,
  ServiceItem,
  SiteSettings,
} from '../types';
import { sanitizeHttpUrl } from '../utils/links';

/**
 * Neutral default site settings used ONLY until /settings/public is saved in Firestore.
 * Portfolio entries, services, and prices are NEVER hardcoded here.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Craftlane',
  tagline: 'Thoughtful creative and digital presentation design.',
  introduction:
    'Welcome to Craftlane. Sign in at /admin once your administrator UID is configured to edit this introduction, contact links, portfolio projects, services, and pricing.',
  whatsappNumber: '',
  instagramUrl: '',
  contactEmail: '',
  locationLabel: '',
  customQuoteNote:
    'Need a tailored document, presentation deck, or recurring design support? Send an enquiry for a custom quotation.',
};

export interface PublicContentPayload {
  projects: Project[];
  services: ServiceItem[];
  pricing: PricingItem[];
  settings: SiteSettings;
  isConnected: boolean;
}

export interface AdminWorkspacePayload {
  projects: Project[];
  services: ServiceItem[];
  pricing: PricingItem[];
  settings: SiteSettings;
  enquiries: EnquirySubmission[];
}

function makeDocId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}

function sanitizeStringArray(items: string[], maxItems: number, maxLen = 500): string[] {
  return items
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeUrlArray(urls: string[], maxItems: number): string[] {
  return urls
    .map((raw) => sanitizeHttpUrl(raw))
    .filter((u): u is string => u !== null && u.length <= 500)
    .slice(0, maxItems);
}

function mapProject(id: string, data: Record<string, unknown>): Project {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    shortDescription: typeof data.shortDescription === 'string' ? data.shortDescription : '',
    fullDescription: typeof data.fullDescription === 'string' ? data.fullDescription : '',
    category: typeof data.category === 'string' ? data.category : '',
    images: Array.isArray(data.images)
      ? data.images.filter((x): x is string => typeof x === 'string')
      : [],
    technologies: Array.isArray(data.technologies)
      ? data.technologies.filter((x): x is string => typeof x === 'string')
      : [],
    projectUrl: typeof data.projectUrl === 'string' ? data.projectUrl : '',
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function mapService(id: string, data: Record<string, unknown>): ServiceItem {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    deliverables: Array.isArray(data.deliverables)
      ? data.deliverables.filter((x): x is string => typeof x === 'string')
      : [],
    turnaroundNote: typeof data.turnaroundNote === 'string' ? data.turnaroundNote : '',
    visible: Boolean(data.visible),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function mapPricing(id: string, data: Record<string, unknown>): PricingItem {
  const rawType = data.pricingType;
  const pricingType =
    rawType === 'fixed' || rawType === 'starting' || rawType === 'custom' ? rawType : 'custom';
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    pricingType,
    amount: typeof data.amount === 'number' ? data.amount : undefined,
    currency: typeof data.currency === 'string' ? data.currency : 'INR',
    unitLabel: typeof data.unitLabel === 'string' ? data.unitLabel : '',
    description: typeof data.description === 'string' ? data.description : '',
    notes: typeof data.notes === 'string' ? data.notes : '',
    visible: Boolean(data.visible),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function mapSettings(data?: Record<string, unknown>): SiteSettings {
  if (!data) return DEFAULT_SITE_SETTINGS;
  return {
    brandName:
      typeof data.brandName === 'string' && data.brandName.trim()
        ? data.brandName
        : DEFAULT_SITE_SETTINGS.brandName,
    tagline:
      typeof data.tagline === 'string' ? data.tagline : DEFAULT_SITE_SETTINGS.tagline,
    introduction:
      typeof data.introduction === 'string'
        ? data.introduction
        : DEFAULT_SITE_SETTINGS.introduction,
    whatsappNumber: typeof data.whatsappNumber === 'string' ? data.whatsappNumber : '',
    instagramUrl: typeof data.instagramUrl === 'string' ? data.instagramUrl : '',
    contactEmail: typeof data.contactEmail === 'string' ? data.contactEmail : '',
    locationLabel: typeof data.locationLabel === 'string' ? data.locationLabel : '',
    customQuoteNote:
      typeof data.customQuoteNote === 'string'
        ? data.customQuoteNote
        : DEFAULT_SITE_SETTINGS.customQuoteNote,
    updatedAt: data.updatedAt,
  };
}

function mapEnquiry(id: string, data: Record<string, unknown>): EnquirySubmission {
  const safe = data && typeof data === 'object' ? data : {};
  const rawPhone = safe.phone;
  const phone =
    typeof rawPhone === 'string'
      ? rawPhone
      : typeof rawPhone === 'number' && Number.isFinite(rawPhone)
        ? String(rawPhone)
        : '';

  return {
    id,
    name: typeof safe.name === 'string' ? safe.name : '',
    email: typeof safe.email === 'string' ? safe.email : '',
    phone,
    serviceInterest: typeof safe.serviceInterest === 'string' ? safe.serviceInterest : '',
    message: typeof safe.message === 'string' ? safe.message : '',
    createdAt: safe.createdAt,
  };
}

export function parseTimestampDate(value: unknown): Date | null {
  if (value === null || value === undefined) return null;

  try {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === 'object') {
      const candidate = value as {
        toDate?: () => Date;
        toMillis?: () => number;
        seconds?: number;
        nanoseconds?: number;
        _seconds?: number;
        _nanoseconds?: number;
      };

      if (typeof candidate.toDate === 'function') {
        const date = candidate.toDate();
        return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
      }

      if (typeof candidate.toMillis === 'function') {
        const date = new Date(candidate.toMillis());
        return Number.isNaN(date.getTime()) ? null : date;
      }

      const secs =
        typeof candidate.seconds === 'number'
          ? candidate.seconds
          : typeof candidate._seconds === 'number'
            ? candidate._seconds
            : null;
      if (secs !== null && Number.isFinite(secs)) {
        const nanos =
          typeof candidate.nanoseconds === 'number'
            ? candidate.nanoseconds
            : typeof candidate._nanoseconds === 'number'
              ? candidate._nanoseconds
              : 0;
        const date = new Date(secs * 1000 + Math.floor(nanos / 1e6));
        return Number.isNaN(date.getTime()) ? null : date;
      }
      return null;
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    if (typeof value === 'string' && value.trim()) {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    }
  } catch {
    return null;
  }

  return null;
}

function toTimestampMs(value: unknown): number {
  const date = parseTimestampDate(value);
  return date ? date.getTime() : 0;
}

/**
 * Loads publicly visible Craftlane content from Cloud Firestore.
 * Uses bounded queries (limit 50) to stay well within Spark free-tier quotas.
 */
export async function loadPublicContent(): Promise<PublicContentPayload> {
  if (!hasFirebaseConfig) {
    return {
      projects: [],
      services: [],
      pricing: [],
      settings: DEFAULT_SITE_SETTINGS,
      isConnected: false,
    };
  }

  const [projectsSnap, servicesSnap, pricingSnap, settingsSnap] = await Promise.all([
    getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(50))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
    ),
    getDocs(query(collection(db, 'services'), where('visible', '==', true), limit(50))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, 'services')
    ),
    getDocs(query(collection(db, 'pricing'), where('visible', '==', true), limit(50))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, 'pricing')
    ),
    getDoc(doc(db, 'settings', 'public')).catch((err) =>
      handleFirestoreError(err, OperationType.GET, 'settings/public')
    ),
  ]);

  const projects = projectsSnap.docs
    .map((d) => mapProject(d.id, d.data()))
    .sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));

  const services = servicesSnap.docs
    .map((d) => mapService(d.id, d.data()))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const pricing = pricingSnap.docs
    .map((d) => mapPricing(d.id, d.data()))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const settings = settingsSnap.exists() ? mapSettings(settingsSnap.data()) : DEFAULT_SITE_SETTINGS;

  return {
    projects,
    services,
    pricing,
    settings,
    isConnected: true,
  };
}

/**
 * Submits a customer enquiry via a validated create-only Firestore operation.
 * Public visitors can never read, update, or delete enquiries.
 */
export async function submitEnquiry(payload: EnquirySubmission): Promise<void> {
  const id = makeDocId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      name: payload.name.trim().slice(0, 100),
      email: payload.email.trim().slice(0, 160),
      phone: (payload.phone ?? '').trim().slice(0, 30),
      serviceInterest: (payload.serviceInterest ?? '').trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Verifies administrator authorization directly against Firestore Security Rules.
 * Returns true ONLY if the signed-in account passes isAdmin() in firestore.rules.
 */
export async function verifyAdminAccess(): Promise<boolean> {
  try {
    await getDoc(doc(db, 'adminMeta', 'access'));
    return true;
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      return false;
    }
    throw error;
  }
}

export async function loadAdminWorkspaceData(): Promise<AdminWorkspacePayload> {
  const [projectsSnap, servicesSnap, pricingSnap, settingsSnap, enquiriesSnap] = await Promise.all([
    getDocs(query(collection(db, 'projects'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'projects')
    ),
    getDocs(query(collection(db, 'services'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'services')
    ),
    getDocs(query(collection(db, 'pricing'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'pricing')
    ),
    getDoc(doc(db, 'settings', 'public')).catch((err) =>
      handleFirestoreError(err, OperationType.GET, 'settings/public')
    ),
    getDocs(query(collection(db, 'enquiries'), limit(100))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'enquiries')
    ),
  ]);

  return {
    projects: projectsSnap.docs
      .map((d) => mapProject(d.id, d.data()))
      .sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt)),
    services: servicesSnap.docs
      .map((d) => mapService(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder),
    pricing: pricingSnap.docs
      .map((d) => mapPricing(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder),
    settings: settingsSnap.exists() ? mapSettings(settingsSnap.data()) : DEFAULT_SITE_SETTINGS,
    enquiries: enquiriesSnap.docs
      .map((d) => mapEnquiry(d.id, d.data()))
      .sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt)),
  };
}

// -----------------------------------------------------------------------------
// Admin CRUD Mutations (strictly guarded server-side by firestore.rules)
// -----------------------------------------------------------------------------

export interface ProjectInput {
  id?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  images: string[];
  technologies: string[];
  projectUrl: string;
  featured: boolean;
  published: boolean;
}

export async function saveProject(input: ProjectInput): Promise<string> {
  const safeProjectUrl = input.projectUrl.trim() ? sanitizeHttpUrl(input.projectUrl) ?? '' : '';
  const payload = {
    title: input.title.trim().slice(0, 120),
    shortDescription: input.shortDescription.trim().slice(0, 300),
    fullDescription: input.fullDescription.trim().slice(0, 5000),
    category: input.category.trim().slice(0, 80),
    images: sanitizeUrlArray(input.images, 10),
    technologies: sanitizeStringArray(input.technologies, 15, 60),
    projectUrl: safeProjectUrl.slice(0, 500),
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  if (input.id) {
    const path = `projects/${input.id}`;
    try {
      await updateDoc(doc(db, 'projects', input.id), payload);
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const newId = makeDocId('proj');
  const path = `projects/${newId}`;
  try {
    await setDoc(doc(db, 'projects', newId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteProjectById(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface ServiceInput {
  id?: string;
  title: string;
  description: string;
  imageUrl: string;
  deliverables: string[];
  turnaroundNote: string;
  visible: boolean;
  displayOrder: number;
}

export async function saveService(input: ServiceInput): Promise<string> {
  const safeImageUrl = input.imageUrl.trim() ? sanitizeHttpUrl(input.imageUrl) ?? '' : '';
  const payload = {
    title: input.title.trim().slice(0, 120),
    description: input.description.trim().slice(0, 2000),
    imageUrl: safeImageUrl.slice(0, 500),
    deliverables: sanitizeStringArray(input.deliverables, 15, 120),
    turnaroundNote: input.turnaroundNote.trim().slice(0, 120),
    visible: Boolean(input.visible),
    displayOrder: Math.max(0, Math.min(10000, Math.round(Number(input.displayOrder) || 0))),
    updatedAt: serverTimestamp(),
  };

  if (input.id) {
    const path = `services/${input.id}`;
    try {
      await updateDoc(doc(db, 'services', input.id), payload);
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const newId = makeDocId('svc');
  const path = `services/${newId}`;
  try {
    await setDoc(doc(db, 'services', newId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteServiceById(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface PricingInput {
  id?: string;
  title: string;
  pricingType: PricingItem['pricingType'];
  amount?: number;
  currency: string;
  unitLabel: string;
  description: string;
  notes: string;
  visible: boolean;
  displayOrder: number;
}

export async function savePricing(input: PricingInput): Promise<string> {
  const basePayload: Record<string, unknown> = {
    title: input.title.trim().slice(0, 120),
    pricingType: input.pricingType,
    currency: (input.currency.trim().toUpperCase() || 'INR').slice(0, 5),
    unitLabel: input.unitLabel.trim().slice(0, 40),
    description: input.description.trim().slice(0, 1500),
    notes: input.notes.trim().slice(0, 500),
    visible: Boolean(input.visible),
    displayOrder: Math.max(0, Math.min(10000, Math.round(Number(input.displayOrder) || 0))),
    updatedAt: serverTimestamp(),
  };

  if (input.pricingType !== 'custom' && typeof input.amount === 'number' && !Number.isNaN(input.amount)) {
    basePayload.amount = Math.max(0, Math.min(10000000, input.amount));
  } else {
    basePayload.amount = 0;
  }

  if (input.id) {
    const path = `pricing/${input.id}`;
    try {
      await updateDoc(doc(db, 'pricing', input.id), basePayload);
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const newId = makeDocId('prc');
  const path = `pricing/${newId}`;
  try {
    await setDoc(doc(db, 'pricing', newId), {
      ...basePayload,
      createdAt: serverTimestamp(),
    });
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePricingById(id: string): Promise<void> {
  const path = `pricing/${id}`;
  try {
    await deleteDoc(doc(db, 'pricing', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettings(input: SiteSettings): Promise<void> {
  const path = 'settings/public';
  const payload = {
    brandName: (input.brandName.trim() || 'Craftlane').slice(0, 80),
    tagline: input.tagline.trim().slice(0, 240),
    introduction: input.introduction.trim().slice(0, 2000),
    whatsappNumber: input.whatsappNumber.trim().slice(0, 30),
    instagramUrl: input.instagramUrl.trim().slice(0, 200),
    contactEmail: input.contactEmail.trim().slice(0, 160),
    locationLabel: input.locationLabel.trim().slice(0, 120),
    customQuoteNote: input.customQuoteNote.trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'public'), payload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEnquiryById(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
