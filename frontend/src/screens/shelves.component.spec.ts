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

  it("[AC-011] creates a shelf and shows it in the list of shelves", async () => {
    const { fixture, component } = await setup();
    const before = component.shelves().length;
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: "sh-new", name: "Translated fiction", createdAt: "2026-12-18T09:00:00.000Z" },
      error: undefined,
      response: { status: 201 } as Response,
    });

    component.newName.set("Translated fiction");
    await component.createShelf();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/shelves", { body: { name: "Translated fiction" } });
    expect(component.formError()).toBe("");
    expect(component.shelves().length).toBe(before + 1);
    expect(component.shelves()[0]).toMatchObject({ id: "sh-new", name: "Translated fiction" });
    expect(component.newName()).toBe("");
  });

  it("[AC-012] rejects a duplicate shelf name with 'name is taken' and does not add a shelf", async () => {
    const { fixture, component } = await setup();
    const before = component.shelves().length;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "name_taken", message: "name is taken" },
      response: { status: 409 } as Response,
    });

    component.newName.set("Mystery novels");
    await component.createShelf();
    await fixture.whenStable();

    expect(component.formError()).toBe("name is taken");
    expect(component.shelves().length).toBe(before);
  });

  it("[AC-013] rejects an empty shelf name without calling the API", async () => {
    const { fixture, component } = await setup();
    const before = component.shelves().length;

    component.newName.set("   ");
    await component.createShelf();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.formError()).not.toBe("");
    expect(component.shelves().length).toBe(before);
  });

  it("[AC-013] rejects a shelf name longer than 100 characters without calling the API", async () => {
    const { fixture, component } = await setup();
    const before = component.shelves().length;

    component.newName.set("a".repeat(101));
    await component.createShelf();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.formError()).not.toBe("");
    expect(component.shelves().length).toBe(before);
  });

  it("[AC-013] rejects a shelf name longer than 100 characters reported by the server", async () => {
    const { fixture, component } = await setup();
    const before = component.shelves().length;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "validation_error", message: "The request failed validation" },
      response: { status: 400 } as Response,
    });

    // Bypass client-side validation to exercise the server rejection path.
    component.formError.set("");
    component.newName.set("Valid looking name");
    component.validateName = () => "";
    await component.createShelf();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalled();
    expect(component.formError()).toBe("The request failed validation");
    expect(component.shelves().length).toBe(before);
  });
});
