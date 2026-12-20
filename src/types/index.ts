/**
 * Core data models for Craftlane.
 * Each interface mirrors the schema in firebase-blueprint.json and firestore.rules.
 */

export type PricingType = 'fixed' | 'starting' | 'custom';

export interface Project {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  images: string[];
  technologies: string[];
  projectUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  deliverables?: string[];
  turnaroundNote?: string;
  visible: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PricingItem {
  id: string;
  title: string;
  pricingType: PricingType;
  amount?: number;
  currency: string;
  unitLabel?: string;
  description: string;
  notes?: string;
  visible: boolean;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  introduction: string;
  whatsappNumber: string;
  instagramUrl: string;
  contactEmail: string;
  locationLabel: string;
  customQuoteNote: string;
  updatedAt?: unknown;
}

export interface EnquirySubmission {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  serviceInterest?: string;
  message: string;
  createdAt?: unknown;
}

export type ConnectionState = 'unconfigured' | 'connected' | 'error';

export interface RepositoryStatus {
  state: ConnectionState;
  missingEnvKeys: string[];
  message: string;
}
