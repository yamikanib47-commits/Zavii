export type CarCategory = 'all' | 'sedan' | 'hatchback' | 'suv' | 'pickup' | 'other';

export type DetailedVehicleCategory =
  | 'SUVs'
  | 'Saloons'
  | 'Hatchbacks'
  | 'Wagons'
  | 'Pickup Trucks'
  | 'Vans'
  | 'Electric'
  | 'Other';

export type SortOption = 'top-fees' | 'newest' | 'closest';

export type RequestDirection = 'all' | 'buyer' | 'seller';

export type WorkspaceTab =
  | 'opportunities'
  | 'my-offers'
  | 'connections'
  | 'wallet'
  | 'profile';

export type ZambianCity =
  | 'Lusaka'
  | 'Kitwe'
  | 'Ndola'
  | 'Kabwe'
  | 'Livingstone'
  | 'All Zambia';

export type ZambianProvince =
  | 'All Provinces'
  | 'Lusaka Province'
  | 'Copperbelt Province'
  | 'Central Province'
  | 'Southern Province'
  | 'Eastern Province'
  | 'Northern Province'
  | 'Luapula Province'
  | 'North-Western Province'
  | 'Muchinga Province'
  | 'Western Province';

export type SourcingMethod =
  | 'I already have a matching vehicle'
  | 'I can source this vehicle'
  | 'I have a potential seller';

export type RequestLifecycleStatus = 'Active' | 'Paused' | 'Closed' | 'Expired';

export type CommissionPayer = 'Buyer' | 'Seller' | 'Shared / As agreed';

export type NegotiationEntryStatus =
  | 'Pending'
  | 'Accepted'
  | 'Declined'
  | 'Superseded'
  | 'Withdrawn';

export interface NegotiationEntry {
  id: string;
  round: number;
  actor: 'buyer' | 'seller' | 'agent';
  actorName: string;
  submittedAt: string;
  proposedPrice: string;
  proposedCommission: string;
  commissionPayer?: CommissionPayer;
  message?: string;
  status: NegotiationEntryStatus;
}

export interface OpportunityRequest {
  id: string;
  refCode?: string;
  title: string;
  direction: 'buyer' | 'seller';
  status?: RequestLifecycleStatus;
  category: Exclude<CarCategory, 'all'>;
  detailedCategory?: DetailedVehicleCategory;
  make?: string;
  yearMin?: number;
  yearMax?: number;
  province?: Exclude<ZambianProvince, 'All Provinces'>;
  budgetAmount: number;
  budgetDisplay: string;
  feeAmount: number;
  feeDisplay: string;
  termsSummary: string;
  yearLabel: string;
  timeframeDays: number;
  expiresAtLabel?: string;
  approachingExpiry?: boolean;
  verificationScope: string;
  location: Exclude<ZambianCity, 'All Zambia'>;
  area: string;
  distanceKm: number;
  postedHoursAgo: number;
  postedDate?: string;
  offersCount?: number;
  requesterName?: string;
  memberSince?: string;
  requesterPhone?: string;
  negotiableCommission?: boolean;
  note: string;
  specs: {
    transmission: string;
    fuel: string;
    mileage: string;
    colour: string;
  };
}

export interface OpportunityFilters {
  requestType: RequestDirection;
  categories: DetailedVehicleCategory[];
  makes: string[];
  priceMin: number | null;
  priceMax: number | null;
  yearFrom: number | null;
  yearTo: number | null;
  province: ZambianProvince;
  city: string;
  maxDistanceKm: number | null;
  minCommission: number | null;
}

export type OfferStatus =
  | 'Pending'
  | 'Counteroffer Received'
  | 'Counteroffer Sent'
  | 'Accepted'
  | 'Declined'
  | 'Expired'
  | 'Withdrawn';

export interface AgentOffer {
  id: string;
  refCode?: string;
  requestId: string;
  requestRefCode?: string;
  requestTitle: string;
  direction: 'buyer' | 'seller';
  location: string;
  sourcingMethod?: SourcingMethod;
  proposedPrice?: string;
  proposedVehicleOrPlan: string;
  proposedFee: string;
  commissionPayer?: CommissionPayer;
  message?: string;
  requesterName?: string;
  requesterPhone?: string;
  status: OfferStatus;
  awaitingActionFrom?: 'requester' | 'agent';
  submittedAt: string;
  negotiationHistory?: NegotiationEntry[];
}

export type ConnectionMilestone =
  | 'Connected'
  | 'Contacted'
  | 'Meeting Arranged'
  | 'Negotiation'
  | 'Completed';

export interface AgentConnection {
  id: string;
  refCode: string;
  title: string;
  direction: 'buyer' | 'seller';
  partyName: string;
  partyMemberSince?: string;
  phone: string;
  location: string;
  agreedPrice?: string;
  agreedFee: string;
  vehicleSummary?: string;
  milestone: ConnectionMilestone;
  vehicleStatus?: 'In progress' | 'Vehicle transaction completed' | 'Cancelled';
  confirmationState: 'Mutually confirmed' | 'Awaiting confirmation' | 'Self-reported';
  createdAt: string;
  cancelled?: boolean;
  issueReported?: string;
}

export interface SearchCriteria {
  location: ZambianCity;
  vehicle: string;
  budget: string;
  requestType: RequestDirection;
}

export type UserRole = 'buyer' | 'seller' | 'agent';

export type UserInterest = 'buyer' | 'seller' | 'agent';

export type AgentApprovalStatus = 'none' | 'pending' | 'approved';

export type AccountRestrictionStatus =
  | 'active'
  | 'unverified'
  | 'restricted'
  | 'suspended';

export type PhoneVerificationStatus =
  | 'not_added'
  | 'pending_verification'
  | 'verified';

export type PhoneTransferStatus =
  | 'none'
  | 'pending_transfer_review'
  | 'recovery_requested'
  | 'incoming_request'
  | 'approved'
  | 'rejected'
  | 'reported';

export interface AuthSession {
  isAuthenticated: boolean;
  role: UserRole;
  interests?: UserInterest[];
  authProvider?: 'email' | 'google';
  emailVerified?: boolean;
  isNewUser?: boolean;
  fullName: string;
  phone: string;
  phoneVerificationStatus?: PhoneVerificationStatus;
  phoneUpdatedAt?: string;
  phoneTransferStatus?: PhoneTransferStatus;
  pendingPhoneCandidate?: string;
  city: Exclude<ZambianCity, 'All Zambia'>;
  preferredContact: 'WhatsApp' | 'Phone call';
  email?: string;
  businessName?: string;
  agentStatus: AgentApprovalStatus;
  accountStatus?: AccountRestrictionStatus;
  restrictionReason?: string;
  profileCompleted: boolean;
}

export interface BuyerRequestDraft {
  makeModel: string;
  category: Exclude<CarCategory, 'all'>;
  yearFrom: string;
  transmission: 'Automatic' | 'Manual' | 'Either';
  fuel: 'Petrol' | 'Diesel' | 'Hybrid / Electric' | 'Any';
  budgetAmount: string;
  city: Exclude<ZambianCity, 'All Zambia'>;
  timeframeDays: string;
  colourPreference: string;
  mileagePreference: string;
  notes: string;
  fullName: string;
  phoneDigits: string;
  preferredContact: 'WhatsApp' | 'Phone call';
  googleEmail?: string;
  authProvider?: 'email' | 'google';
}

export interface SellerRequestDraft {
  makeModel: string;
  year: string;
  mileage: string;
  transmission: 'Automatic' | 'Manual';
  fuel: 'Petrol' | 'Diesel' | 'Hybrid / Electric';
  askingPrice: string;
  priceFlexibility: 'Negotiable' | 'Firm' | 'Open to offers';
  city: Exclude<ZambianCity, 'All Zambia'>;
  area: string;
  photos: string[];
  ownershipStatus: 'owner' | 'authorised' | 'helping';
  notes: string;
  fullName: string;
  phoneDigits: string;
  preferredContact: 'WhatsApp' | 'Phone call';
  googleEmail?: string;
  authProvider?: 'email' | 'google';
}

export type ConsumerOfferStatus =
  | 'New'
  | 'Pending'
  | 'Counteroffer Received'
  | 'Counteroffer Sent'
  | 'Shortlisted'
  | 'Accepted'
  | 'Declined'
  | 'Withdrawn'
  | 'Expired';

export interface ConsumerOffer {
  id: string;
  refCode?: string;
  requestId: string;
  requestTitle?: string;
  agentName: string;
  agentBadge: string;
  location: string;
  title: string;
  summary: string;
  vehicleOrPlanPrice: string;
  proposedFee: string;
  commissionPayer?: CommissionPayer;
  terms: string;
  timeline: string;
  submittedAt?: string;
  sourcingMethod?: SourcingMethod;
  isExample?: boolean;
  direction: 'buyer' | 'seller';
  status: ConsumerOfferStatus;
  awaitingActionFrom?: 'requester' | 'agent';
  agentPhone: string;
  negotiationHistory?: NegotiationEntry[];
}

export interface ConsumerRequest {
  id: string;
  refCode?: string;
  direction: 'buyer' | 'seller';
  title: string;
  summary: string;
  budgetOrPrice: string;
  location: Exclude<ZambianCity, 'All Zambia'>;
  status: RequestLifecycleStatus;
  statusSubLabel?: string;
  createdAt: string;
  updatedAt?: string;
  makeModel: string;
  category: Exclude<CarCategory, 'all'>;
  yearFrom: string;
  transmission: 'Automatic' | 'Manual' | 'Either';
  fuel: 'Petrol' | 'Diesel' | 'Hybrid / Electric' | 'Any';
  mileage: string;
  colour: string;
  area: string;
  priceFlexibility?: 'Negotiable' | 'Firm' | 'Open to offers';
  condition?: 'Excellent' | 'Good' | 'Fair';
  timeframeDays: number;
  remainingHours: number;
  expiresAtLabel: string;
  approachingExpiry?: boolean;
  notes: string;
  linkedOpportunityId?: string;
}

export type ContextualAuthReason =
  | 'view-offers'
  | 'accept-offer'
  | 'agent-opportunities'
  | 'login';

export type ProfileSectionId =
  | 'overview'
  | 'personal'
  | 'contact'
  | 'buyer-preferences'
  | 'seller-profile'
  | 'agent-professional'
  | 'agent-specialisations'
  | 'verification'
  | 'wallet'
  | 'notifications'
  | 'security'
  | 'help'
  | 'legal'
  | 'account';

export type VerificationStatus =
  | 'Not started'
  | 'Submitted'
  | 'Under review'
  | 'Verified'
  | 'Rejected'
  | 'Action required';

export interface NotificationSettings {
  marketplace: {
    newOffers: boolean;
    offerAcceptance: boolean;
    offerRejection: boolean;
    requestUpdates: boolean;
    connectionUpdates: boolean;
  };
  connections: {
    contactReminders: boolean;
    meetingReminders: boolean;
    progressConfirmations: boolean;
    disputeUpdates: boolean;
  };
  account: {
    loginAlerts: boolean;
    verificationUpdates: boolean;
    subscriptionRenewals: boolean;
    paymentConfirmations: boolean;
    promotionalUpdates: boolean;
  };
  channels: {
    inApp: boolean;
    email: boolean;
    whatsappSms: boolean;
  };
}

export interface ProfileStateData {
  displayName: string;
  avatarUrl: string | null;
  province: string;
  language: 'English' | 'Bemba' | 'Nyanja';
  altPhone: string;
  phoneStatus: VerificationStatus;
  phoneVerificationStatus: PhoneVerificationStatus;
  phoneUpdatedAt?: string;
  phoneTransferStatus: PhoneTransferStatus;
  pendingPhoneCandidate?: string;
  incomingTransferPhone?: string;
  incomingTransferRequestedAt?: string;
  recoveryCaseRef?: string;
  emailStatus: VerificationStatus;
  preferredContact: 'WhatsApp' | 'Phone call' | 'SMS';
  createdAt: string;
  // Buyer preferences
  buyerBrands: string[];
  buyerTypes: string[];
  buyerLocations: Exclude<ZambianCity, 'All Zambia'>[];
  buyerBudgetRange: string;
  // Seller info
  sellerType: 'owner' | 'authorised' | 'helping';
  // Agent professional info
  businessName: string;
  businessType: 'Independent agent' | 'Dealership' | 'Vehicle supplier';
  yearsExperience: string;
  professionalBio: string;
  dealershipInfo: string;
  agentBrands: string[];
  agentCategories: string[];
  agentVehicleTypes: string[];
  serviceAreas: string[];
  publicFields: {
    showBusinessName: boolean;
    showDescription: boolean;
    showExperience: boolean;
    showServiceAreas: boolean;
    showDirectPhone: boolean;
  };
  // Verification statuses
  idVerificationStatus: VerificationStatus;
  idDocumentLabel: string;
  businessVerificationStatus: VerificationStatus;
  businessDocumentLabel: string;
  // Security & Privacy
  biometricLogin: boolean;
  profileVisibility: 'Visible to verified matches' | 'Private';
  notifications: NotificationSettings;
}

export interface WalletTransaction {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: 'Completed' | 'Active';
}

export type NotificationCategory =
  | 'requests'
  | 'offers'
  | 'connections'
  | 'wallet'
  | 'account';

export type NotificationTone = 'neutral' | 'positive' | 'warning' | 'danger';

export type NotificationEventType =
  | 'new_offer_received'
  | 'request_expiring'
  | 'request_expired'
  | 'request_paused_or_closed'
  | 'offer_received'
  | 'counteroffer_received'
  | 'counteroffer_accepted'
  | 'offer_declined'
  | 'offer_withdrawn'
  | 'connection_created'
  | 'connection_progress'
  | 'viewing_coordination'
  | 'transaction_completed'
  | 'connection_cancelled'
  | 'report_dispute_update'
  | 'credits_purchased'
  | 'payment_successful'
  | 'payment_pending'
  | 'payment_failed'
  | 'membership_activated'
  | 'membership_expiring'
  | 'verification_update'
  | 'phone_transfer_request'
  | 'security_alert'
  | 'platform_announcement';

export interface NotificationDestination {
  workspace: 'consumer' | 'agent' | 'any';
  targetTab:
    | 'requests'
    | 'offers'
    | 'connections'
    | 'profile'
    | 'opportunities'
    | 'my-offers'
    | 'wallet';
  targetId?: string;
  walletSubView?:
    | 'overview'
    | 'plans'
    | 'manage-plan'
    | 'buy-credits'
    | 'history'
    | 'tx-detail'
    | 'ledger';
  profileSection?: ProfileSectionId;
  unavailableReason?: string;
}

export interface ZaviiNotification {
  id: string;
  roles: UserRole[];
  category: NotificationCategory;
  eventType: NotificationEventType;
  title: string;
  description: string;
  timeLabel: string;
  dateGroup: 'Today' | 'Yesterday' | 'Earlier';
  isRead: boolean;
  dismissed?: boolean;
  tone: NotificationTone;
  statusLabel?: string;
  actionLabel?: string;
  destination?: NotificationDestination;
}



