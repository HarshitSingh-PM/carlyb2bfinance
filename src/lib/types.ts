export type UserRole = 'dealership' | 'sponsor' | 'bank';

export type User = {
  id: string;
  name: string;
  role: UserRole;
  company: string;
  avatar: string;
};

export type CarStatus = 'available' | 'reserved' | 'sold';

export type Car = {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  vin: string;
  color: string;
  mileage: number;
  images: string[];
  status: CarStatus;
  dealershipId: string;
  createdAt: string;
};

export type ApplicationStatus =
  | 'draft'
  | 'eligibility_check'
  | 'eligible'
  | 'not_eligible'
  | 'documents_submitted'
  | 'pending_sponsor_approval'
  | 'sponsor_approved'
  | 'sponsor_rejected'
  | 'forwarded_to_bank'
  | 'loan_offer_sent'
  | 'customer_accepted'
  | 'customer_rejected'
  | 'po_issued'
  | 'documents_transferred'
  | 'delivery_note_requested'
  | 'delivery_note_issued'
  | 'delivered';

export type CustomerInfo = {
  name: string;
  phone: string;
  iqamaNumber: string;
  email: string;
  dateOfBirth: string;
  employerName: string;
  monthlySalary: number;
  nationality: string;
  address: string;
};

export type TimelineEvent = {
  id: string;
  status: ApplicationStatus;
  timestamp: string;
  actor: string;
  note: string;
};

export type Message = {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  timestamp: string;
  read: boolean;
};

export type Document = {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
};

export type Application = {
  id: string;
  carId: string;
  customerId: string;
  customer: CustomerInfo;
  dealershipId: string;
  status: ApplicationStatus;
  loanAmount: number;
  loanTerm: number;
  monthlyPayment: number;
  interestRate: number;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEvent[];
  messages: Message[];
  documents: Document[];
  eligibilityCost: number;
  sponsorNotes: string;
  bankNotes: string;
  poNumber: string;
  deliveryNoteNumber: string;
};

export type WalletTransaction = {
  id: string;
  type: 'debit' | 'credit';
  amount: number;
  description: string;
  timestamp: string;
  applicationId: string;
};

export type Notification = {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  applicationId: string;
};

export type AppState = {
  currentUser: User | null;
  cars: Car[];
  applications: Application[];
  wallet: {
    balance: number;
    transactions: WalletTransaction[];
  };
  notifications: Notification[];
};
