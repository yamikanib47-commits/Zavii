export type LaunchMode = 'waitlist' | 'live';

/**
 * Single configuration setting controlling Zavii's public landing page mode.
 * Set to 'waitlist' for pre-launch early access registration, or 'live' for
 * immediate marketplace and onboarding access.
 */
export const LAUNCH_MODE: LaunchMode = 'waitlist';

export function resolveInitialLaunchMode(): LaunchMode {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('mode');
    if (param === 'live' || param === 'waitlist') {
      return param;
    }
  }
  return LAUNCH_MODE;
}
