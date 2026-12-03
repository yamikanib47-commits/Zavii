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
          'Tell dealers and agents the car you want, your city, and your budget. Verified agents send offers straight to you.',
      },
      {
        id: 'buyer-requests',
        targetSelector: '[data-tour="consumer-nav-requests"]',
        requiredTab: 'requests',
        title: 'Track your requests',
        description:
          'View open requests, update your details, pause replies, or renew a request if you need more time.',
      },
      {
        id: 'buyer-offers',
        targetSelector: '[data-tour="consumer-nav-offers"]',
        requiredTab: 'offers',
        title: 'Compare offers',
        description:
          'Review cars put forward for you, compare prices side by side, or suggest new terms before accepting.',
      },
      {
        id: 'buyer-connections',
        targetSelector: '[data-tour="consumer-nav-connections"]',
        requiredTab: 'connections',
        title: 'Meet & inspect safely',
        description:
          'Once you accept an offer, phone and WhatsApp details unlock here so you can arrange a viewing.',
      },
      {
        id: 'buyer-profile',
        targetSelector: '[data-tour="consumer-nav-profile"]',
        requiredTab: 'profile',
        title: 'Your profile & help',
        description:
          'Update your preferences, verify your account, or replay this guide anytime under Help & Support.',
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
          'Share your car details, asking price, and city so verified dealers and agents can bring ready buyers.',
      },
      {
        id: 'seller-requests',
        targetSelector: '[data-tour="consumer-nav-requests"]',
        requiredTab: 'requests',
        title: 'Manage your listings',
        description:
          'Edit your car details, pause enquiries when you are busy, or close a listing once your car is sold.',
      },
      {
        id: 'seller-offers',
        targetSelector: '[data-tour="consumer-nav-offers"]',
        requiredTab: 'offers',
        title: 'Review buyer offers',
        description:
          'Check offers sent by dealers and agents, review the fee terms, or suggest a different price.',
      },
      {
        id: 'seller-connections',
        targetSelector: '[data-tour="consumer-nav-connections"]',
        requiredTab: 'connections',
        title: 'Unlock buyer contacts',
        description:
          'Accept an offer to reveal phone and WhatsApp details and track viewing to handover in one place.',
      },
      {
        id: 'seller-profile',
        targetSelector: '[data-tour="consumer-nav-profile"]',
        requiredTab: 'profile',
        title: 'Seller profile & help',
        description:
          'Keep your seller location and contact info current, or replay this walkthrough under Help & Support.',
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
          'See verified buyers looking for cars and owners ready to sell. Filter by city, car type, or budget.',
      },
      {
        id: 'agent-offers-tab',
        targetSelector: '[data-tour="agent-nav-offers"]',
        requiredTab: 'my-offers',
        title: 'Send & follow up on offers',
        description:
          'Put forward a car or buyer for free, agree on your fee, and respond quickly if terms change.',
      },
      {
        id: 'agent-connections-tab',
        targetSelector: '[data-tour="agent-nav-connections"]',
        requiredTab: 'connections',
        title: 'Close deals together',
        description:
          'When an offer is accepted, contact details unlock here so you can coordinate viewings and handover.',
      },
      {
        id: 'agent-wallet-tab',
        targetSelector: '[data-tour="agent-nav-wallet"]',
        requiredTab: 'wallet',
        title: 'Credits & plan',
        description:
          'Sending offers is always free. Keep credits and an active plan ready to unlock contacts on accepted deals.',
      },
      {
        id: 'agent-profile-tab',
        targetSelector: '[data-tour="agent-nav-profile"]',
        requiredTab: 'profile',
        title: 'Verification & help',
        description:
          'Manage your NRC verification, service cities, and replay this tour anytime in Help & Support.',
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
          'Edit your details anytime, pause new offers temporarily, renew an expired request, or close it when done.',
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
          'Open any offer to see the price, fee, and timeline. You can accept to unlock contacts or suggest new terms first.',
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
          'Call or WhatsApp your match directly, update milestones as you go, and mark the deal complete when finished.',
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
          'See how many credits you have left and how many contacts your plan lets you unlock each day.',
      },
      {
        id: 'wallet-actions',
        targetSelector: '[data-tour="wallet-quick-actions"]',
        title: 'Top up or change plans',
        description:
          'Buy credits with Mobile Money, switch your membership plan, or review past payments anytime.',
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
          'Update your phone, notification settings, verification status, or replay your full dashboard tour here.',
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
          'Filter by Unread or tap any alert to open that exact request, offer, or connection right away.',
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
          'Check the budget and city first, then tap here to send your price and fee. Sending offers is free.',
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
          'Narrow down live requests by Lusaka, Copperbelt, or car style, and bookmark ones you want to follow.',
      },
      {
        id: 'public-cards',
        targetSelector: '[data-tour="public-browse-feed"]',
        title: 'Open any request card',
        description:
          'Tap View details to inspect the car specs and suggested fee. Sign in as an approved agent when ready to send an offer.',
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
    subtitle: 'Here is how finding a car on Zavii works:',
    points: [
      {
        heading: '1. Share what you need',
        detail:
          'Add the make, model, preferred years, city, and budget so agents only send relevant options.',
      },
      {
        heading: '2. Confirm your phone',
        detail:
          'Verify your Zambian mobile number so you get alerts when verified dealers put cars forward.',
      },
      {
        heading: '3. Compare before connecting',
        detail:
          'Your number stays private until you choose an offer and agree on the terms.',
      },
    ],
  },

  'sell-car': {
    id: 'sell-car',
    title: 'Listing a car for sale',
    subtitle: 'Reach ready buyers through verified agents and dealers:',
    points: [
      {
        heading: '1. Add honest car details',
        detail:
          'Include your asking price, condition, and city so serious buyers can be matched quickly.',
      },
      {
        heading: '2. Stay private upfront',
        detail:
          'Only your car specs and city are shown—your phone number unlocks only after you accept an offer.',
      },
      {
        heading: '3. Manage anytime',
        detail:
          'You can edit your price, pause replies, or close your listing whenever you want.',
      },
    ],
  },

  'agent-apply': {
    id: 'agent-apply',
    title: 'Becoming a verified agent',
    subtitle: 'What happens during your agent application:',
    points: [
      {
        heading: '1. Verify identity & location',
        detail:
          'Share your phone, NRC or business details, and the Zambian cities you cover.',
      },
      {
        heading: '2. Quick approval check',
        detail:
          'Our team reviews applications so buyers and sellers know every agent is genuine.',
      },
      {
        heading: '3. Send free offers',
        detail:
          'Once approved, browsing requests and sending offers are free—credits only apply when an offer is accepted.',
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
          'Approve pending agents, check NRC records, or suspend flagged accounts.',
      },
      {
        heading: 'Requests, offers & deals',
        detail:
          'Feature or flag car requests and check reported issues across active connections.',
      },
      {
        heading: 'Payments & settings',
        detail:
          'Monitor Mobile Money payments, plan pricing, and fee guidelines.',
      },
    ],
  },

  general: {
    id: 'general',
    title: 'How Zavii works',
    subtitle: 'A simple, safe way to buy or sell cars in Zambia:',
    points: [
      {
        heading: '1. Buyers & sellers post what they need',
        detail:
          'Share the car you want to buy or the car you are selling in under two minutes.',
      },
      {
        heading: '2. Verified dealers & agents send offers',
        detail:
          'Compare real offers and agree on the fee clearly before sharing phone numbers.',
      },
      {
        heading: '3. Unlock contacts & meet safely',
        detail:
          'Once accepted, phone and WhatsApp details unlock so you can inspect the car and complete the deal directly.',
      },
    ],
  },
};
