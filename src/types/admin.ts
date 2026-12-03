export type AdminSectionId =
  | 'dashboard'
  | 'users'
  | 'opportunities'
  | 'offers'
  | 'connections'
  | 'wallet-payments'
  | 'memberships'
  | 'commissions'
  | 'reports'
  | 'content'
  | 'settings'
  | 'account';

export type DateRangePreset = '7d' | '30d' | '90d';

export type AdminUserAccountType =
  | 'Buyer'
  | 'Seller'
  | 'Dealer'
  | 'Independent Agent';

export type AdminUserStatus = 'Active' | 'Pending Verification' | 'Suspended';

export interface AdminUserRecord {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  email: string;
  accountType: AdminUserAccountType;
  businessName?: string;
  city: string;
  province: string;
  registrationDate: string;
  status: AdminUserStatus;
  verificationLevel: 'Verified' | 'Pending' | 'Unverified';
  nrcNumber?: string;
  requestsCount: number;
  offersCount: number;
  connectionsCount: number;
  lastActive: string;
}

export type AdminOpportunityStatus = 'Active' | 'Featured' | 'Flagged' | 'Closed';

export interface AdminOpportunityRecord {
  id: string;
  refCode: string;
  title: string;
  requestType: 'Cars Wanted' | 'Cars for Sale';
  make: string;
  model: string;
  yearLabel: string;
  budgetOrPriceZmw: number;
  budgetOrPriceDisplay: string;
  suggestedCommissionZmw: number;
  suggestedCommissionDisplay: string;
  location: string;
  province: string;
  requesterName: string;
  requesterId: string;
  submittedAt: string;
  offersCount: number;
  status: AdminOpportunityStatus;
  flagReason?: string;
  specsSummary: string;
}

export type AdminOfferStatus = 'Pending' | 'Accepted' | 'Declined' | 'Withdrawn';

export interface AdminOfferRecord {
  id: string;
  refCode: string;
  opportunityId: string;
  opportunityTitle: string;
  requestType: 'Cars Wanted' | 'Cars for Sale';
  requesterName: string;
  agentName: string;
  agentType: 'Dealer' | 'Independent Agent';
  proposedPriceZmw: number;
  proposedPriceDisplay: string;
  proposedCommissionZmw: number;
  proposedCommissionDisplay: string;
  location: string;
  submittedAt: string;
  status: AdminOfferStatus;
  note: string;
}

export type AdminConnectionStatus =
  | 'Active'
  | 'Completed'
  | 'Cancelled'
  | 'Unresolved';

export interface AdminConnectionRecord {
  id: string;
  refCode: string;
  vehicleTitle: string;
  requestType: 'Cars Wanted' | 'Cars for Sale';
  counterpartyName: string;
  agentName: string;
  agreedPriceZmw: number;
  agreedPriceDisplay: string;
  agreedCommissionZmw: number;
  agreedCommissionDisplay: string;
  milestone:
    | 'Connected'
    | 'Contacted'
    | 'Meeting Arranged'
    | 'Negotiation'
    | 'Completed';
  status: AdminConnectionStatus;
  location: string;
  createdAt: string;
  issueNote?: string;
}

export type AdminPaymentStatus = 'Successful' | 'Pending' | 'Failed' | 'Refunded';

export interface AdminPaymentRecord {
  id: string;
  refNumber: string;
  userName: string;
  userRole: AdminUserAccountType;
  category: 'Membership' | 'Credit Top-Up' | 'Refund';
  itemDetail: string;
  amountZmw: number;
  paymentMethod: 'MTN MoMo' | 'Airtel Money' | 'Zamtel Kwacha' | 'Visa / Card';
  dateTime: string;
  status: AdminPaymentStatus;
}

export interface AdminMembershipPlan {
  id: string;
  name: string;
  audience: string;
  priceZmw: number;
  billingCycle: 'Trial' | '7 days' | '14 days' | '30 days';
  dailyConnectionLimit: number;
  activeSubscribers: number;
  status: 'Active' | 'Paused';
}

export interface AdminSubscriberRecord {
  id: string;
  userName: string;
  accountType: 'Dealer' | 'Independent Agent';
  city: string;
  planName: string;
  startedAt: string;
  expiresAt: string;
  connectionsUsedToday: number;
  dailyLimit: number;
  status: 'Active' | 'Expiring Soon' | 'Expired' | 'Cancelled';
}

export interface CommissionNegotiationStep {
  actor: string;
  role: string;
  amountZmw: number;
  note: string;
  timestamp: string;
}

export interface AdminCommissionCase {
  id: string;
  refCode: string;
  vehicleTitle: string;
  agentName: string;
  counterpartyName: string;
  vehiclePriceDisplay: string;
  suggestedCommissionZmw: number;
  proposedCommissionZmw: number;
  agreedCommissionZmw: number | null;
  status: 'Agreed' | 'Negotiating' | 'Issue Reported';
  updatedAt: string;
  issueNote?: string;
  history: CommissionNegotiationStep[];
}

export type AdminReportStatus =
  | 'Open'
  | 'Investigating'
  | 'Resolved'
  | 'Dismissed';

export interface AdminModerationReport {
  id: string;
  refCode: string;
  targetType: 'User' | 'Opportunity' | 'Commission';
  targetId: string;
  targetName: string;
  reportedBy: string;
  reason: string;
  severity: 'High' | 'Medium' | 'Low';
  submittedAt: string;
  status: AdminReportStatus;
  details: string;
  actionTaken?: string;
}

export interface AdminActivityEvent {
  id: string;
  category:
    | 'user'
    | 'opportunity'
    | 'offer'
    | 'connection'
    | 'payment'
    | 'report';
  title: string;
  detail: string;
  timestamp: string;
  statusLabel: string;
  tone: 'mint' | 'navy' | 'amber' | 'red' | 'neutral';
  section: AdminSectionId;
}

export interface ActivitySeriesPoint {
  label: string;
  requests: number;
  offers: number;
  connections: number;
  revenueZmw: number;
}

export interface AdminPlatformSettings {
  dailyFreeConnections: number;
  defaultPaidDailyLimit: number;
  maxActiveOffersPerAgent: number;
  suggestedCommissionMinPct: number;
  suggestedCommissionMaxPct: number;
  minimumCommissionFloorZmw: number;
  autoFlagPriceAnomalyPct: number;
  vehicleCategories: string[];
  vehicleMakes: string[];
  provinces: string[];
  announcementEnabled: boolean;
  announcementTitle: string;
  announcementMessage: string;
  announcementAudience: 'All Users' | 'Dealers & Agents' | 'Buyers & Sellers';
}
