import {
  ContextualHelpTopic,
  ContextualHelpTopicId,
  TourDefinition,
  TourId,
} from './tourTypes';

export const TOUR_DEFINITIONS: Record<TourId, TourDefinition> = {
  'buyer-dashboard': {
    id: 'buyer-dashboard',
    roleScope: 'buyer',
    title: 'Buyer Guide',
    steps: [
      {
        id: 'buyer-post-request',
        targetSelector: '[data-tour="consumer-new-request"]',
        requiredTab: 'requests',
        title: 'Post a car request',
        description:
          'Share the car you want, your city, and budget to receive verified offers.',
      },
      {
        id: 'buyer-requests',
        targetSelector: '[data-tour="consumer-nav-requests"]',
        requiredTab: 'requests',
        title: 'Track your requests',
        description:
          'Edit open requests, pause replies, or renew anytime.',
      },
      {
        id: 'buyer-offers',
        targetSelector: '[data-tour="consumer-nav-offers"]',
        requiredTab: 'offers',
        title: 'Compare offers',
        description:
          'Compare prices side by side or suggest new terms before accepting.',
      },
      {
        id: 'buyer-connections',
        targetSelector: '[data-tour="consumer-nav-connections"]',
        requiredTab: 'connections',
        title: 'Meet & inspect safely',
        description:
          'Phone and WhatsApp unlock here once you accept an offer.',
      },
      {
        id: 'buyer-profile',
        targetSelector: '[data-tour="consumer-nav-profile"]',
        requiredTab: 'profile',
        title: 'Your profile & help',
        description:
          'Manage preferences, verification, or replay this guide in Help & Support.',
      },
    ],
  },

  'seller-dashboard': {
    id: 'seller-dashboard',
    roleScope: 'seller',
    title: 'Seller Guide',
    steps: [
      {
        id: 'seller-list-car',
        targetSelector: '[data-tour="consumer-sell-car-btn"]',
        requiredTab: 'requests',
        title: 'List a car to sell',
        description:
          'Share your car specs, asking price, and city to match ready buyers.',
      },
      {
        id: 'seller-requests',
        targetSelector: '[data-tour="consumer-nav-requests"]',
        requiredTab: 'requests',
        title: 'Manage your listings',
        description:
          'Edit details, pause enquiries, or close a listing once sold.',
      },
      {
        id: 'seller-offers',
        targetSelector: '[data-tour="consumer-nav-offers"]',
        requiredTab: 'offers',
        title: 'Review buyer offers',
        description:
          'Compare agent offers, review fees, or propose new terms.',
      },
      {
        id: 'seller-connections',
        targetSelector: '[data-tour="consumer-nav-connections"]',
        requiredTab: 'connections',
        title: 'Unlock buyer contacts',
        description:
          'Accept an offer to unlock phone details and track handover.',
      },
      {
        id: 'seller-profile',
        targetSelector: '[data-tour="consumer-nav-profile"]',
        requiredTab: 'profile',
        title: 'Seller profile & help',
        description:
          'Update your location and contact info, or replay this guide anytime.',
      },
    ],
  },

  'agent-dashboard': {
    id: 'agent-dashboard',
    roleScope: 'agent',
    title: 'Agent Guide',
    steps: [
      {
        id: 'agent-requests-feed',
        targetSelector: '[data-tour="agent-opp-feed"]',
        requiredTab: 'opportunities',
        title: 'Browse live car requests',
        description:
          'Filter live buyer requests and seller listings by city, style, or budget.',
      },
      {
        id: 'agent-offers-tab',
        targetSelector: '[data-tour="agent-nav-offers"]',
        requiredTab: 'my-offers',
        title: 'Send & follow up on offers',
        description:
          'Send offers for free, agree on your fee, and reply fast to counteroffers.',
      },
      {
        id: 'agent-connections-tab',
        targetSelector: '[data-tour="agent-nav-connections"]',
        requiredTab: 'connections',
        title: 'Close deals together',
        description:
          'Accepted offers unlock contact details here so you can arrange viewings.',
      },
      {
        id: 'agent-wallet-tab',
        targetSelector: '[data-tour="agent-nav-wallet"]',
        requiredTab: 'wallet',
        title: 'Credits & plan',
        description:
          'Sending offers is free. Credits only apply when an offer is accepted.',
      },
      {
        id: 'agent-profile-tab',
        targetSelector: '[data-tour="agent-nav-profile"]',
        requiredTab: 'profile',
        title: 'Verification & help',
        description:
          'Update your NRC check, service areas, or replay this guide anytime.',
      },
    ],
  },

  'request-detail': {
    id: 'request-detail',
    title: 'Managing Your Request',
    steps: [
      {
        id: 'req-detail-controls',
        targetSelector: '[data-tour="req-detail-controls"]',
        title: 'Update, pause, or close',
        description:
          'Edit details, pause new offers, renew, or close anytime.',
      },
    ],
  },

  'offers-section': {
    id: 'offers-section',
    title: 'Reviewing Offers',
    steps: [
      {
        id: 'offers-list-step',
        targetSelector:
          '[data-tour="offer-detail-actions"], [data-tour="consumer-offers-list"], [data-tour="agent-offers-list"]',
        title: 'Accept, decline, or suggest terms',
        description:
          'Open any offer to review price and fee, accept, or suggest new terms.',
      },
    ],
  },

  'connections-section': {
    id: 'connections-section',
    title: 'Tracking Your Connection',
    steps: [
      {
        id: 'conn-step',
        targetSelector: '[data-tour="conn-progress-tracker"], [data-tour="connections-list"]',
        title: 'Track from viewing to handover',
        description:
          'Call or WhatsApp your match, update milestones, and mark the deal complete.',
      },
    ],
  },

  'wallet-section': {
    id: 'wallet-section',
    title: 'Wallet & Credits',
    steps: [
      {
        id: 'wallet-balance',
        targetSelector: '[data-tour="wallet-balance-card"]',
        title: 'Check credits & daily allowance',
        description:
          'See remaining credits and your daily connection limit.',
      },
      {
        id: 'wallet-actions',
        targetSelector: '[data-tour="wallet-quick-actions"]',
        title: 'Top up or change plans',
        description:
          'Buy demo credits, switch plans, or view past receipts anytime.',
      },
    ],
  },

  'profile-section': {
    id: 'profile-section',
    title: 'Profile & Settings',
    steps: [
      {
        id: 'profile-menu',
        targetSelector: '[data-tour="profile-nav-list"]',
        title: 'Keep details & ID up to date',
        description:
          'Update your phone, notifications, ID check, or replay your guide.',
      },
    ],
  },

  'notifications-section': {
    id: 'notifications-section',
    title: 'Notifications',
    steps: [
      {
        id: 'notif-filters',
        targetSelector: '[data-tour="notif-filter-tabs"]',
        title: 'Jump straight to updates',
        description:
          'Filter Unread or tap any alert to jump straight to that item.',
      },
    ],
  },

  'opportunity-detail': {
    id: 'opportunity-detail',
    title: 'Request Details',
    steps: [
      {
        id: 'opp-send-offer',
        targetSelector: '[data-tour="opp-submit-offer-btn"]',
        title: 'Put forward a car or buyer',
        description:
          'Check budget and city, then send your price and fee for free.',
      },
    ],
  },

  'public-browse': {
    id: 'public-browse',
    title: 'Browsing Requests',
    steps: [
      {
        id: 'public-filters',
        targetSelector: '[data-tour="public-browse-filters"]',
        title: 'Filter by city & car type',
        description:
          'Filter live requests by city or car style, and save favourites.',
      },
      {
        id: 'public-cards',
        targetSelector: '[data-tour="public-browse-feed"]',
        title: 'Open any request card',
        description:
          'Tap View details to check specs and fee. Sign in as a Business Account to offer.',
      },
    ],
  },
};

export const CONTEXTUAL_HELP_TOPICS: Record<
  ContextualHelpTopicId,
  ContextualHelpTopic
> = {
  'find-car': {
    id: 'find-car',
    title: 'Posting a car request',
    subtitle: 'How finding a car on Zavii works:',
    points: [
      {
        heading: '1. Share what you need',
        detail:
          'Add make, model, years, city, and budget for relevant matches.',
      },
      {
        heading: '2. Add your contact details',
        detail:
          'Add your Zambian number so you get notified when offers arrive.',
      },
      {
        heading: '3. Compare before connecting',
        detail:
          'Your number stays hidden until you accept an offer.',
      },
    ],
  },

  'sell-car': {
    id: 'sell-car',
    title: 'Listing a car for sale',
    subtitle: 'Reach ready buyers through verified agents:',
    points: [
      {
        heading: '1. Add honest car details',
        detail:
          'Share asking price, condition, and city to match serious buyers.',
      },
      {
        heading: '2. Stay private upfront',
        detail:
          'Only specs and city show — your phone unlocks only when you accept.',
      },
      {
        heading: '3. Manage anytime',
        detail:
          'Edit price, pause replies, or close your listing anytime.',
      },
    ],
  },

  'agent-apply': {
    id: 'agent-apply',
    title: 'Creating a Business Account',
    subtitle: 'How Business setup works:',
    points: [
      {
        heading: '1. Sign in with Google',
        detail:
          'Connect Google and add your business phone, city, and trading role.',
      },
      {
        heading: '2. Quick profile setup',
        detail:
          'Pick your service areas and hours so buyers and sellers trust your profile.',
      },
      {
        heading: '3. Send free offers',
        detail:
          'Browsing and sending offers are free — credits only apply on accepted deals.',
      },
    ],
  },

  'admin-dashboard': {
    id: 'admin-dashboard',
    title: 'Admin console guide',
    subtitle: 'Quick overview of marketplace controls:',
    points: [
      {
        heading: 'Users & verification',
        detail:
          'Approve pending agents, check NRC records, or suspend accounts.',
      },
      {
        heading: 'Requests, offers & deals',
        detail:
          'Feature or flag requests and review reported connection issues.',
      },
      {
        heading: 'Payments & settings',
        detail:
          'Review demo payments, plan pricing, and fee guidelines.',
      },
    ],
  },

  general: {
    id: 'general',
    title: 'How Zavii works',
    subtitle: 'A clear way to buy or sell cars in Zambia:',
    points: [
      {
        heading: '1. Post what you need',
        detail:
          'Share the car you want or are selling in under two minutes.',
      },
      {
        heading: '2. Compare verified offers',
        detail:
          'Review prices and fees clearly before sharing phone numbers.',
      },
      {
        heading: '3. Connect & meet safely',
        detail:
          'Accepted offers unlock phone numbers so you can inspect and deal directly.',
      },
    ],
  },
};
