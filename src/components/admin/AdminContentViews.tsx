import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FileText,
  Globe,
  HelpCircle,
  LayoutTemplate,
  Link as LinkIcon,
  Megaphone,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { LaunchMode } from '../../config/launchConfig';
import { useLegal } from '../../context/LegalContext';
import { usePublicContent } from '../../context/PublicContentContext';
import { OpportunityRequest } from '../../types/leads';
import {
  PublicAnnouncement,
  PublicFaqItem,
  PublicInfoPage,
  PublicWaitlistPreviewCard,
} from '../../types/publicContent';

type ContentSubTab =
  | 'landing'
  | 'featured'
  | 'faqs'
  | 'pages'
  | 'announcements'
  | 'footer'
  | 'seo-launch';

interface AdminContentViewProps {
  launchMode: LaunchMode;
  onChangeLaunchMode: (mode: LaunchMode) => void;
  opportunities: OpportunityRequest[];
  onPreviewLanding: () => void;
  onPublished?: (announcement: PublicAnnouncement) => void;
  onDiscarded?: () => void;
}

const SUB_TABS: Array<{
  id: ContentSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'landing', label: 'Landing Page', icon: LayoutTemplate },
  { id: 'featured', label: 'Featured', icon: Sparkles },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'pages', label: 'Public Pages', icon: FileText },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'footer', label: 'Footer & Links', icon: LinkIcon },
  { id: 'seo-launch', label: 'SEO & Launch', icon: Globe },
];

export const AdminContentView: React.FC<AdminContentViewProps> = ({
  launchMode,
  onChangeLaunchMode,
  opportunities,
  onPreviewLanding,
  onPublished,
  onDiscarded,
}) => {
  const {
    draftContent,
    meta,
    hasUnpublishedChanges,
    updateDraft,
    publishDraft,
    discardDraft,
    setPreviewingDraft,
  } = usePublicContent();
  const { documents: legalDocuments, openLegalCentre } = useLegal();

  const [activeTab, setActiveTab] = useState<ContentSubTab>('landing');
  const [selectedPageId, setSelectedPageId] = useState<string>(
    draftContent.infoPages[0]?.id || ''
  );

  const selectedPage =
    draftContent.infoPages.find((p) => p.id === selectedPageId) ||
    draftContent.infoPages[0] ||
    null;

  const handlePreview = () => {
    setPreviewingDraft(true);
    onPreviewLanding();
  };

  const handlePublish = () => {
    publishDraft('Zavii Ops (Demo)');
    onPublished?.(draftContent.announcement);
  };

  const handleDiscard = () => {
    discardDraft();
    onDiscarded?.();
  };

  /* -------------------- FAQ helpers -------------------- */
  const handleAddFaq = () => {
    const nextItem: PublicFaqItem = {
      id: `faq-${Date.now()}`,
      q: 'New question',
      a: 'Write a clear, brief answer.',
      visible: true,
    };
    updateDraft((prev) => ({
      ...prev,
      faqs: { ...prev.faqs, items: [...prev.faqs.items, nextItem] },
    }));
  };

  const handleMoveFaq = (index: number, direction: -1 | 1) => {
    updateDraft((prev) => {
      const items = [...prev.faqs.items];
      const target = index + direction;
      if (target < 0 || target >= items.length) return prev;
      [items[index], items[target]] = [items[target], items[index]];
      return { ...prev, faqs: { ...prev.faqs, items } };
    });
  };

  /* -------------------- Featured helpers -------------------- */
  const toggleFeaturedLiveId = (id: string) => {
    updateDraft((prev) => {
      const current = prev.featured.liveFeaturedIds;
      const exists = current.includes(id);
      const nextIds = exists
        ? current.filter((item) => item !== id)
        : [...current, id].slice(0, 6);
      return {
        ...prev,
        featured: { ...prev.featured, liveFeaturedIds: nextIds },
      };
    });
  };

  const updatePreviewCard = (
    id: string,
    patch: Partial<PublicWaitlistPreviewCard>
  ) => {
    updateDraft((prev) => ({
      ...prev,
      featured: {
        ...prev.featured,
        waitlistPreviews: prev.featured.waitlistPreviews.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      },
    }));
  };

  /* -------------------- Public Page helpers -------------------- */
  const handleAddInfoPage = () => {
    const id = `page-${Date.now()}`;
    const newPage: PublicInfoPage = {
      id,
      slug: `info-${draftContent.infoPages.length + 1}`,
      title: 'New Information Page',
      summary: 'Brief overview shown at the top of the modal page.',
      footerColumn: 'support',
      published: false,
      sections: [
        {
          id: `sec-${Date.now()}`,
          heading: 'Overview',
          body: 'Add concise public information here.',
        },
      ],
    };
    updateDraft((prev) => ({
      ...prev,
      infoPages: [...prev.infoPages, newPage],
    }));
    setSelectedPageId(id);
  };

  const updateSelectedPage = (patch: Partial<PublicInfoPage>) => {
    if (!selectedPage) return;
    updateDraft((prev) => ({
      ...prev,
      infoPages: prev.infoPages.map((p) =>
        p.id === selectedPage.id ? { ...p, ...patch } : p
      ),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Top Header + Draft/Publish Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-[#0F1633]">
              Content &amp; Pages
            </h1>
            {hasUnpublishedChanges ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold">
                Unpublished draft
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#0E7A50] text-[11px] font-semibold">
                Live · v{meta.version}
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#5C647A] mt-0.5">
            Manage landing copy, featured requests, FAQs, public pages, announcements, and SEO. Last published {meta.lastPublishedAt}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePreview}
            className="h-9 px-4 rounded-full bg-white hover:bg-[#F3F5F8] border border-[#DCE0EE] text-[#0F1633] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Landing</span>
          </button>

          {hasUnpublishedChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              className="h-9 px-3.5 rounded-full bg-white hover:bg-[#FEF2F2] border border-[#DCE0EE] hover:border-[#FECACA] text-[#5C647A] hover:text-[#B91C1C] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePublish}
            disabled={!hasUnpublishedChanges}
            className={`h-9 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
              hasUnpublishedChanges
                ? 'bg-[#66F7C2] hover:bg-[#52EBB2] text-[#0F1633] cursor-pointer'
                : 'bg-[#E7EAF2] text-[#8E95A8] cursor-not-allowed'
            }`}
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div
        role="tablist"
        aria-label="Content & Pages sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
      >
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0F1633] text-white'
                  : 'bg-white border border-[#E7EAF2] text-[#4C5570] hover:text-[#0F1633]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${active ? 'text-[#66F7C2]' : 'text-[#6E758A]'}`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* 1. LANDING PAGE EDITOR                                             */}
      {/* ================================================================== */}
      {activeTab === 'landing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Hero Block */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">Hero Section</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Brand Highlight
                </label>
                <input
                  type="text"
                  value={draftContent.hero.brandHighlight}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, brandHighlight: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Action Verb
                </label>
                <input
                  type="text"
                  value={draftContent.hero.titleVerb}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, titleVerb: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Headline Line 2
              </label>
              <input
                type="text"
                value={draftContent.hero.titleLine2}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, titleLine2: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Subtitle
              </label>
              <textarea
                rows={2}
                value={draftContent.hero.subtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, subtitle: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Waitlist CTA Label
                </label>
                <input
                  type="text"
                  value={draftContent.hero.waitlistCta}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, waitlistCta: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Live Mode CTA Label
                </label>
                <input
                  type="text"
                  value={draftContent.hero.liveCta}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, liveCta: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>
          </div>

          {/* Stories & App Features Intro */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Stories &amp; Platform Overview
            </h2>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                How It Works Heading
              </label>
              <input
                type="text"
                value={draftContent.stories.heading}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    stories: { ...p.stories, heading: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                How It Works Summary
              </label>
              <textarea
                rows={2}
                value={draftContent.stories.intro}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    stories: { ...p.stories, intro: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Features Heading
              </label>
              <input
                type="text"
                value={draftContent.features.heading}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    features: { ...p.features, heading: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Features Summary
              </label>
              <textarea
                rows={2}
                value={draftContent.features.intro}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    features: { ...p.features, intro: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
          </div>

          {/* Mobile Spotlight */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Mobile &amp; Desktop Spotlight
            </h2>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={draftContent.features.spotlightEyebrow}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    features: { ...p.features, spotlightEyebrow: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Spotlight Heading
              </label>
              <input
                type="text"
                value={draftContent.features.spotlightHeading}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    features: { ...p.features, spotlightHeading: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Spotlight Description
              </label>
              <textarea
                rows={2}
                value={draftContent.features.spotlightBody}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    features: { ...p.features, spotlightBody: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
          </div>

          {/* Live Bottom CTA */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Live Mode Bottom Callout
            </h2>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Eyebrow
              </label>
              <input
                type="text"
                value={draftContent.liveCta.eyebrow}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    liveCta: { ...p.liveCta, eyebrow: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Heading
              </label>
              <input
                type="text"
                value={draftContent.liveCta.heading}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    liveCta: { ...p.liveCta, heading: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Body Copy
              </label>
              <textarea
                rows={2}
                value={draftContent.liveCta.body}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    liveCta: { ...p.liveCta, body: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 2. FEATURED CONTENT MANAGER                                        */}
      {/* ================================================================== */}
      {activeTab === 'featured' && (
        <div className="space-y-5">
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Featured Requests Heading
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={draftContent.featured.heading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      featured: { ...p.featured, heading: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Action Button Label
                </label>
                <input
                  type="text"
                  value={draftContent.featured.ctaLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      featured: { ...p.featured, ctaLabel: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Live Featured Picker */}
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14.5px] font-bold text-[#0F1633]">
                  Live Mode Featured Requests
                </h3>
                <span className="text-[11.5px] font-semibold text-[#0E7A50] tabular-nums">
                  {draftContent.featured.liveFeaturedIds.length} selected
                </span>
              </div>
              <div className="divide-y divide-[#EEF0F6] max-h-[340px] overflow-y-auto pr-1">
                {opportunities.slice(0, 10).map((opp) => {
                  const selected = draftContent.featured.liveFeaturedIds.includes(
                    opp.id
                  );
                  return (
                    <label
                      key={opp.id}
                      className="py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-[#0F1633] truncate">
                          {opp.title}
                        </div>
                        <div className="text-[11.5px] text-[#5C647A]">
                          {opp.location} · {opp.budgetDisplay} · {opp.feeDisplay} fee
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleFeaturedLiveId(opp.id)}
                        className="w-4 h-4 accent-[#0F1633] shrink-0"
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Waitlist Illustrative Previews */}
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <h3 className="text-[14.5px] font-bold text-[#0F1633]">
                Waitlist Preview Cards
              </h3>
              <div className="space-y-3">
                {draftContent.featured.waitlistPreviews.map((card) => (
                  <div
                    key={card.id}
                    className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        aria-label="Preview card title"
                        value={card.title}
                        onChange={(e) =>
                          updatePreviewCard(card.id, { title: e.target.value })
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12.5px] font-semibold"
                      />
                      <input
                        type="text"
                        aria-label="Preview city"
                        value={card.footerBold}
                        onChange={(e) =>
                          updatePreviewCard(card.id, {
                            footerBold: e.target.value,
                          })
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12.5px]"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        aria-label="Budget"
                        value={card.leftPrimary}
                        onChange={(e) =>
                          updatePreviewCard(card.id, {
                            leftPrimary: e.target.value,
                          })
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12px] tabular-nums"
                      />
                      <input
                        type="text"
                        aria-label="Commission"
                        value={card.rightPrimary}
                        onChange={(e) =>
                          updatePreviewCard(card.id, {
                            rightPrimary: e.target.value,
                            badgeText: `${e.target.value} commission`,
                          })
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12px] tabular-nums"
                      />
                      <input
                        type="text"
                        aria-label="Timeframe"
                        value={card.centerValue}
                        onChange={(e) =>
                          updatePreviewCard(card.id, {
                            centerValue: e.target.value,
                          })
                        }
                        className="h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 3. FAQ MANAGER                                                     */}
      {/* ================================================================== */}
      {activeTab === 'faqs' && (
        <div className="space-y-4">
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  FAQ Heading
                </label>
                <input
                  type="text"
                  value={draftContent.faqs.heading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      faqs: { ...p.faqs, heading: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  FAQ Intro
                </label>
                <input
                  type="text"
                  value={draftContent.faqs.subtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      faqs: { ...p.faqs, subtitle: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleAddFaq}
              className="h-9 px-4 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>

          <div className="space-y-3">
            {draftContent.faqs.items.map((item, idx) => (
              <div
                key={item.id}
                className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#6E758A] tabular-nums">
                    FAQ #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveFaq(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="w-7 h-7 rounded-lg hover:bg-[#F3F5F8] text-[#4C5570] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveFaq(idx, 1)}
                      disabled={idx === draftContent.faqs.items.length - 1}
                      aria-label="Move down"
                      className="w-7 h-7 rounded-lg hover:bg-[#F3F5F8] text-[#4C5570] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          faqs: {
                            ...p.faqs,
                            items: p.faqs.items.map((f) =>
                              f.id === item.id ? { ...f, visible: !f.visible } : f
                            ),
                          },
                        }))
                      }
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                        item.visible
                          ? 'bg-[#E8FAF3] text-[#0E7A50]'
                          : 'bg-[#F3F5F8] text-[#6E758A]'
                      }`}
                    >
                      {item.visible ? (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          faqs: {
                            ...p.faqs,
                            items: p.faqs.items.filter((f) => f.id !== item.id),
                          },
                        }))
                      }
                      aria-label="Delete FAQ"
                      className="w-7 h-7 rounded-lg hover:bg-[#FEF2F2] text-[#8E95A8] hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={item.q}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      faqs: {
                        ...p.faqs,
                        items: p.faqs.items.map((f) =>
                          f.id === item.id ? { ...f, q: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  placeholder="Question"
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px] font-semibold"
                />
                <textarea
                  rows={2}
                  value={item.a}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      faqs: {
                        ...p.faqs,
                        items: p.faqs.items.map((f) =>
                          f.id === item.id ? { ...f, a: e.target.value } : f
                        ),
                      },
                    }))
                  }
                  placeholder="Answer"
                  className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 4. PUBLIC INFORMATION PAGES & CONTACT                              */}
      {/* ================================================================== */}
      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.45fr] gap-5">
          {/* Contact Desk + Page Selector */}
          <div className="space-y-5">
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <h2 className="text-[15px] font-bold text-[#0F1633]">
                Contact Desk Modal
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                <input
                  type="email"
                  aria-label="Public contact email"
                  value={draftContent.contact.email}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: { ...p.contact, email: e.target.value },
                    }))
                  }
                  placeholder="Email"
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
                <input
                  type="text"
                  aria-label="Public contact phone"
                  value={draftContent.contact.phone}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: { ...p.contact, phone: e.target.value },
                    }))
                  }
                  placeholder="Phone"
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px] tabular-nums"
                />
                <input
                  type="text"
                  aria-label="Service region"
                  value={draftContent.contact.region}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: { ...p.contact, region: e.target.value },
                    }))
                  }
                  placeholder="Region"
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
                <input
                  type="text"
                  aria-label="Support hours"
                  value={draftContent.contact.hours}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      contact: { ...p.contact, hours: e.target.value },
                    }))
                  }
                  placeholder="Hours"
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>

            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-bold text-[#0F1633]">
                  Information Pages
                </h2>
                <button
                  type="button"
                  onClick={handleAddInfoPage}
                  className="h-8 px-3 rounded-full bg-[#0F1633] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Page</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {draftContent.infoPages.map((page) => {
                  const active = selectedPage?.id === page.id;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => setSelectedPageId(page.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#0F1633] border-[#0F1633] text-white'
                          : 'bg-[#F8F9FC] border-[#E7EAF2] text-[#0F1633] hover:bg-[#F3F5F8]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold truncate">
                          {page.title}
                        </div>
                        <div
                          className={`text-[11px] truncate ${
                            active ? 'text-white/65' : 'text-[#6E758A]'
                          }`}
                        >
                          /{page.slug} · {page.footerColumn}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                          page.published
                            ? active
                              ? 'bg-[#66F7C2] text-[#0F1633]'
                              : 'bg-[#E8FAF3] text-[#0E7A50]'
                            : 'bg-white/20 text-current'
                        }`}
                      >
                        {page.published ? 'Live' : 'Hidden'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Page Editor */}
          {selectedPage && (
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EEF0F6]">
                <h3 className="text-[15px] font-bold text-[#0F1633]">
                  Edit: {selectedPage.title}
                </h3>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F1633] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPage.published}
                      onChange={(e) =>
                        updateSelectedPage({ published: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0F1633]"
                    />
                    Published
                  </label>
                  <select
                    value={selectedPage.footerColumn}
                    onChange={(e) =>
                      updateSelectedPage({
                        footerColumn: e.target.value as PublicInfoPage['footerColumn'],
                      })
                    }
                    className="h-8 px-2.5 rounded-lg border border-[#DCE0EE] text-[12px] bg-white"
                  >
                    <option value="platform">Footer: Platform</option>
                    <option value="support">Footer: Support</option>
                    <option value="hidden">Unlisted</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                    Page Title
                  </label>
                  <input
                    type="text"
                    value={selectedPage.title}
                    onChange={(e) =>
                      updateSelectedPage({ title: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={selectedPage.slug}
                    onChange={(e) =>
                      updateSelectedPage({
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Summary
                </label>
                <input
                  type="text"
                  value={selectedPage.summary}
                  onChange={(e) =>
                    updateSelectedPage({ summary: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#0F1633]">
                    Page Sections
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedPage({
                        sections: [
                          ...selectedPage.sections,
                          {
                            id: `sec-${Date.now()}`,
                            heading: 'New Section',
                            body: 'Section details.',
                          },
                        ],
                      })
                    }
                    className="text-[12px] font-semibold text-[#0E7A50] hover:underline cursor-pointer"
                  >
                    + Add Section
                  </button>
                </div>

                {selectedPage.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] p-3 space-y-2"
                  >
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) =>
                        updateSelectedPage({
                          sections: selectedPage.sections.map((s) =>
                            s.id === sec.id ? { ...s, heading: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12.5px] font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={sec.body}
                      onChange={(e) =>
                        updateSelectedPage({
                          sections: selectedPage.sections.map((s) =>
                            s.id === sec.id ? { ...s, body: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full p-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12.5px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* 5. ANNOUNCEMENTS                                                   */}
      {/* ================================================================== */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5">
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold text-[#0F1633]">
                Marketplace Announcement
              </h2>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0F1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftContent.announcement.enabled}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        announcement: {
                          ...p.announcement,
                          enabled: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#0F1633]"
                  />
                  Active
                </label>
                <label className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0F1633] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftContent.announcement.showPublicBanner}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        announcement: {
                          ...p.announcement,
                          showPublicBanner: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#0F1633]"
                  />
                  Show Landing Banner
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={draftContent.announcement.title}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, title: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  Target Audience
                </label>
                <select
                  value={draftContent.announcement.audience}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: {
                        ...p.announcement,
                        audience: e.target
                          .value as PublicAnnouncement['audience'],
                      },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px] bg-white"
                >
                  <option value="All Users">All Users</option>
                  <option value="Dealers & Agents">Dealers &amp; Agents</option>
                  <option value="Buyers & Sellers">Buyers &amp; Sellers</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Message
              </label>
              <textarea
                rows={2}
                value={draftContent.announcement.message}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    announcement: { ...p.announcement, message: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
          </div>

          {/* Live Banner Preview */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
            <h3 className="text-[14.5px] font-bold text-[#0F1633]">
              Banner Preview
            </h3>
            {draftContent.announcement.enabled &&
            draftContent.announcement.showPublicBanner ? (
              <div className="rounded-xl bg-[#0F1633] text-white px-4 py-3 text-[12.5px] flex items-start gap-2.5">
                <Megaphone className="w-4 h-4 text-[#66F7C2] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#66F7C2]">
                    {draftContent.announcement.title}
                  </span>{' '}
                  <span className="text-white/85">
                    — {draftContent.announcement.message}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] px-4 py-5 text-[12.5px] text-[#6E758A] text-center">
                Enable both &ldquo;Active&rdquo; and &ldquo;Show Landing Banner&rdquo; to display a top notice on the public site.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 6. FOOTER & PUBLIC LINKS                                           */}
      {/* ================================================================== */}
      {activeTab === 'footer' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Footer Brand &amp; Disclaimers
            </h2>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Footer Description
              </label>
              <textarea
                rows={2}
                value={draftContent.footer.description}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    footer: { ...p.footer, description: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Tagline
              </label>
              <input
                type="text"
                value={draftContent.footer.tagline}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    footer: { ...p.footer, tagline: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Copyright Line
              </label>
              <input
                type="text"
                value={draftContent.footer.copyrightPrefix}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    footer: { ...p.footer, copyrightPrefix: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Legal Draft Note
              </label>
              <input
                type="text"
                value={draftContent.footer.legalNote}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    footer: { ...p.footer, legalNote: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>
          </div>

          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <h2 className="text-[15px] font-bold text-[#0F1633]">
              Platform Footer Links
            </h2>
            <div className="space-y-2.5">
              {draftContent.footer.platformLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] px-3 py-2"
                >
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        footer: {
                          ...p.footer,
                          platformLinks: p.footer.platformLinks.map((item) =>
                            item.id === link.id
                              ? { ...item, label: e.target.value }
                              : item
                          ),
                        },
                      }))
                    }
                    className="flex-1 h-8 px-2.5 rounded-lg bg-white border border-[#DCE0EE] text-[12.5px] font-medium"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F1633] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={link.visible}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          footer: {
                            ...p.footer,
                            platformLinks: p.footer.platformLinks.map((item) =>
                              item.id === link.id
                                ? { ...item, visible: e.target.checked }
                                : item
                            ),
                          },
                        }))
                      }
                      className="w-4 h-4 accent-[#0F1633]"
                    />
                    Show
                  </label>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#EEF0F6] flex items-center justify-between text-[12.5px]">
              <span className="text-[#4C5570]">Show Contact link in Support</span>
              <input
                type="checkbox"
                checked={draftContent.footer.showContactLink}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    footer: {
                      ...p.footer,
                      showContactLink: e.target.checked,
                    },
                  }))
                }
                className="w-4 h-4 accent-[#0F1633]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 7. SEO, LAUNCH MODE & LEGAL INTEGRATION                            */}
      {/* ================================================================== */}
      {activeTab === 'seo-launch' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5">
          {/* SEO Metadata */}
          <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#0F1633]">
                SEO &amp; Social Metadata
              </h2>
              <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F1633] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftContent.seo.indexingAllowed}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seo: { ...p.seo, indexingAllowed: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#0F1633]"
                />
                Allow Search Indexing
              </label>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Page Title
              </label>
              <input
                type="text"
                value={draftContent.seo.metaTitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    seo: { ...p.seo, metaTitle: e.target.value },
                  }))
                }
                className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={draftContent.seo.metaDescription}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    seo: { ...p.seo, metaDescription: e.target.value },
                  }))
                }
                className="w-full p-2.5 rounded-xl border border-[#DCE0EE] text-[13px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  OpenGraph Title
                </label>
                <input
                  type="text"
                  value={draftContent.seo.ogTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seo: { ...p.seo, ogTitle: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#4C5570] mb-1">
                  OpenGraph Description
                </label>
                <input
                  type="text"
                  value={draftContent.seo.ogDescription}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seo: { ...p.seo, ogDescription: e.target.value },
                    }))
                  }
                  className="w-full h-9 px-3 rounded-xl border border-[#DCE0EE] text-[13px]"
                />
              </div>
            </div>

            {/* Search Result Preview */}
            <div className="rounded-xl bg-[#F8F9FC] border border-[#E7EAF2] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#6E758A]">
                <Search className="w-3 h-3" />
                <span>Search snippet preview</span>
              </div>
              <div className="text-[14.5px] font-semibold text-[#1D4ED8] truncate">
                {draftContent.seo.metaTitle || 'Zavii'}
              </div>
              <div className="text-[12px] text-[#4C5570] line-clamp-2">
                {draftContent.seo.metaDescription}
              </div>
            </div>
          </div>

          {/* Launch Mode + Legal & Compliance Integration */}
          <div className="space-y-5">
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <h2 className="text-[15px] font-bold text-[#0F1633]">
                Public Launch Mode
              </h2>
              <p className="text-[12.5px] text-[#5C647A]">
                Switch between pre-launch Waitlist collection and full Live Marketplace browsing.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['waitlist', 'live'] as const).map((mode) => {
                  const active = launchMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeLaunchMode(mode)}
                      className={`h-10 rounded-xl border text-[13px] font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0F1633] border-[#0F1633] text-[#66F7C2]'
                          : 'bg-[#F8F9FC] border-[#E7EAF2] text-[#4C5570] hover:text-[#0F1633]'
                      }`}
                    >
                      {mode === 'waitlist' ? 'Waitlist Mode' : 'Live Mode'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[15px] font-bold text-[#0F1633]">
                  <Scale className="w-4 h-4 text-[#0E7A50]" />
                  <span>Legal &amp; Compliance</span>
                </div>
                <span className="text-[11px] font-semibold text-[#0E7A50]">
                  {legalDocuments.length} policies live
                </span>
              </div>

              <div className="divide-y divide-[#EEF0F6]">
                {legalDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="py-2 flex items-center justify-between gap-2 text-[12px]"
                  >
                    <span className="font-medium text-[#0F1633] truncate">
                      {doc.title}
                    </span>
                    <span className="text-[#6E758A] font-semibold shrink-0">
                      v{doc.activeVersion}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => openLegalCentre('admin')}
                className="w-full h-9 rounded-full bg-[#0F1633] hover:bg-[#1B254F] text-white text-[12.5px] font-semibold cursor-pointer transition-colors"
              >
                Open Legal &amp; Compliance Console
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
