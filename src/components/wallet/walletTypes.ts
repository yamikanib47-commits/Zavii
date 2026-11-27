export type SubscriptionPlanId = 'free' | 'weekly' | 'biweekly' | 'monthly';

export type SubscriptionStatus =
  | 'Active'
  | 'Expiring Soon'
  | 'Expired'
  | 'Cancelled';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  priceZmw: number;
  durationLabel: string;
  dailyAllowance: number;
  autoRenew: boolean;
  renewalTerms: string;
  features: string[];
  isSample?: boolean;
}

export interface SubscriptionState {
  planId: SubscriptionPlanId;
  status: SubscriptionStatus;
  startDate: string;
  nextRenewalDate: string;
  usedToday: number;
  cancelReason?: string;
}

export type TxCategory =
  | 'Subscription'
  | 'Credit Purchase'
  | 'Credit Usage'
  | 'Promotional'
  | 'Refund / Reversal';

export type TxStatus =
  | 'Successful'
  | 'Pending'
  | 'Failed'
  | 'Reversed'
  | 'Refunded';

export interface WalletTx {
  id: string;
  refNumber: string;
  receiptNumber?: string;
  description: string;
  type: TxCategory;
  dateTime: string;
  amountDisplay: string;
  amountZmw: number;
  status: TxStatus;
  paymentMethod: string;
  itemDetail: string;
  connectionId?: string;
  connectionRef?: string;
}

export interface CreditLedgerItem {
  id: string;
  timestamp: string;
  activity: string;
  category: 'purchased' | 'promotional' | 'consumed' | 'reversed';
  change: number;
  balanceAfter: number;
  connectionId?: string;
  connectionRef?: string;
  note?: string;
}

export interface CreditPackage {
  id: string;
  credits: number;
  priceZmw: number;
  promoCredits: number;
  label: string;
}

export const INITIAL_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free / Trial Access',
    priceZmw: 0,
    durationLabel: 'Trial',
    dailyAllowance: 0,
    autoRenew: false,
    renewalTerms: 'No renewal · upgrade anytime',
    features: [
      'Explore live platform layout',
      'Limited preview of requests',
      'No paid connection allowance',
    ],
    isSample: true,
  },
  {
    id: 'weekly',
    name: 'Weekly Agent Plan',
    priceZmw: 25,
    durationLabel: '7 days',
    dailyAllowance: 3,
    autoRenew: true,
    renewalTerms: 'Auto-renews every 7 days',
    features: [
      'Access to relevant opportunities',
      'Up to 3 connections per day (example)',
      'Standard agent profile visibility',
      'Basic support',
    ],
    isSample: true,
  },
  {
    id: 'biweekly',
    name: 'Biweekly Agent Plan',
    priceZmw: 45,
    durationLabel: '14 days',
    dailyAllowance: 5,
    autoRenew: true,
    renewalTerms: 'Auto-renews every 14 days',
    features: [
      'Longer access between renewals',
      'Up to 5 connections per day (example)',
      'Priority listing visibility',
      'Enhanced support',
    ],
    isSample: true,
  },
  {
    id: 'monthly',
    name: 'Monthly Agent Plan',
    priceZmw: 85,
    durationLabel: '30 days',
    dailyAllowance: 8,
    autoRenew: true,
    renewalTerms: 'Auto-renews every 30 days',
    features: [
      'Full monthly access across Zambia',
      'Up to 8 connections per day (example)',
      'Priority listing & early alerts',
      'Enhanced priority support',
    ],
    isSample: true,
  },
];

export const CREDIT_PACKAGES: CreditPackage[] = [
  {
    id: 'pack-1',
    credits: 1,
    priceZmw: 5,
    promoCredits: 0,
    label: '1 connection credit',
  },
  {
    id: 'pack-5',
    credits: 5,
    priceZmw: 25,
    promoCredits: 0,
    label: '5 connection credits',
  },
  {
    id: 'pack-10',
    credits: 10,
    priceZmw: 50,
    promoCredits: 1,
    label: '10 connection credits',
  },
];

export const INITIAL_WALLET_TRANSACTIONS: WalletTx[] = [
  {
    id: 'wtx-1',
    refNumber: 'ZAV-TX-88412',
    receiptNumber: 'RCT-2026-0412',
    description: 'Weekly subscription renewal',
    type: 'Subscription',
    dateTime: 'Today, 08:15',
    amountDisplay: '-K25',
    amountZmw: 25,
    status: 'Successful',
    paymentMethod: 'MTN Mobile Money',
    itemDetail: 'Weekly Agent Plan (7 days)',
  },
  {
    id: 'wtx-2',
    refNumber: 'ZAV-TX-88390',
    receiptNumber: 'RCT-2026-0408',
    description: 'Connection credit purchase',
    type: 'Credit Purchase',
    dateTime: '25 Nov, 14:20',
    amountDisplay: '+5 credits',
    amountZmw: 25,
    status: 'Successful',
    paymentMethod: 'Airtel Money',
    itemDetail: '5 connection credits (K25)',
  },
  {
    id: 'wtx-3',
    refNumber: 'ZAV-LSK-1042',
    description: 'Connection credit used',
    type: 'Credit Usage',
    dateTime: '25 Nov, 09:40',
    amountDisplay: '-1 credit',
    amountZmw: 0,
    status: 'Successful',
    paymentMethod: 'Connection ledger',
    itemDetail: 'Toyota Harrier wanted · Mwamba C.',
    connectionId: 'conn-1',
    connectionRef: 'ZAV-LSK-1042',
  },
  {
    id: 'wtx-4',
    refNumber: 'ZAV-PRM-0194',
    description: 'Promotional credit received',
    type: 'Promotional',
    dateTime: '22 Nov, 11:05',
    amountDisplay: '+2 credits',
    amountZmw: 0,
    status: 'Successful',
    paymentMethod: 'Platform reward',
    itemDetail: 'Promotional bonus · expires in 14 days',
  },
  {
    id: 'wtx-5',
    refNumber: 'ZAV-TX-88104',
    description: 'Subscription payment failed',
    type: 'Subscription',
    dateTime: '18 Nov, 09:00',
    amountDisplay: 'K25',
    amountZmw: 0,
    status: 'Failed',
    paymentMethod: 'MTN Mobile Money',
    itemDetail: 'Weekly Agent Plan renewal attempt',
  },
  {
    id: 'wtx-6',
    refNumber: 'ZAV-REV-0082',
    receiptNumber: 'RCT-2026-0388',
    description: 'Connection credit reversed',
    type: 'Refund / Reversal',
    dateTime: '15 Nov, 16:30',
    amountDisplay: '+1 credit',
    amountZmw: 0,
    status: 'Reversed',
    paymentMethod: 'Credit reversal',
    itemDetail: 'Cancelled introduction · #ZAV-LSK-0988',
  },
];

export const INITIAL_CREDIT_LEDGER: CreditLedgerItem[] = [
  {
    id: 'led-5',
    timestamp: 'Today, 09:10',
    activity: 'Credit purchase',
    category: 'purchased',
    change: 1,
    balanceAfter: 8,
    note: 'Top-up · #ZAV-TX-88401',
  },
  {
    id: 'led-4',
    timestamp: '25 Nov, 14:20',
    activity: 'Credit purchase',
    category: 'purchased',
    change: 5,
    balanceAfter: 7,
    note: '5 credits · #ZAV-TX-88390',
  },
  {
    id: 'led-3',
    timestamp: '25 Nov, 09:40',
    activity: 'Connection accepted',
    category: 'consumed',
    change: -1,
    balanceAfter: 2,
    connectionId: 'conn-1',
    connectionRef: 'ZAV-LSK-1042',
    note: 'Toyota Harrier wanted',
  },
  {
    id: 'led-2',
    timestamp: '22 Nov, 11:05',
    activity: 'Promotional reward',
    category: 'promotional',
    change: 2,
    balanceAfter: 3,
    note: 'Expires in 14 days',
  },
  {
    id: 'led-1',
    timestamp: '15 Nov, 16:30',
    activity: 'Connection reversed',
    category: 'reversed',
    change: 1,
    balanceAfter: 1,
    note: 'Reversed intro #ZAV-LSK-0988',
  },
];
