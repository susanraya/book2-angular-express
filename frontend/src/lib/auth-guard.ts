import { inject } from "@angular/core";
import { Router, type CanActivateFn } from "@angular/router";

import { clearSessionToken, isSessionExpired, touchSessionActivity } from "@/lib/api";
import { toPath } from "@/lib/navigate";

/**
 * Guards every shelf and book page (AC-007, AC-008): without a session token, or once the
 * session has gone past its configured idle expiry (NFR-003), the visitor is sent to the
 * sign-in page instead of the page they asked for. A still-valid session is touched, so the
 * expiry clock restarts on navigation, the signal of activity we have available here.
 */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  if (isSessionExpired()) {
    clearSessionToken();
    return router.parseUrl(toPath("sign-in"));
  }

  touchSessionActivity();
  return true;
};
