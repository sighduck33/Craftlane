import { getRepositoryStatus } from '../config/firebaseStatus';
import type {
  EnquirySubmission,
  PricingItem,
  Project,
  ServiceItem,
  SiteSettings,
} from '../types';

/**
 * Neutral default site settings used ONLY for framing before Firestore settings are saved.
 * Portfolio entries, services, and prices are intentionally NOT hardcoded here.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Craftlane',
  tagline: 'Thoughtful creative and digital presentation design.',
  introduction:
    'Brand introduction placeholder. Once Firebase is connected, update this introduction, contact details, portfolio projects, services, and pricing directly from the Craftlane admin dashboard.',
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

/**
 * Loads public content from the configured data source.
 * Returns honest empty arrays when Firebase is not yet provisioned and configured —
 * never fabricates projects, services, testimonials, or prices.
 */
export async function loadPublicContent(): Promise<PublicContentPayload> {
  const status = getRepositoryStatus();
  if (status.state !== 'connected') {
    return {
      projects: [],
      services: [],
      pricing: [],
      settings: DEFAULT_SITE_SETTINGS,
      isConnected: false,
    };
  }

  // Once Firebase is approved and provisioned, this function reads directly from Firestore.
  return {
    projects: [],
    services: [],
    pricing: [],
    settings: DEFAULT_SITE_SETTINGS,
    isConnected: false,
  };
}

/**
 * Submits a customer enquiry.
 * Refuses to pretend success if Firestore is not configured.
 */
export async function submitEnquiry(_payload: EnquirySubmission): Promise<void> {
  const status = getRepositoryStatus();
  if (status.state !== 'connected') {
    throw new Error(
      'Database is not connected yet. Connect Firebase to accept and store enquiries, or contact Craftlane directly via configured channels.'
    );
  }
  throw new Error(
    'Firestore provisioning is pending. Approve Firebase setup to enable enquiry storage.'
  );
}
