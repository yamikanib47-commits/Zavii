export interface PublicWaitlistPreviewCard {
  id: string;
  title: string;
  badgeText: string;
  leftPrimary: string;
  leftLabel: string;
  leftSecondary: string;
  centerValue: string;
  centerLabel: string;
  rightPrimary: string;
  rightLabel: string;
  rightSecondary: string;
  footerBold: string;
  footerMuted: string;
}

export interface PublicFaqItem {
  id: string;
  q: string;
  a: string;
  visible: boolean;
}

export interface PublicInfoPageSection {
  id: string;
  heading: string;
  body: string;
}

export interface PublicInfoPage {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sections: PublicInfoPageSection[];
  footerColumn: 'platform' | 'support' | 'hidden';
  published: boolean;
}

export interface PublicFooterLink {
  id: string;
  label: string;
  kind:
    | 'scroll-stories'
    | 'role-buyer'
    | 'role-agent'
    | 'role-seller'
    | 'scroll-faqs'
    | 'contact';
  visible: boolean;
}

export interface PublicAnnouncement {
  enabled: boolean;
  title: string;
  message: string;
  audience: 'All Users' | 'Dealers & Agents' | 'Buyers & Sellers';
  showPublicBanner: boolean;
}

export interface PublicContentData {
  hero: {
    brandHighlight: string;
    titleVerb: string;
    titleLine2: string;
    subtitle: string;
    waitlistPlaceholder: string;
    livePlaceholder: string;
    waitlistCta: string;
    liveCta: string;
  };
  stories: {
    heading: string;
    ctaWaitlist: string;
    ctaLive: string;
    intro: string;
  };
  features: {
    heading: string;
    ctaWaitlist: string;
    ctaLive: string;
    intro: string;
    spotlightEyebrow: string;
    spotlightHeading: string;
    spotlightBody: string;
  };
  featured: {
    waitlistEyebrow: string;
    liveEyebrow: string;
    heading: string;
    ctaLabel: string;
    waitlistPreviews: PublicWaitlistPreviewCard[];
    liveFeaturedIds: string[];
  };
  liveCta: {
    eyebrow: string;
    heading: string;
    body: string;
    primaryLabel: string;
    secondaryLabel: string;
    tertiaryLabel: string;
  };
  faqs: {
    heading: string;
    subtitle: string;
    items: PublicFaqItem[];
  };
  contact: {
    heading: string;
    intro: string;
    email: string;
    phone: string;
    region: string;
    hours: string;
  };
  infoPages: PublicInfoPage[];
  announcement: PublicAnnouncement;
  footer: {
    description: string;
    tagline: string;
    copyrightPrefix: string;
    legalNote: string;
    platformLinks: PublicFooterLink[];
    showContactLink: boolean;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    ogTitle: string;
    ogDescription: string;
    indexingAllowed: boolean;
  };
}

export interface PublicContentMeta {
  version: number;
  lastPublishedAt: string;
  updatedBy: string;
}
