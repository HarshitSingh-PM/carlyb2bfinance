'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Car,
  User,
  ShieldCheck,
  FileUp,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Loader2,
  Upload,
  FileCheck,
  Info,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn, formatCurrency, generateId } from '@/lib/utils';
import { Application, CustomerInfo } from '@/lib/types';
import CarCard from '@/components/car-card';

const steps = [
  { number: 1, label: 'Select Vehicle', icon: Car },
  { number: 2, label: 'Customer Details', icon: User },
  { number: 3, label: 'Check Eligibility', icon: ShieldCheck },
  { number: 4, label: 'Submit Documents', icon: FileUp },
];

const loanTermOptions = [12, 24, 36, 48, 60];

const requiredDocuments = [
  { key: 'nationalId', label: 'National ID Copy', type: 'identity' },
  { key: 'salaryCert', label: 'Salary Certificate', type: 'income' },
  { key: 'bankStatement', label: 'Bank Statement (3 months)', type: 'financial' },
  { key: 'employmentLetter', label: 'Employment Letter', type: 'employment' },
  { key: 'vehicleInspection', label: 'Vehicle Inspection Report', type: 'vehicle' },
];

function calculateMonthlyPayment(amount: number, termMonths: number): number {
  if (termMonths <= 0 || amount <= 0) return 0;
  const rate = 0.045;
  return Math.round((amount * (1 + rate * (termMonths / 12))) / termMonths);
}

export default function NewApplicationPage() {
  const router = useRouter();
  const { state, addApplication, deductWallet } = useApp();
  const { cars, currentUser } = state;

  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 - Vehicle selection
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);

  // Step 2 - Customer details
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: '',
    phone: '',
    iqamaNumber: '',
    email: '',
    dateOfBirth: '',
    employerName: '',
    monthlySalary: 0,
    nationality: '',
    address: '',
  });

  // Step 3 - Eligibility
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState<'eligible' | 'not_eligible' | null>(null);

  // Step 4 - Documents & loan
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, boolean>>({});
  const [loanTerm, setLoanTerm] = useState(60);

  const availableCars = cars.filter((c) => c.status === 'available');
  const selectedCar = cars.find((c) => c.id === selectedCarId);

  const loanAmount = selectedCar?.price || 0;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, loanTerm);

  const isStep2Valid = customer.name.trim() !== '' && customer.phone.trim() !== '' && customer.iqamaNumber.trim() !== '';

  const updateCustomer = (field: keyof CustomerInfo, value: string | number) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckEligibility = () => {
    setEligibilityLoading(true);
    setEligibilityResult(null);

    setTimeout(() => {
      // Deduct SAR 10 from wallet
      deductWallet(10, `Eligibility check - ${customer.name}`, '');

      // 80% chance eligible
      const isEligible = Math.random() < 0.8;
      setEligibilityResult(isEligible ? 'eligible' : 'not_eligible');
      setEligibilityLoading(false);
    }, 2000);
  };

  const toggleDocument = (key: string) => {
    setUploadedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitApplication = () => {
    if (!selectedCar || !currentUser) return;

    const appId = `APP-${generateId().toUpperCase().slice(0, 6)}`;
    const now = new Date().toISOString();

    const newApplication: Application = {
      id: appId,
      carId: selectedCar.id,
      customerId: `cust-${generateId()}`,
      customer,
      dealershipId: currentUser.id,
      status: 'pending_sponsor_approval',
      loanAmount,
      loanTerm,
      monthlyPayment,
      interestRate: 4.5,
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `tl-${generateId()}`,
          status: 'draft',
          timestamp: now,
          actor: currentUser.name,
          note: `Application created for ${customer.name}`,
        },
        {
          id: `tl-${generateId()}`,
          status: 'eligibility_check',
          timestamp: now,
          actor: currentUser.name,
          note: 'Eligibility check initiated. SAR 10 deducted from wallet.',
        },
        {
          id: `tl-${generateId()}`,
          status: 'eligible',
          timestamp: now,
          actor: 'System',
          note: 'Customer meets eligibility criteria for financing.',
        },
        {
          id: `tl-${generateId()}`,
          status: 'documents_submitted',
          timestamp: now,
          actor: currentUser.name,
          note: 'All required documents uploaded and submitted.',
        },
        {
          id: `tl-${generateId()}`,
          status: 'pending_sponsor_approval',
          timestamp: now,
          actor: currentUser.name,
          note: 'Application forwarded for sponsor review.',
        },
      ],
      messages: [
        {
          id: `msg-${generateId()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderRole: currentUser.role,
          content: 'Application submitted for review.',
          timestamp: now,
          read: false,
        },
      ],
      documents: requiredDocuments.map((doc) => ({
        id: `doc-${generateId()}`,
        name: doc.label,
        type: doc.type,
        uploadedAt: now,
        status: 'pending' as const,
      })),
      eligibilityCost: 10,
      sponsorNotes: '',
      bankNotes: '',
      poNumber: '',
      deliveryNoteNumber: '',
    };

    addApplication(newApplication);
    router.push(`/dashboard/applications/${appId}`);
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Step Indicator */}
      <div className="mb-10">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            const isLast = index === steps.length - 1;

            return (
              <div key={step.number} className="flex items-center flex-1 last:flex-initial">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-300',
                      isActive
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-200'
                        : isCompleted
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200'
                          : 'bg-slate-100 text-slate-400'
                    )}
                  >
                    {isCompleted ? <Check size={20} strokeWidth={3} /> : <Icon size={20} />}
                  </div>
                  <span
                    className={cn(
                      'mt-2 text-xs font-medium whitespace-nowrap',
                      isActive
                        ? 'text-brand-700'
                        : isCompleted
                          ? 'text-emerald-600'
                          : 'text-slate-400'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      'mx-3 h-0.5 flex-1 rounded-full transition-colors duration-300',
                      isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 1: Select Vehicle */}
      {currentStep === 1 && (
        <div className="animate-slide-up">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Select a Vehicle</h2>
            <p className="text-sm text-slate-500 mt-1">
              Choose from {availableCars.length} available vehicle{availableCars.length !== 1 ? 's' : ''} in inventory
            </p>
          </div>

          {availableCars.length === 0 ? (
            <div className="card flex flex-col items-center justify-center py-16">
              <Car size={40} className="text-slate-300 mb-3" />
              <p className="text-slate-600 font-medium">No vehicles available</p>
              <p className="text-sm text-slate-400 mt-1">Add vehicles to inventory first</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {availableCars.map((car) => (
                <div
                  key={car.id}
                  onClick={() => setSelectedCarId(car.id)}
                  className={cn(
                    'cursor-pointer rounded-2xl transition-all duration-200',
                    selectedCarId === car.id
                      ? 'ring-2 ring-brand-500 ring-offset-2'
                      : ''
                  )}
                >
                  <CarCard car={car} selected={selectedCarId === car.id} />
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={() => setCurrentStep(2)}
              disabled={!selectedCarId}
              className="btn-primary flex items-center gap-2"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Customer Details */}
      {currentStep === 2 && (
        <div className="animate-slide-up">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Customer Details</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter the customer information for the financing application
            </p>
          </div>

          <div className="card">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={customer.name}
                  onChange={(e) => updateCustomer('name', e.target.value)}
                  placeholder="Enter customer full name"
                  className="input-field"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => updateCustomer('phone', e.target.value)}
                  placeholder="+966 5X XXX XXXX"
                  className="input-field"
                />
              </div>

              {/* Iqama Number */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Iqama Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={customer.iqamaNumber}
                  onChange={(e) => updateCustomer('iqamaNumber', e.target.value)}
                  placeholder="Enter Iqama/ID number"
                  className="input-field"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) => updateCustomer('email', e.target.value)}
                  placeholder="customer@email.com"
                  className="input-field"
                />
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={customer.dateOfBirth}
                  onChange={(e) => updateCustomer('dateOfBirth', e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Employer Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Employer Name
                </label>
                <input
                  type="text"
                  value={customer.employerName}
                  onChange={(e) => updateCustomer('employerName', e.target.value)}
                  placeholder="Enter employer name"
                  className="input-field"
                />
              </div>

              {/* Monthly Salary */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Monthly Salary (SAR)
                </label>
                <input
                  type="number"
                  value={customer.monthlySalary || ''}
                  onChange={(e) => updateCustomer('monthlySalary', Number(e.target.value))}
                  placeholder="0"
                  className="input-field"
                />
              </div>

              {/* Nationality */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Nationality
                </label>
                <input
                  type="text"
                  value={customer.nationality}
                  onChange={(e) => updateCustomer('nationality', e.target.value)}
                  placeholder="Enter nationality"
                  className="input-field"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={customer.address}
                  onChange={(e) => updateCustomer('address', e.target.value)}
                  placeholder="Enter address"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <button
              onClick={() => setCurrentStep(1)}
              className="btn-secondary flex items-center gap-2"
            >
              <ChevronLeft size={18} />
              Back
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              disabled={!isStep2Valid}
              className="btn-primary flex items-center gap-2"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Check Eligibility */}
      {currentStep === 3 && (
        <div className="animate-slide-up">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Check Eligibility</h2>
            <p className="text-sm text-slate-500 mt-1">
              Verify customer eligibility before proceeding with the application
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {/* Vehicle Summary */}
            {selectedCar && (
              <div className="card">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
                    <Car size={18} className="text-blue-600" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-700">Selected Vehicle</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Vehicle</span>
                    <span className="font-medium text-slate-800">
                      {selectedCar.year} {selectedCar.make} {selectedCar.model}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Color</span>
                    <span className="font-medium text-slate-800">{selectedCar.color}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Price</span>
                    <span className="font-semibold text-brand-600">
                      {formatCurrency(selectedCar.price)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Customer Summary */}
            <div className="card">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50">
                  <User size={18} className="text-purple-600" />
                </div>
                <h3 className="text-sm font-semibold text-slate-700">Customer Info</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Name</span>
                  <span className="font-medium text-slate-800">{customer.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Phone</span>
                  <span className="font-medium text-slate-800">{customer.phone}</span>
                </div>
                {customer.employerName && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Employer</span>
                    <span className="font-medium text-slate-800">{customer.employerName}</span>
                  </div>
                )}
                {customer.monthlySalary > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Monthly Salary</span>
                    <span className="font-medium text-slate-800">
                      {formatCurrency(customer.monthlySalary)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Eligibility Check Section */}
          {!eligibilityResult && !eligibilityLoading && (
            <div className="card text-center py-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 mx-auto mb-4">
                <ShieldCheck size={28} className="text-brand-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Ready to Check Eligibility
              </h3>
              <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
                Run an eligibility check to verify the customer qualifies for financing.
                This will check credit score, income verification, and existing obligations.
              </p>
              <button
                onClick={handleCheckEligibility}
                className="btn-primary inline-flex items-center gap-2"
              >
                <ShieldCheck size={18} />
                Check Eligibility (SAR 10.00)
              </button>
              <div className="flex items-center justify-center gap-1.5 mt-4">
                <Info size={14} className="text-slate-400" />
                <p className="text-xs text-slate-400">
                  SAR 10.00 will be deducted from your wallet for this check
                </p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {eligibilityLoading && (
            <div className="card text-center py-10">
              <Loader2 size={40} className="text-brand-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 mb-1">
                Checking Eligibility...
              </h3>
              <p className="text-sm text-slate-500">
                Verifying customer credit score and financial profile
              </p>
            </div>
          )}

          {/* Eligible Result */}
          {eligibilityResult === 'eligible' && (
            <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white mx-auto mb-4 shadow-lg shadow-emerald-200">
                <Check size={32} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-bold text-emerald-800 mb-2">
                Customer is Eligible
              </h3>
              <p className="text-sm text-emerald-700 mb-6 max-w-md mx-auto">
                The customer meets all eligibility criteria for auto financing. You can proceed to submit the required documents.
              </p>
              <button
                onClick={() => setCurrentStep(4)}
                className="btn-success inline-flex items-center gap-2"
              >
                Proceed to Documents
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          {/* Not Eligible Result */}
          {eligibilityResult === 'not_eligible' && (
            <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white mx-auto mb-4 shadow-lg shadow-red-200">
                <X size={32} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-bold text-red-800 mb-2">
                Customer Not Eligible
              </h3>
              <p className="text-sm text-red-700 mb-6 max-w-md mx-auto">
                Unfortunately, the customer does not meet the eligibility criteria at this time. You may try with different customer details.
              </p>
              <button
                onClick={() => {
                  setEligibilityResult(null);
                  setCurrentStep(2);
                }}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <ChevronLeft size={18} />
                Try Another Customer
              </button>
            </div>
          )}

          {/* Navigation (only back when no result) */}
          {!eligibilityResult && !eligibilityLoading && (
            <div className="mt-8 flex justify-start">
              <button
                onClick={() => setCurrentStep(2)}
                className="btn-secondary flex items-center gap-2"
              >
                <ChevronLeft size={18} />
                Back
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Submit Documents */}
      {currentStep === 4 && (
        <div className="animate-slide-up">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Submit Documents</h2>
            <p className="text-sm text-slate-500 mt-1">
              Upload required documents and configure loan details
            </p>
          </div>

          {/* Document Upload Section */}
          <div className="card mb-6">
            <h3 className="text-base font-semibold text-slate-800 mb-4">Required Documents</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {requiredDocuments.map((doc) => {
                const isUploaded = uploadedDocs[doc.key];
                return (
                  <button
                    key={doc.key}
                    onClick={() => toggleDocument(doc.key)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border-2 border-dashed p-4 text-left transition-all duration-200',
                      isUploaded
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors',
                        isUploaded
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-400'
                      )}
                    >
                      {isUploaded ? <FileCheck size={20} /> : <Upload size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'text-sm font-medium',
                          isUploaded ? 'text-emerald-800' : 'text-slate-700'
                        )}
                      >
                        {doc.label}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {isUploaded ? 'Uploaded' : 'Click to upload'}
                      </p>
                    </div>
                    {isUploaded && (
                      <Check size={18} className="text-emerald-500 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loan Details */}
          <div className="card mb-6">
            <h3 className="text-base font-semibold text-slate-800 mb-4">Loan Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Loan Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Loan Amount (SAR)
                </label>
                <input
                  type="text"
                  value={loanAmount.toLocaleString('en-US')}
                  readOnly
                  className="input-field bg-slate-50 cursor-not-allowed"
                />
              </div>

              {/* Loan Term */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Loan Term
                </label>
                <select
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  className="input-field"
                >
                  {loanTermOptions.map((term) => (
                    <option key={term} value={term}>
                      {term} months
                    </option>
                  ))}
                </select>
              </div>

              {/* Monthly Payment */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Est. Monthly Payment
                </label>
                <input
                  type="text"
                  value={formatCurrency(monthlyPayment)}
                  readOnly
                  className="input-field bg-slate-50 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Payment Summary */}
            <div className="mt-5 rounded-xl bg-brand-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-brand-600 uppercase tracking-wider">
                    Total Repayment
                  </p>
                  <p className="text-xl font-bold text-brand-800">
                    {formatCurrency(monthlyPayment * loanTerm)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-brand-600 uppercase tracking-wider">
                    Interest Rate
                  </p>
                  <p className="text-xl font-bold text-brand-800">4.5%</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-brand-600 uppercase tracking-wider">
                    Monthly Payment
                  </p>
                  <p className="text-xl font-bold text-brand-800">
                    {formatCurrency(monthlyPayment)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={() => setCurrentStep(3)}
              className="btn-secondary flex items-center gap-2"
            >
              <ChevronLeft size={18} />
              Back
            </button>
            <button
              onClick={handleSubmitApplication}
              className="btn-primary flex items-center gap-2"
            >
              <FileUp size={18} />
              Submit Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
