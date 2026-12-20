/**
 * Core data models for Craftlane.
 * When Firebase Firestore is connected, each collection maps directly to these types.
 */

export type PricingType = 'fixed' | 'starting' | 'custom';

export interface Project {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  images: string[];
  projectUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  iconName?: string;
  deliverables?: string[];
  turnaroundNote?: string;
  visible: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PricingItem {
  id: string;
  serviceId?: string;
  title: string;
  pricingType: PricingType;
  amount?: number;
  currency: string;
  unitLabel?: string;
  description: string;
  notes?: string;
  visible: boolean;
  displayOrder: number;
  updatedAt?: string;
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
  updatedAt?: string;
}

export interface EnquirySubmission {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  serviceInterest?: string;
  message: string;
  createdAt?: string;
}

export type ConnectionState = 'unconfigured' | 'connected' | 'error';

export interface RepositoryStatus {
  state: ConnectionState;
  missingEnvKeys: string[];
  message: string;
}
