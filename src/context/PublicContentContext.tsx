import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PublicAnnouncement,
  PublicContentData,
  PublicContentMeta,
} from '../types/publicContent';
import {
  INITIAL_PUBLIC_CONTENT,
  INITIAL_PUBLIC_CONTENT_META,
} from '../data/publicContent';

interface PublicContentContextValue {
  publishedContent: PublicContentData;
  draftContent: PublicContentData;
  activeContent: PublicContentData;
  meta: PublicContentMeta;
  hasUnpublishedChanges: boolean;
  isPreviewingDraft: boolean;
  setPreviewingDraft: (preview: boolean) => void;
  updateDraft: (updater: (prev: PublicContentData) => PublicContentData) => void;
  publishDraft: (updatedBy?: string) => void;
  discardDraft: () => void;
  syncPublishedAnnouncement: (announcement: Omit<PublicAnnouncement, 'showPublicBanner'> & { showPublicBanner?: boolean }) => void;
}

const PublicContentContext = createContext<PublicContentContextValue | null>(null);

function updateMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export const PublicContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [publishedContent, setPublishedContent] = useState<PublicContentData>(
    INITIAL_PUBLIC_CONTENT
  );
  const [draftContent, setDraftContent] = useState<PublicContentData>(
    INITIAL_PUBLIC_CONTENT
  );
  const [meta, setMeta] = useState<PublicContentMeta>(INITIAL_PUBLIC_CONTENT_META);
  const [isPreviewingDraft, setPreviewingDraft] = useState(false);

  const hasUnpublishedChanges = useMemo(
    () => JSON.stringify(draftContent) !== JSON.stringify(publishedContent),
    [draftContent, publishedContent]
  );

  const activeContent = isPreviewingDraft ? draftContent : publishedContent;

  // Keep <title> and OpenGraph / robots tags synced with live published SEO settings (or draft while previewing)
  useEffect(() => {
    const seo = activeContent.seo;
    if (seo.metaTitle.trim()) {
      document.title = seo.metaTitle.trim();
    }
    updateMetaTag('meta[name="description"]', 'name', 'description', seo.metaDescription);
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.ogTitle || seo.metaTitle);
    updateMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      seo.ogDescription || seo.metaDescription
    );
    updateMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      seo.indexingAllowed ? 'index, follow' : 'noindex, nofollow'
    );
  }, [activeContent.seo]);

  const updateDraft = useCallback(
    (updater: (prev: PublicContentData) => PublicContentData) => {
      setDraftContent((prev) => updater(prev));
    },
    []
  );

  const publishDraft = useCallback(
    (updatedBy = 'Zavii Ops (Demo)') => {
      setPublishedContent(draftContent);
      setPreviewingDraft(false);
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate()
      )} ${pad(now.getHours())}:${pad(now.getMinutes())} CAT`;
      setMeta((prev) => ({
        version: prev.version + 1,
        lastPublishedAt: stamp,
        updatedBy,
      }));
    },
    [draftContent]
  );

  const discardDraft = useCallback(() => {
    setDraftContent(publishedContent);
    setPreviewingDraft(false);
  }, [publishedContent]);

  const syncPublishedAnnouncement = useCallback(
    (
      next: Omit<PublicAnnouncement, 'showPublicBanner'> & {
        showPublicBanner?: boolean;
      }
    ) => {
      setPublishedContent((prev) => ({
        ...prev,
        announcement: {
          ...prev.announcement,
          ...next,
          showPublicBanner:
            next.showPublicBanner ?? prev.announcement.showPublicBanner,
        },
      }));
      setDraftContent((prev) => ({
        ...prev,
        announcement: {
          ...prev.announcement,
          ...next,
          showPublicBanner:
            next.showPublicBanner ?? prev.announcement.showPublicBanner,
        },
      }));
    },
    []
  );

  const value = useMemo<PublicContentContextValue>(
    () => ({
      publishedContent,
      draftContent,
      activeContent,
      meta,
      hasUnpublishedChanges,
      isPreviewingDraft,
      setPreviewingDraft,
      updateDraft,
      publishDraft,
      discardDraft,
      syncPublishedAnnouncement,
    }),
    [
      publishedContent,
      draftContent,
      activeContent,
      meta,
      hasUnpublishedChanges,
      isPreviewingDraft,
      updateDraft,
      publishDraft,
      discardDraft,
      syncPublishedAnnouncement,
    ]
  );

  return (
    <PublicContentContext.Provider value={value}>
      {children}
    </PublicContentContext.Provider>
  );
};

export function usePublicContent(): PublicContentContextValue {
  const ctx = useContext(PublicContentContext);
  if (!ctx) {
    throw new Error('usePublicContent must be used within a PublicContentProvider');
  }
  return ctx;
}
