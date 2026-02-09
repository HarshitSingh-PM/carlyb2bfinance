import { ApplicationStatus } from './types';

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount: number): string {
  return `SAR ${amount.toLocaleString('en-US')}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function getStatusLabel(status: ApplicationStatus): string {
  const labels: Record<ApplicationStatus, string> = {
    draft: 'Draft',
    eligibility_check: 'Eligibility Check',
    eligible: 'Eligible',
    not_eligible: 'Not Eligible',
    documents_submitted: 'Documents Submitted',
    pending_sponsor_approval: 'Pending Sponsor Approval',
    sponsor_approved: 'Sponsor Approved',
    sponsor_rejected: 'Sponsor Rejected',
    forwarded_to_bank: 'Forwarded to Bank',
    loan_offer_sent: 'Loan Offer Sent',
    customer_accepted: 'Customer Accepted',
    customer_rejected: 'Customer Rejected',
    po_issued: 'Purchase Order Issued',
    documents_transferred: 'Documents Transferred',
    delivery_note_requested: 'Delivery Note Requested',
    delivery_note_issued: 'Delivery Note Issued',
    delivered: 'Delivered',
  };
  return labels[status] || status;
}

export function getStatusColor(status: ApplicationStatus): string {
  switch (status) {
    case 'draft':
    case 'eligibility_check':
      return 'bg-slate-100 text-slate-700';
    case 'eligible':
    case 'documents_submitted':
      return 'bg-blue-100 text-blue-700';
    case 'pending_sponsor_approval':
      return 'bg-amber-100 text-amber-700';
    case 'sponsor_approved':
    case 'forwarded_to_bank':
      return 'bg-indigo-100 text-indigo-700';
    case 'sponsor_rejected':
    case 'not_eligible':
    case 'customer_rejected':
      return 'bg-red-100 text-red-700';
    case 'loan_offer_sent':
    case 'customer_accepted':
      return 'bg-emerald-100 text-emerald-700';
    case 'po_issued':
    case 'documents_transferred':
    case 'delivery_note_requested':
      return 'bg-purple-100 text-purple-700';
    case 'delivery_note_issued':
    case 'delivered':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function generateId(): string {
  return Math.random().toString(16).substring(2, 10);
}

export function getTimeAgo(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (months > 0) {
    return months === 1 ? '1 month ago' : `${months} months ago`;
  }
  if (weeks > 0) {
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }
  if (days > 0) {
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }
  if (hours > 0) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }
  if (minutes > 0) {
    return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
  }
  return 'just now';
}
