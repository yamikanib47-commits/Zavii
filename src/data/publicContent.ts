import { PublicContentData, PublicContentMeta } from '../types/publicContent';

export const INITIAL_PUBLIC_CONTENT: PublicContentData = {
  hero: {
    brandHighlight: 'Zavii',
    titleVerb: 'Connects',
    titleLine2: 'Buyers, Sellers & Agents',
    subtitle:
      'Post the car you are looking for, put forward vehicles for sale, and connect with trusted car dealers and independent agents across Zambia.',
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
      'Buyers state what they want, sellers put forward clean stock, and dealers or agents respond directly with clear commission upfront.',
  },
  features: {
    heading: 'Manage requests, offers & deals in one place',
    ctaWaitlist: 'Join Waitlist',
    ctaLive: 'Explore App',
    intro:
      "Built for Zambia's car market—track every car wanted, compare matching offers, and confirm commissions before sharing contact details.",
    spotlightEyebrow: 'Built for Mobile & Desktop',
    spotlightHeading:
      'Find buyers and source vehicles from anywhere in Zambia.',
    spotlightBody:
      "Whether you're a buyer searching for a clean SUV, a seller putting forward your car, or an independent agent sourcing on commission, Zavii works smoothly on any screen.",
  },
  featured: {
    waitlistEyebrow: 'Illustrative previews · Example vehicle requests',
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
    body: "Browse active vehicle requests without signing up, post the car you're looking for, or put a vehicle forward for sale.",
    primaryLabel: 'Browse Requests',
    secondaryLabel: 'Put Forward a Vehicle',
    tertiaryLabel: 'Agent Sign Up',
  },
  faqs: {
    heading: 'Frequently asked questions',
    subtitle:
      'Clear answers on how vehicle requests, agent offers, commissions, and connections work on Zavii.',
    items: [
      {
        id: 'faq-1',
        q: 'What is Zavii and is it a car dealership?',
        a: 'Zavii is not a dealership or classifieds board. It is a vehicle connection platform in Zambia where buyers post cars wanted, sellers put vehicles forward for sale, and dealers or independent agents match them and earn an agreed commission.',
        visible: true,
      },
      {
        id: 'faq-2',
        q: 'How do dealers and independent agents earn commission?',
        a: 'Every buyer or seller request displays an indicative commission. When you put forward a matching vehicle or buyer, both sides review and agree on the commission before connecting and completing the sale.',
        visible: true,
      },
      {
        id: 'faq-3',
        q: 'Can I browse active vehicle requests before creating an account?',
        a: 'Yes. In live mode, anyone can explore active cars wanted and vehicles for sale across Lusaka, Kitwe, Ndola, and other Zambian cities. You only sign in when you are ready to post a request or submit an offer.',
        visible: true,
      },
      {
        id: 'faq-4',
        q: 'How are buyers, sellers, and agents connected?',
        a: 'Once an offer is accepted, Zavii shares contact details between the two parties so you can inspect the vehicle, verify documents, and complete payment directly.',
        visible: true,
      },
    ],
  },
  contact: {
    heading: 'Contact Zavii',
    intro:
      'Questions about buyer requests, selling mandates, or agent onboarding in Zambia? Reach our coordination desk directly.',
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
        'How Zavii connects verified vehicle buyers, private sellers, and dealers across Zambia.',
      footerColumn: 'platform',
      published: true,
      sections: [
        {
          id: 'about-1',
          heading: 'Built for structured car deals',
          body: 'Instead of scrolling endless unverified listings, Zavii starts with clear demand: buyers share what vehicle they want and their budget, while sellers share cars ready for sale.',
        },
        {
          id: 'about-2',
          heading: 'Direct handovers & clear fees',
          body: 'Dealers and independent agents respond with matching options and transparent commission terms before contact details are exchanged.',
        },
      ],
    },
    {
      id: 'page-verification',
      slug: 'verification-safety',
      title: 'Safety & Verification',
      summary:
        'Identity checks, contact privacy, and inspection guidelines for Zambian vehicle transactions.',
      footerColumn: 'support',
      published: true,
      sections: [
        {
          id: 'verify-1',
          heading: 'Private contact protection',
          body: 'Phone numbers stay hidden on open requests and are shared only after both sides accept an offer.',
        },
        {
          id: 'verify-2',
          heading: 'Vetted dealers & agents',
          body: 'Agents submit national ID and business details for operational review before sending offers on marketplace requests.',
        },
      ],
    },
  ],
  announcement: {
    enabled: true,
    title: 'Copperbelt & Lusaka Expansion',
    message:
      'Priority onboarding is open for verified Kitwe and Ndola vehicle dealers.',
    audience: 'Dealers & Agents',
    showPublicBanner: false,
  },
  footer: {
    description:
      'Connecting car buyers, sellers, dealers, and independent vehicle agents across Zambia.',
    tagline: 'FIND CARS. FIND BUYERS. MAKE DEALS.',
    copyrightPrefix: 'Zavii · Zambia · ZMW',
    legalNote:
      'Draft legal documents provided for qualified Zambian legal review',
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
      'Post the car you are looking for, put forward vehicles for sale, and connect with trusted car dealers and independent agents across Zambia.',
    ogTitle: 'Zavii | Connect Car Buyers, Sellers & Agents in Zambia',
    ogDescription:
      'Post the car you are looking for, put forward vehicles for sale, and connect with trusted car dealers and independent agents across Zambia.',
    indexingAllowed: true,
  },
};

export const INITIAL_PUBLIC_CONTENT_META: PublicContentMeta = {
  version: 1,
  lastPublishedAt: '2026-03-14 09:30 CAT',
  updatedBy: 'Zavii Ops (Demo)',
};
