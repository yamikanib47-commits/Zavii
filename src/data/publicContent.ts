import { PublicContentData, PublicContentMeta } from '../types/publicContent';

export const INITIAL_PUBLIC_CONTENT: PublicContentData = {
  hero: {
    brandHighlight: 'Zavii',
    titleVerb: 'Connects',
    titleLine2: 'Buyers, Sellers & Agents',
    subtitle:
      'Find a car, sell yours, or connect with trusted dealers and agents across Zambia.',
    waitlistPlaceholder: 'Enter your phone or email',
    livePlaceholder: 'Search Toyota Harrier, Mark X, Hilux...',
    waitlistCta: 'Join Waitlist',
    liveCta: 'Get Started',
  },
  stories: {
    heading: 'Connect faster & close real deals',
    ctaWaitlist: 'Join Waitlist',
    ctaLive: 'Get Started',
    intro:
      'Buyers post budgets, sellers list cars, and agents respond with clear fees upfront.',
  },
  features: {
    heading: 'Manage requests, offers & deals in one place',
    ctaWaitlist: 'Join Waitlist',
    ctaLive: 'Explore App',
    intro:
      'Track requests, compare offers, and confirm fees before sharing contact details.',
    spotlightEyebrow: 'Built for Mobile & Desktop',
    spotlightHeading:
      'Find buyers and source vehicles anywhere in Zambia.',
    spotlightBody:
      'Built for car buyers, private sellers, dealers, and agents on phone or desktop.',
  },
  featured: {
    waitlistEyebrow: 'Sample previews · Example vehicle requests',
    liveEyebrow: 'Active vehicle requests · Zambia',
    heading: 'Someone is already looking for the car you can find.',
    ctaLabel: 'Explore Requests',
    waitlistPreviews: [
      {
        id: 'preview-harrier',
        title: 'Toyota Harrier Wanted',
        badgeText: 'K6,500 commission',
        leftPrimary: 'K235,000',
        leftLabel: "Buyer's budget",
        leftSecondary: '2015 or newer',
        centerValue: '7 days',
        centerLabel: 'To source',
        rightPrimary: 'K6,500',
        rightLabel: 'Commission',
        rightSecondary: 'On completion',
        footerBold: 'Lusaka',
        footerMuted: 'Cars wanted',
      },
      {
        id: 'preview-mark-x',
        title: 'Toyota Mark X Wanted',
        badgeText: 'K4,500 commission',
        leftPrimary: 'K145,000',
        leftLabel: "Buyer's budget",
        leftSecondary: '2014 or newer',
        centerValue: '5 days',
        centerLabel: 'To source',
        rightPrimary: 'K4,500',
        rightLabel: 'Commission',
        rightSecondary: 'On completion',
        footerBold: 'Lusaka',
        footerMuted: 'Cars wanted',
      },
      {
        id: 'preview-demio',
        title: 'Mazda Demio Wanted',
        badgeText: 'K2,800 commission',
        leftPrimary: 'K88,000',
        leftLabel: "Buyer's budget",
        leftSecondary: '2015 or newer',
        centerValue: '5 days',
        centerLabel: 'To source',
        rightPrimary: 'K2,800',
        rightLabel: 'Commission',
        rightSecondary: 'On completion',
        footerBold: 'Lusaka',
        footerMuted: 'Cars wanted',
      },
    ],
    liveFeaturedIds: ['req-harrier', 'req-mark-x', 'req-demio'],
  },
  liveCta: {
    eyebrow: 'FIND CARS. FIND BUYERS. MAKE DEALS.',
    heading: 'Ready to find your next buyer or vehicle?',
    body: 'Browse open requests free, post what you need, or list your car for sale.',
    primaryLabel: 'Browse Requests',
    secondaryLabel: 'Put Forward a Vehicle',
    tertiaryLabel: 'Create Business Account',
  },
  faqs: {
    heading: 'Frequently asked questions',
    subtitle:
      'Quick answers on requests, offers, commissions, and connections.',
    items: [
      {
        id: 'faq-1',
        q: 'What is Zavii and is it a car dealership?',
        a: 'No. Zavii connects car buyers, sellers, and agents in Zambia so deals close with an agreed commission.',
        visible: true,
      },
      {
        id: 'faq-2',
        q: 'How do dealers and independent agents earn commission?',
        a: 'Each request shows a target fee. Both sides agree on the commission before exchanging contact details.',
        visible: true,
      },
      {
        id: 'faq-3',
        q: 'Can I browse active vehicle requests before creating an account?',
        a: 'Yes. Browse open requests free across Zambia, or post one buy/sell submission without signing up.',
        visible: true,
      },
      {
        id: 'faq-4',
        q: 'How are buyers, sellers, and agents connected?',
        a: 'Once an offer is accepted, Zavii shares direct contact details so you can inspect and settle payment directly.',
        visible: true,
      },
    ],
  },
  contact: {
    heading: 'Contact Zavii',
    intro:
      'Questions about requests, selling, or Business Accounts? Reach our team directly.',
    email: 'hello@zavii.zm',
    phone: '+260 97 555 0100',
    region: 'Lusaka, Copperbelt & Southern Province, Zambia',
    hours: 'Mon – Sat · 08:00 to 17:30 CAT',
  },
  infoPages: [
    {
      id: 'page-about',
      slug: 'about',
      title: 'About Zavii',
      summary:
        'Connecting verified car buyers, sellers, and dealers across Zambia.',
      footerColumn: 'platform',
      published: true,
      sections: [
        {
          id: 'about-1',
          heading: 'Built for clear car deals',
          body: 'Buyers post the car and budget they want; sellers share cars ready for sale.',
        },
        {
          id: 'about-2',
          heading: 'Direct handovers & clear fees',
          body: 'Dealers and agents send matching offers with upfront fees before numbers are shared.',
        },
      ],
    },
    {
      id: 'page-verification',
      slug: 'verification-safety',
      title: 'Safety & Verification',
      summary:
        'Identity checks, phone privacy, and inspection safety on Zavii.',
      footerColumn: 'support',
      published: true,
      sections: [
        {
          id: 'verify-1',
          heading: 'Private contact protection',
          body: 'Phone numbers stay hidden on open requests until both sides accept an offer.',
        },
        {
          id: 'verify-2',
          heading: 'Vetted dealers & agents',
          body: 'Business Accounts submit ID and business details before sending offers.',
        },
      ],
    },
  ],
  announcement: {
    enabled: true,
    title: 'Copperbelt & Lusaka Expansion',
    message:
      'Priority onboarding open for Kitwe and Ndola vehicle dealers.',
    audience: 'Dealers & Agents',
    showPublicBanner: false,
  },
  footer: {
    description:
      'Connecting car buyers, sellers, dealers, and agents across Zambia.',
    tagline: 'FIND CARS. FIND BUYERS. MAKE DEALS.',
    copyrightPrefix: 'Zavii · Zambia · ZMW',
    legalNote:
      'Draft legal documents for qualified Zambian legal review',
    showContactLink: true,
    platformLinks: [
      {
        id: 'flink-how',
        label: 'How It Works',
        kind: 'scroll-stories',
        visible: true,
      },
      {
        id: 'flink-buyers',
        label: 'Buyers',
        kind: 'role-buyer',
        visible: true,
      },
      {
        id: 'flink-agents',
        label: 'Dealers & Agents',
        kind: 'role-agent',
        visible: true,
      },
      {
        id: 'flink-sellers',
        label: 'Sellers',
        kind: 'role-seller',
        visible: true,
      },
    ],
  },
  seo: {
    metaTitle: 'Zavii | Connect Car Buyers, Sellers & Agents in Zambia',
    metaDescription:
      'Find a car, sell yours, or connect with trusted dealers and agents across Zambia.',
    ogTitle: 'Zavii | Connect Car Buyers, Sellers & Agents in Zambia',
    ogDescription:
      'Find a car, sell yours, or connect with trusted dealers and agents across Zambia.',
    indexingAllowed: true,
  },
};

export const INITIAL_PUBLIC_CONTENT_META: PublicContentMeta = {
  version: 1,
  lastPublishedAt: '2026-03-14 09:30 CAT',
  updatedBy: 'Zavii Ops (Demo)',
};
