'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useParams, useRouter } from 'next/navigation';
import { Application, ApplicationStatus, Car } from '@/lib/types';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getStatusLabel,
  getStatusColor,
  generateId,
  cn,
} from '@/lib/utils';
import StatusBadge from '@/components/status-badge';
import Timeline from '@/components/timeline';
import Chat from '@/components/chat';
import {
  ArrowLeft,
  Car as CarIcon,
  User,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  AlertCircle,
  Truck,
  CreditCard,
  FileCheck,
  Building2,
  Shield,
  Download,
  Eye,
  ChevronRight,
  DollarSign,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Hash,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Progress stepper phases
// ---------------------------------------------------------------------------

type StepDef = {
  label: string;
  icon: React.ReactNode;
  statuses: ApplicationStatus[];
};

const STEPS: StepDef[] = [
  {
    label: 'Application',
    icon: <FileText size={16} />,
    statuses: ['draft'],
  },
  {
    label: 'Eligibility',
    icon: <Shield size={16} />,
    statuses: ['eligibility_check', 'eligible', 'not_eligible'],
  },
  {
    label: 'Sponsor Review',
    icon: <Building2 size={16} />,
    statuses: ['documents_submitted', 'pending_sponsor_approval', 'sponsor_approved', 'sponsor_rejected'],
  },
  {
    label: 'Bank Review',
    icon: <CreditCard size={16} />,
    statuses: ['forwarded_to_bank'],
  },
  {
    label: 'Loan Offer',
    icon: <DollarSign size={16} />,
    statuses: ['loan_offer_sent', 'customer_accepted', 'customer_rejected'],
  },
  {
    label: 'PO & Transfer',
    icon: <FileCheck size={16} />,
    statuses: ['po_issued', 'documents_transferred', 'delivery_note_requested', 'delivery_note_issued'],
  },
  {
    label: 'Delivery',
    icon: <Truck size={16} />,
    statuses: ['delivered'],
  },
];

function getStepState(
  step: StepDef,
  currentStatus: ApplicationStatus
): 'completed' | 'current' | 'future' {
  const allStatuses: ApplicationStatus[] = STEPS.flatMap((s) => s.statuses);
  const currentGlobalIdx = allStatuses.indexOf(currentStatus);

  // Find start and end indices for this step
  const stepStartIdx = allStatuses.indexOf(step.statuses[0]);
  const stepEndIdx = allStatuses.indexOf(step.statuses[step.statuses.length - 1]);

  if (currentGlobalIdx < 0) return 'future';
  if (currentGlobalIdx > stepEndIdx) return 'completed';
  if (currentGlobalIdx >= stepStartIdx && currentGlobalIdx <= stepEndIdx) return 'current';
  return 'future';
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const {
    state,
    updateApplication,
    addTimelineEvent,
    addMessage,
    addNotification,
  } = useApp();

  const currentUser = state.currentUser;
  const userRole = currentUser?.role;
  const applicationId = params.id as string;

  const application = state.applications.find((a) => a.id === applicationId);
  const car: Car | undefined = application
    ? state.cars.find((c) => c.id === application.carId)
    : undefined;

  // Form state
  const [sponsorNotes, setSponsorNotes] = useState('');
  const [loanAmount, setLoanAmount] = useState(0);
  const [loanTerm, setLoanTerm] = useState(60);
  const [interestRate, setInterestRate] = useState(4.5);
  const [poNumber, setPoNumber] = useState('');
  const [dnNumber, setDnNumber] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Initialise loan form from application data
  useEffect(() => {
    if (application) {
      setLoanAmount(application.loanAmount || car?.price || 0);
    }
  }, [application, car]);

  // Computed monthly payment for the bank loan form
  const computedMonthly = React.useMemo(() => {
    if (!loanAmount || !loanTerm) return 0;
    const monthlyRate = interestRate / 100 / 12;
    if (monthlyRate === 0) return Math.round(loanAmount / loanTerm);
    const payment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) /
      (Math.pow(1 + monthlyRate, loanTerm) - 1);
    return Math.round(payment);
  }, [loanAmount, loanTerm, interestRate]);

  // -----------------------------------------------------------------------
  // Action helpers
  // -----------------------------------------------------------------------

  const now = () => new Date().toISOString();

  const performAction = async (fn: () => void) => {
    setActionLoading(true);
    // Small delay for perceived feedback
    await new Promise((r) => setTimeout(r, 400));
    fn();
    setActionLoading(false);
  };

  // ---- Dealership Actions ------------------------------------------------

  const handleCustomerAccepts = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'customer_accepted',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'customer_accepted',
        timestamp: now(),
        actor: currentUser!.name,
        note: 'Customer has reviewed and accepted the loan offer.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Good news! The customer has accepted the loan offer. Please proceed with issuing the purchase order.',
        timestamp: now(),
        read: false,
      });
      addNotification({
        id: generateId(),
        message: `Customer accepted loan offer for ${applicationId}`,
        type: 'success',
        timestamp: now(),
        read: false,
        applicationId,
      });
    });

  const handleCustomerRejects = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'customer_rejected',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'customer_rejected',
        timestamp: now(),
        actor: currentUser!.name,
        note: 'Customer has declined the loan offer.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Unfortunately, the customer has declined the loan offer.',
        timestamp: now(),
        read: false,
      });
    });

  const handleTransferDocuments = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'documents_transferred',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'documents_transferred',
        timestamp: now(),
        actor: currentUser!.name,
        note: 'All documents have been transferred to the bank for final processing.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Documents have been transferred to the bank. Please verify and proceed with delivery note.',
        timestamp: now(),
        read: false,
      });
    });

  const handleRequestDeliveryNote = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'delivery_note_requested',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'delivery_note_requested',
        timestamp: now(),
        actor: currentUser!.name,
        note: 'Delivery note has been requested from the bank.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Requesting delivery note. Vehicle is ready for handover to the customer.',
        timestamp: now(),
        read: false,
      });
    });

  const handleConfirmDelivery = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'delivered',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'delivered',
        timestamp: now(),
        actor: currentUser!.name,
        note: 'Vehicle has been delivered to the customer. Transaction complete.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Vehicle has been successfully delivered to the customer. Thank you for the smooth transaction!',
        timestamp: now(),
        read: false,
      });
      addNotification({
        id: generateId(),
        message: `Vehicle delivered for ${applicationId}. Transaction complete!`,
        type: 'success',
        timestamp: now(),
        read: false,
        applicationId,
      });
    });

  // ---- Sponsor Actions ---------------------------------------------------

  const handleSponsorApprove = () =>
    performAction(() => {
      // First set sponsor_approved
      updateApplication(applicationId, {
        status: 'sponsor_approved',
        sponsorNotes: sponsorNotes || 'Application approved by sponsor.',
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'sponsor_approved',
        timestamp: now(),
        actor: currentUser!.name,
        note: sponsorNotes || 'Application approved by sponsor. All documents verified.',
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: 'Application approved by Carly Finance. Forwarding to the bank for loan processing.',
        timestamp: now(),
        read: false,
      });

      // Auto-forward to bank
      setTimeout(() => {
        updateApplication(applicationId, {
          status: 'forwarded_to_bank',
          updatedAt: new Date().toISOString(),
        });
        addTimelineEvent(applicationId, {
          id: generateId(),
          status: 'forwarded_to_bank',
          timestamp: new Date().toISOString(),
          actor: currentUser!.name,
          note: 'Application forwarded to Raya Financing for loan processing.',
        });
        addNotification({
          id: generateId(),
          message: `Application ${applicationId} forwarded to bank for review.`,
          type: 'info',
          timestamp: new Date().toISOString(),
          read: false,
          applicationId,
        });
      }, 600);
    });

  const handleSponsorReject = () =>
    performAction(() => {
      const reason = rejectReason || 'Application does not meet approval criteria.';
      updateApplication(applicationId, {
        status: 'sponsor_rejected',
        sponsorNotes: reason,
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'sponsor_rejected',
        timestamp: now(),
        actor: currentUser!.name,
        note: `Application rejected: ${reason}`,
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: `Application has been rejected by Carly Finance. Reason: ${reason}`,
        timestamp: now(),
        read: false,
      });
    });

  // ---- Bank Actions ------------------------------------------------------

  const handleSendLoanOffer = () =>
    performAction(() => {
      updateApplication(applicationId, {
        status: 'loan_offer_sent',
        loanAmount,
        loanTerm,
        interestRate,
        monthlyPayment: computedMonthly,
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'loan_offer_sent',
        timestamp: now(),
        actor: currentUser!.name,
        note: `Loan offer: ${formatCurrency(loanAmount)} at ${interestRate}% for ${loanTerm} months. Monthly payment ${formatCurrency(computedMonthly)}.`,
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: `We are pleased to offer financing of ${formatCurrency(loanAmount)} at ${interestRate}% over ${loanTerm} months with a monthly payment of ${formatCurrency(computedMonthly)}. Please share with the customer.`,
        timestamp: now(),
        read: false,
      });
      addNotification({
        id: generateId(),
        message: `Loan offer sent for ${applicationId}: ${formatCurrency(loanAmount)} at ${interestRate}%`,
        type: 'success',
        timestamp: now(),
        read: false,
        applicationId,
      });
    });

  const handleIssuePO = () =>
    performAction(() => {
      const po = poNumber.trim() || `PO-${Date.now()}`;
      updateApplication(applicationId, {
        status: 'po_issued',
        poNumber: po,
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'po_issued',
        timestamp: now(),
        actor: currentUser!.name,
        note: `Purchase order ${po} issued.`,
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: `Purchase order ${po} has been issued. Please transfer the required documents.`,
        timestamp: now(),
        read: false,
      });
    });

  const handleIssueDeliveryNote = () =>
    performAction(() => {
      const dn = dnNumber.trim() || `DN-${Date.now()}`;
      updateApplication(applicationId, {
        status: 'delivery_note_issued',
        deliveryNoteNumber: dn,
        updatedAt: now(),
      });
      addTimelineEvent(applicationId, {
        id: generateId(),
        status: 'delivery_note_issued',
        timestamp: now(),
        actor: currentUser!.name,
        note: `Delivery note ${dn} issued. Vehicle cleared for handover.`,
      });
      addMessage(applicationId, {
        id: generateId(),
        senderId: currentUser!.id,
        senderName: currentUser!.name,
        senderRole: currentUser!.role,
        content: `Delivery note ${dn} has been issued. The vehicle is cleared for delivery to the customer.`,
        timestamp: now(),
        read: false,
      });
      addNotification({
        id: generateId(),
        message: `Delivery note issued for ${applicationId}. Vehicle ready for handover.`,
        type: 'success',
        timestamp: now(),
        read: false,
        applicationId,
      });
    });

  // ---- Document verification (bank) -------------------------------------

  const handleVerifyDoc = (docId: string) => {
    if (!application) return;
    const updated = application.documents.map((d) =>
      d.id === docId ? { ...d, status: 'verified' as const } : d
    );
    updateApplication(applicationId, { documents: updated });
  };

  const handleRejectDoc = (docId: string) => {
    if (!application) return;
    const updated = application.documents.map((d) =>
      d.id === docId ? { ...d, status: 'rejected' as const } : d
    );
    updateApplication(applicationId, { documents: updated });
  };

  // -----------------------------------------------------------------------
  // Not-found state
  // -----------------------------------------------------------------------

  if (!application) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
          <AlertCircle size={36} className="text-slate-400" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-800">Application not found</h2>
          <p className="mt-1 text-sm text-slate-500">
            The application &quot;{applicationId}&quot; does not exist or has been removed.
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard/applications')}
          className="btn-primary flex items-center gap-2"
        >
          <ArrowLeft size={16} />
          Back to Applications
        </button>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Waiting-state description
  // -----------------------------------------------------------------------

  function getWaitingMessage(): { party: string; action: string } | null {
    const s = application!.status;
    if (userRole === 'dealership') {
      if (s === 'pending_sponsor_approval') return { party: 'Carly Finance', action: 'review and approve the application' };
      if (s === 'sponsor_approved' || s === 'forwarded_to_bank') return { party: 'Raya Financing', action: 'review and send a loan offer' };
      if (s === 'customer_accepted') return { party: 'Raya Financing', action: 'issue the purchase order' };
      if (s === 'documents_transferred') return { party: 'Raya Financing', action: 'verify documents and issue delivery note' };
      if (s === 'delivery_note_requested') return { party: 'Raya Financing', action: 'issue the delivery note' };
    }
    if (userRole === 'sponsor') {
      if (s === 'draft' || s === 'eligibility_check' || s === 'eligible' || s === 'documents_submitted')
        return { party: 'the dealership', action: 'complete the application and submit for review' };
      if (s === 'forwarded_to_bank' || s === 'loan_offer_sent' || s === 'customer_accepted' || s === 'po_issued' || s === 'documents_transferred' || s === 'delivery_note_requested' || s === 'delivery_note_issued')
        return { party: 'the bank and dealership', action: 'complete the remaining steps' };
    }
    if (userRole === 'bank') {
      if (s === 'draft' || s === 'eligibility_check' || s === 'eligible' || s === 'documents_submitted' || s === 'pending_sponsor_approval' || s === 'sponsor_approved')
        return { party: 'the sponsor', action: 'approve and forward the application' };
      if (s === 'loan_offer_sent') return { party: 'the dealership', action: 'share the offer with the customer' };
      if (s === 'po_issued') return { party: 'the dealership', action: 'transfer documents to the bank' };
      if (s === 'delivery_note_issued') return { party: 'the dealership', action: 'confirm vehicle delivery' };
    }
    return null;
  }

  // -----------------------------------------------------------------------
  // Render helpers
  // -----------------------------------------------------------------------

  const docStatusIcon = (status: string) => {
    if (status === 'verified') return <CheckCircle2 size={16} className="text-emerald-500" />;
    if (status === 'rejected') return <XCircle size={16} className="text-red-500" />;
    return <Clock size={16} className="text-amber-500" />;
  };

  const docStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      verified: 'bg-emerald-50 text-emerald-700',
      rejected: 'bg-red-50 text-red-700',
      pending: 'bg-amber-50 text-amber-700',
    };
    return (
      <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize', map[status] || map.pending)}>
        {docStatusIcon(status)}
        {status}
      </span>
    );
  };

  // -----------------------------------------------------------------------
  // Has actions check
  // -----------------------------------------------------------------------

  const hasActions = (() => {
    const s = application.status;
    if (userRole === 'dealership')
      return ['loan_offer_sent', 'po_issued', 'documents_transferred', 'delivery_note_issued'].includes(s);
    if (userRole === 'sponsor') return s === 'pending_sponsor_approval';
    if (userRole === 'bank')
      return ['forwarded_to_bank', 'customer_accepted', 'delivery_note_requested'].includes(s);
    return false;
  })();

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="animate-fade-in space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard/applications')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900">
              <span className="font-mono tracking-tight">{application.id}</span>
              <StatusBadge status={application.status} />
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              <Calendar size={13} className="mr-1 inline -translate-y-px" />
              Created {formatDate(application.createdAt)}
              <span className="mx-2 text-slate-300">|</span>
              Last updated {formatDateTime(application.updatedAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="card overflow-hidden !p-0">
        <div className="flex items-center justify-between px-2 py-5 md:px-6">
          {STEPS.map((step, idx) => {
            const stepState = getStepState(step, application.status);
            const isLast = idx === STEPS.length - 1;
            return (
              <React.Fragment key={step.label}>
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300',
                      stepState === 'completed' && 'bg-emerald-500 text-white shadow-md shadow-emerald-200',
                      stepState === 'current' && 'bg-brand-600 text-white shadow-md shadow-brand-200 ring-4 ring-brand-100',
                      stepState === 'future' && 'border-2 border-slate-200 bg-white text-slate-400'
                    )}
                  >
                    {stepState === 'completed' ? <CheckCircle2 size={18} /> : step.icon}
                  </div>
                  <span
                    className={cn(
                      'text-center text-[11px] font-semibold leading-tight',
                      stepState === 'completed' && 'text-emerald-700',
                      stepState === 'current' && 'text-brand-700',
                      stepState === 'future' && 'text-slate-400'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {!isLast && (
                  <div className="relative mx-1 hidden h-0.5 flex-1 md:block">
                    <div className="absolute inset-0 rounded-full bg-slate-200" />
                    <div
                      className={cn(
                        'absolute inset-y-0 left-0 rounded-full bg-emerald-400 transition-all duration-500',
                        stepState === 'completed' ? 'w-full' : stepState === 'current' ? 'w-1/2' : 'w-0'
                      )}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Customer Information */}
          <div className="card animate-slide-up">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <User size={20} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Customer Information</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <InfoField icon={<User size={15} />} label="Full Name" value={application.customer.name} />
              <InfoField icon={<Phone size={15} />} label="Phone" value={application.customer.phone} />
              <InfoField icon={<Mail size={15} />} label="Email" value={application.customer.email} />
              <InfoField icon={<Hash size={15} />} label="Iqama Number" value={application.customer.iqamaNumber} />
              <InfoField icon={<MapPin size={15} />} label="Nationality" value={application.customer.nationality} />
              <InfoField icon={<Briefcase size={15} />} label="Employer" value={application.customer.employerName} />
              <InfoField icon={<DollarSign size={15} />} label="Monthly Salary" value={formatCurrency(application.customer.monthlySalary)} />
              <InfoField icon={<MapPin size={15} />} label="Address" value={application.customer.address} className="sm:col-span-2" />
            </div>
          </div>

          {/* Vehicle Information */}
          <div className="card animate-slide-up">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <CarIcon size={20} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Vehicle Information</h2>
            </div>
            {car ? (
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* Car gradient placeholder */}
                <div className="flex h-36 w-full flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 sm:w-48">
                  <CarIcon size={48} className="text-white/30" />
                </div>
                <div className="grid flex-1 grid-cols-2 gap-4 lg:grid-cols-3">
                  <InfoField icon={<CarIcon size={15} />} label="Make" value={car.make} />
                  <InfoField icon={<CarIcon size={15} />} label="Model" value={car.model} />
                  <InfoField icon={<Calendar size={15} />} label="Year" value={String(car.year)} />
                  <InfoField icon={<Eye size={15} />} label="Color" value={car.color} />
                  <InfoField icon={<DollarSign size={15} />} label="Price" value={formatCurrency(car.price)} />
                  <InfoField icon={<Hash size={15} />} label="VIN" value={car.vin} />
                  <InfoField icon={<Truck size={15} />} label="Mileage" value={`${car.mileage.toLocaleString()} km`} />
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Vehicle information not available.</p>
            )}
          </div>

          {/* Loan Details (when they exist) */}
          {application.loanAmount > 0 && application.monthlyPayment > 0 && (
            <div className="card animate-slide-up">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CreditCard size={20} />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Loan Details</h2>
              </div>
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                <LoanStat
                  label="Loan Amount"
                  value={formatCurrency(application.loanAmount)}
                  accent="text-brand-700"
                />
                <LoanStat
                  label="Term"
                  value={`${application.loanTerm} months`}
                  accent="text-slate-800"
                />
                <LoanStat
                  label="Monthly Payment"
                  value={formatCurrency(application.monthlyPayment)}
                  accent="text-emerald-700"
                />
                <LoanStat
                  label="Interest Rate"
                  value={`${application.interestRate}%`}
                  accent="text-amber-700"
                />
              </div>
            </div>
          )}

          {/* Documents Section */}
          <div className="card animate-slide-up">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <FileText size={20} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Documents</h2>
              <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {application.documents.length} file{application.documents.length !== 1 ? 's' : ''}
              </span>
            </div>
            {application.documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents uploaded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {application.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                        <FileText size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{doc.name}</p>
                        <p className="text-[11px] text-slate-400">
                          Uploaded {formatDate(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {docStatusBadge(doc.status)}
                      {/* Bank can verify or reject documents */}
                      {userRole === 'bank' && doc.status !== 'verified' && (
                        <button
                          onClick={() => handleVerifyDoc(doc.id)}
                          className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 transition-colors hover:bg-emerald-100"
                          title="Verify document"
                        >
                          <CheckCircle2 size={14} />
                        </button>
                      )}
                      {userRole === 'bank' && doc.status !== 'rejected' && (
                        <button
                          onClick={() => handleRejectDoc(doc.id)}
                          className="rounded-lg bg-red-50 p-1.5 text-red-600 transition-colors hover:bg-red-100"
                          title="Reject document"
                        >
                          <XCircle size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ============================================================= */}
          {/* Action Section -- role-based                                    */}
          {/* ============================================================= */}

          {hasActions && (
            <div className="card animate-slide-up border-brand-100 ring-1 ring-brand-50">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Send size={20} />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Actions Required</h2>
              </div>

              {/* ---- DEALERSHIP actions ---- */}
              {userRole === 'dealership' && application.status === 'loan_offer_sent' && (
                <div className="space-y-5">
                  <div className="rounded-xl bg-emerald-50/60 p-5">
                    <h3 className="mb-3 text-sm font-semibold text-emerald-800">Loan Offer Details</h3>
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                      <LoanStat label="Amount" value={formatCurrency(application.loanAmount)} accent="text-emerald-700" />
                      <LoanStat label="Term" value={`${application.loanTerm} mo`} accent="text-slate-800" />
                      <LoanStat label="Monthly" value={formatCurrency(application.monthlyPayment)} accent="text-emerald-700" />
                      <LoanStat label="Rate" value={`${application.interestRate}%`} accent="text-amber-700" />
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">
                    Share these loan terms with the customer and record their decision below.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleCustomerAccepts}
                      disabled={actionLoading}
                      className="btn-success flex items-center gap-2"
                    >
                      {actionLoading ? <Spinner /> : <CheckCircle2 size={16} />}
                      Customer Accepts
                    </button>
                    <button
                      onClick={handleCustomerRejects}
                      disabled={actionLoading}
                      className="btn-danger flex items-center gap-2"
                    >
                      {actionLoading ? <Spinner /> : <XCircle size={16} />}
                      Customer Rejects
                    </button>
                  </div>
                </div>
              )}

              {userRole === 'dealership' && application.status === 'po_issued' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-blue-50/60 p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Purchase Order:</strong> {application.poNumber}
                    </p>
                    <p className="mt-1 text-xs text-blue-600">
                      Transfer the original documents to the bank for final processing.
                    </p>
                  </div>
                  <button
                    onClick={handleTransferDocuments}
                    disabled={actionLoading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <Send size={16} />}
                    Transfer Documents to Bank
                  </button>
                </div>
              )}

              {userRole === 'dealership' && application.status === 'documents_transferred' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Documents have been transferred. Request a delivery note from the bank to proceed with vehicle handover.
                  </p>
                  <button
                    onClick={handleRequestDeliveryNote}
                    disabled={actionLoading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <FileCheck size={16} />}
                    Request Delivery Note
                  </button>
                </div>
              )}

              {userRole === 'dealership' && application.status === 'delivery_note_issued' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-green-50/60 p-4">
                    <p className="text-sm text-green-800">
                      <strong>Delivery Note:</strong> {application.deliveryNoteNumber}
                    </p>
                    <p className="mt-1 text-xs text-green-600">
                      Delivery note issued. Confirm vehicle delivery to the customer.
                    </p>
                  </div>
                  <button
                    onClick={handleConfirmDelivery}
                    disabled={actionLoading}
                    className="btn-success flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <Truck size={16} />}
                    Confirm Delivery
                  </button>
                </div>
              )}

              {/* ---- SPONSOR actions ---- */}
              {userRole === 'sponsor' && application.status === 'pending_sponsor_approval' && (
                <div className="space-y-5">
                  {/* Quick summary */}
                  <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Customer</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{application.customer.name}</p>
                      <p className="text-xs text-slate-500">{application.customer.employerName} &middot; {formatCurrency(application.customer.monthlySalary)}/mo</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Vehicle</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {car ? `${car.year} ${car.make} ${car.model}` : 'N/A'}
                      </p>
                      <p className="text-xs text-slate-500">{car ? formatCurrency(car.price) : ''}</p>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Sponsor Notes
                    </label>
                    <textarea
                      value={sponsorNotes}
                      onChange={(e) => setSponsorNotes(e.target.value)}
                      placeholder="Add notes about this application..."
                      rows={3}
                      className="input-field resize-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Rejection Reason <span className="text-slate-400">(if rejecting)</span>
                    </label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason for rejection..."
                      className="input-field"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleSponsorApprove}
                      disabled={actionLoading}
                      className="btn-success flex items-center gap-2"
                    >
                      {actionLoading ? <Spinner /> : <CheckCircle2 size={16} />}
                      Approve Application
                    </button>
                    <button
                      onClick={handleSponsorReject}
                      disabled={actionLoading}
                      className="btn-danger flex items-center gap-2"
                    >
                      {actionLoading ? <Spinner /> : <XCircle size={16} />}
                      Reject Application
                    </button>
                  </div>
                </div>
              )}

              {/* ---- BANK actions ---- */}
              {userRole === 'bank' && application.status === 'forwarded_to_bank' && (
                <div className="space-y-5">
                  {/* Application summary */}
                  <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-5 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Customer</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">{application.customer.name}</p>
                      <p className="text-xs text-slate-500">{formatCurrency(application.customer.monthlySalary)}/mo</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Vehicle</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {car ? `${car.year} ${car.make} ${car.model}` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Requested Amount</p>
                      <p className="mt-1 text-sm font-semibold text-brand-700">{formatCurrency(application.loanAmount)}</p>
                    </div>
                  </div>

                  {/* Loan Offer Form */}
                  <div className="rounded-xl border border-brand-100 bg-brand-50/30 p-5">
                    <h3 className="mb-4 text-sm font-semibold text-brand-800">Prepare Loan Offer</h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Loan Amount (SAR)</label>
                        <input
                          type="number"
                          value={loanAmount}
                          onChange={(e) => setLoanAmount(Number(e.target.value))}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Term (months)</label>
                        <select
                          value={loanTerm}
                          onChange={(e) => setLoanTerm(Number(e.target.value))}
                          className="input-field"
                        >
                          <option value={12}>12 months</option>
                          <option value={24}>24 months</option>
                          <option value={36}>36 months</option>
                          <option value={48}>48 months</option>
                          <option value={60}>60 months</option>
                          <option value={72}>72 months</option>
                          <option value={84}>84 months</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Interest Rate (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={interestRate}
                          onChange={(e) => setInterestRate(Number(e.target.value))}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Monthly Payment</label>
                        <div className="flex h-[46px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-emerald-700">
                          {formatCurrency(computedMonthly)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleSendLoanOffer}
                    disabled={actionLoading || !loanAmount || !computedMonthly}
                    className="btn-success flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <Send size={16} />}
                    Send Loan Offer
                  </button>
                </div>
              )}

              {userRole === 'bank' && application.status === 'customer_accepted' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">
                    The customer has accepted the loan offer. Issue a purchase order to proceed.
                  </p>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      PO Number
                    </label>
                    <input
                      type="text"
                      value={poNumber}
                      onChange={(e) => setPoNumber(e.target.value)}
                      placeholder="e.g. PO-2026-001"
                      className="input-field max-w-xs"
                    />
                  </div>
                  <button
                    onClick={handleIssuePO}
                    disabled={actionLoading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <FileCheck size={16} />}
                    Issue Purchase Order
                  </button>
                </div>
              )}

              {userRole === 'bank' && application.status === 'delivery_note_requested' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-purple-50/60 p-4">
                    <p className="text-sm text-purple-800">
                      Documents have been transferred and verified. Issue a delivery note to authorize vehicle handover.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Delivery Note Number
                    </label>
                    <input
                      type="text"
                      value={dnNumber}
                      onChange={(e) => setDnNumber(e.target.value)}
                      placeholder="e.g. DN-2026-001"
                      className="input-field max-w-xs"
                    />
                  </div>
                  <button
                    onClick={handleIssueDeliveryNote}
                    disabled={actionLoading}
                    className="btn-primary flex items-center gap-2"
                  >
                    {actionLoading ? <Spinner /> : <Truck size={16} />}
                    Issue Delivery Note
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Waiting message when no actions available */}
          {!hasActions && application.status !== 'delivered' && application.status !== 'sponsor_rejected' && application.status !== 'customer_rejected' && application.status !== 'not_eligible' && (() => {
            const waiting = getWaitingMessage();
            if (!waiting) return null;
            return (
              <div className="card animate-slide-up border-slate-200 bg-slate-50/50">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                    <Clock size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Waiting for {waiting.party}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      This application is currently waiting for {waiting.party} to {waiting.action}. You will be notified when there is an update.
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Terminal states */}
          {application.status === 'delivered' && (
            <div className="card animate-slide-up border-emerald-100 bg-emerald-50/40">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-emerald-800">Transaction Complete</h3>
                  <p className="mt-1 text-sm text-emerald-600">
                    The vehicle has been successfully delivered to the customer. This application is complete.
                  </p>
                </div>
              </div>
            </div>
          )}

          {(application.status === 'sponsor_rejected' || application.status === 'customer_rejected' || application.status === 'not_eligible') && (
            <div className="card animate-slide-up border-red-100 bg-red-50/40">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <XCircle size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-red-800">
                    {application.status === 'sponsor_rejected' && 'Application Rejected by Sponsor'}
                    {application.status === 'customer_rejected' && 'Loan Offer Declined by Customer'}
                    {application.status === 'not_eligible' && 'Customer Not Eligible'}
                  </h3>
                  <p className="mt-1 text-sm text-red-600">
                    {application.sponsorNotes && application.status === 'sponsor_rejected' && application.sponsorNotes}
                    {application.status === 'customer_rejected' && 'The customer has declined the loan offer. This application is closed.'}
                    {application.status === 'not_eligible' && 'The customer did not meet the eligibility requirements for financing.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Activity Timeline */}
          <div className="card animate-slide-in-right">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Clock size={20} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Activity</h2>
            </div>
            <Timeline events={application.timeline} currentStatus={application.status} />
          </div>

          {/* Messages Panel */}
          <div className="animate-slide-in-right">
            <Chat applicationId={application.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function InfoField({
  icon,
  label,
  value,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-slate-800 break-words">{value}</p>
      </div>
    </div>
  );
}

function LoanStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className={cn('mt-1 text-lg font-bold', accent)}>{value}</p>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
