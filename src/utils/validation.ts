import type { EnquirySubmission, PricingItem } from '../types';

export interface FieldErrors {
  [field: string]: string;
}

export function validateEnquiry(input: EnquirySubmission): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (input.name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  const email = input.email.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  } else if (email.length > 160) {
    errors.email = 'Email address is too long.';
  }

  if (input.phone && input.phone.trim()) {
    const digits = input.phone.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.phone = 'Please enter a valid phone number including country code.';
    }
  }

  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = 'Please share a brief note about your project (at least 10 characters).';
  } else if (input.message.trim().length > 2000) {
    errors.message = 'Message must be 2,000 characters or fewer.';
  }

  return errors;
}

export function formatPriceDisplay(item: PricingItem): string {
  if (item.pricingType === 'custom' || item.amount === undefined || Number.isNaN(item.amount)) {
    return 'Custom quote';
  }

  const currency = item.currency || 'USD';
  let formatted = `${currency} ${item.amount}`;
  try {
    formatted = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: item.amount % 1 === 0 ? 0 : 2,
    }).format(item.amount);
  } catch {
    formatted = `${currency} ${item.amount.toLocaleString()}`;
  }

  const prefix = item.pricingType === 'starting' ? 'From ' : '';
  const unit = item.unitLabel?.trim() ? ` / ${item.unitLabel.trim()}` : '';
  return `${prefix}${formatted}${unit}`;
}

export function pricingTypeLabel(type: PricingItem['pricingType']): string {
  switch (type) {
    case 'fixed':
      return 'Fixed price';
    case 'starting':
      return 'Starting price';
    case 'custom':
      return 'Custom quotation';
  }
}
