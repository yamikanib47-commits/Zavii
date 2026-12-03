export type TourRole = 'buyer' | 'seller' | 'agent';

export type TourId =
  | 'buyer-dashboard'
  | 'seller-dashboard'
  | 'agent-dashboard'
  | 'request-detail'
  | 'offers-section'
  | 'connections-section'
  | 'wallet-section'
  | 'profile-section'
  | 'notifications-section'
  | 'opportunity-detail'
  | 'public-browse';

export type ContextualHelpTopicId =
  | 'find-car'
  | 'sell-car'
  | 'agent-apply'
  | 'admin-dashboard'
  | 'general';

export interface TourStep {
  id: string;
  targetSelector: string;
  title: string;
  description: string;
  /** Optional dashboard tab to activate before measuring the target element. */
  requiredTab?: string;
}

export interface TourDefinition {
  id: TourId;
  roleScope?: TourRole;
  title: string;
  steps: TourStep[];
}

export interface ContextualHelpTopic {
  id: ContextualHelpTopicId;
  title: string;
  subtitle: string;
  points: Array<{
    heading: string;
    detail: string;
  }>;
}

export const TOUR_STORAGE_KEY = 'zavii_onboarding_tours_v1';

type StoredTourCompletion = Partial<Record<TourRole, boolean>>;

function readStoredTourCompletion(): StoredTourCompletion {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TOUR_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function hasCompletedRoleTour(role: TourRole): boolean {
  const stored = readStoredTourCompletion();
  return stored[role] === true;
}

export function markRoleTourCompleted(role: TourRole): void {
  if (typeof window === 'undefined') return;
  try {
    const next: StoredTourCompletion = {
      ...readStoredTourCompletion(),
      [role]: true,
    };
    window.localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function resetRoleTour(role?: TourRole): void {
  if (typeof window === 'undefined') return;
  try {
    if (!role) {
      window.localStorage.removeItem(TOUR_STORAGE_KEY);
      return;
    }
    const next = readStoredTourCompletion();
    delete next[role];
    window.localStorage.setItem(TOUR_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions
  }
}
