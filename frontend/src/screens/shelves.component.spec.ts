import { provideRouter, Router } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { vi } from "vitest";

import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./shelves.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

async function setup() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Screen);
  const component = fixture.componentInstance as InstanceType<typeof Screen> & Record<string, any>;
  await fixture.whenStable();
  return { fixture, component };
}

describe("My shelves screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    window.localStorage.clear();
  });

  it("[AC-006] signing out calls the logout endpoint, clears the session token, and returns to sign-in", async () => {
    setSessionToken(crypto.randomUUID());
    const { fixture, component } = await setup();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);
    vi.mocked(api.POST).mockResolvedValue({
      data: { loggedOut: true },
      error: undefined,
      response: { status: 200 } as Response,
    });

    await component.signOut();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/logout");
    expect(getSessionToken()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
  });

  it("[AC-006] still ends the local session and returns to sign-in when the logout call fails", async () => {
    setSessionToken(crypto.randomUUID());
    const { fixture, component } = await setup();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);
    vi.mocked(api.POST).mockRejectedValue(new Error("network down"));

    await component.signOut();
    await fixture.whenStable();

    expect(getSessionToken()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith("/sign-in");
  });
});
