import { TestBed } from "@angular/core/testing";
import { provideRouter, Router, type UrlTree } from "@angular/router";

import { clearSessionToken, setSessionToken, SESSION_IDLE_MS } from "@/lib/api";

import { authGuard } from "./auth-guard";

function runGuard(): boolean | UrlTree {
  return TestBed.runInInjectionContext(() => authGuard(null as never, null as never)) as
    boolean | UrlTree;
}

describe("authGuard", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    window.localStorage.clear();
  });

  it("[AC-007] redirects to the sign-in page when there is no session token", () => {
    clearSessionToken();

    const result = runGuard();

    const router = TestBed.inject(Router);
    expect(result).toEqual(router.parseUrl("/sign-in"));
  });

  it("[AC-007] lets a signed-in visitor through to a shelf or book page", () => {
    setSessionToken(crypto.randomUUID());

    const result = runGuard();

    expect(result).toBe(true);
  });

  it("[AC-008] redirects to the sign-in page once the session has been idle past its expiry", () => {
    setSessionToken(crypto.randomUUID());
    const longAgo = Date.now() - SESSION_IDLE_MS - 1000;
    window.localStorage.setItem("session_last_activity", String(longAgo));

    const result = runGuard();

    const router = TestBed.inject(Router);
    expect(result).toEqual(router.parseUrl("/sign-in"));
  });

  it("[AC-008] refreshes the session's activity when a valid session is used", () => {
    setSessionToken(crypto.randomUUID());
    const earlier = Date.now() - 1000;
    window.localStorage.setItem("session_last_activity", String(earlier));

    const result = runGuard();

    expect(result).toBe(true);
    const stored = Number(window.localStorage.getItem("session_last_activity"));
    expect(stored).toBeGreaterThan(earlier);
  });
});
