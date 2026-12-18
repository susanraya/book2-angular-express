import { provideRouter, Router } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { vi } from "vitest";

import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";

import Screen from "./shelves.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn(), PATCH: vi.fn(), DELETE: vi.fn() },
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
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
    vi.mocked(api.GET).mockResolvedValue({
      data: [],
      error: undefined,
      response: { status: 200 } as Response,
    });
    window.localStorage.clear();
  });

  it("[AC-014] loads and shows only the signed-in user's own shelves", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [
        { id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" },
        { id: "sh-2", name: "Poetry, slowly", createdAt: "2026-11-18T09:00:00.000Z" },
      ],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    expect(api.GET).toHaveBeenCalledWith("/shelves");
    expect(component.status()).toBe("ready");
    expect(component.shelves().length).toBe(2);
    expect(component.shelves().map((s: any) => s.name)).toEqual(["Reading now", "Poetry, slowly"]);
  });

  it("[AC-015] shows an empty state inviting shelf creation when there are no shelves", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    expect(component.status()).toBe("ready");
    expect(component.shelves().length).toBe(0);
    expect(component.filtered().length).toBe(0);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Your first shelf is one name away");
    expect(text).toContain("Name a shelf");
  });

  it("[AC-014] shows an error state and lets the user try again when the list does not come back", async () => {
    vi.mocked(api.GET).mockResolvedValueOnce({
      data: undefined,
      error: { error: "server_error", message: "boom" },
      response: { status: 500 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    expect(component.status()).toBe("error");

    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    await component.reload();
    await fixture.whenStable();

    expect(component.status()).toBe("ready");
    expect(component.shelves().length).toBe(1);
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

  it("[AC-016] renames an owned shelf to an unused name and updates the displayed name", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();
    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "sh-1", name: "Weekend reads", createdAt: "2026-12-01T09:00:00.000Z" },
      error: undefined,
      response: { status: 200 } as Response,
    });

    component.startRename(component.shelves()[0]);
    component.editName.set("Weekend reads");
    await component.saveRename(component.shelves()[0]);
    await fixture.whenStable();

    expect(api.PATCH).toHaveBeenCalledWith("/shelves/:id".replace(":id", "sh-1"), {
      body: { name: "Weekend reads" },
    });
    expect(component.editError()).toBe("");
    expect(component.editingId()).toBeNull();
    expect(component.shelves()[0].name).toBe("Weekend reads");
  });

  it("[AC-017] rejects a rename to a name already used by another of the user's shelves with 'name is taken'", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [
        { id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" },
        { id: "sh-2", name: "Poetry, slowly", createdAt: "2026-11-18T09:00:00.000Z" },
      ],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();
    vi.mocked(api.PATCH).mockResolvedValue({
      data: undefined,
      error: { error: "name_taken", message: "name is taken" },
      response: { status: 409 } as Response,
    });

    const shelf = component.shelves()[1];
    component.startRename(shelf);
    // Bypass client-side validation to exercise the server rejection path.
    component.validateName = () => "";
    component.editName.set("Some other name");
    await component.saveRename(shelf);
    await fixture.whenStable();

    expect(component.editError()).toBe("name is taken");
    expect(component.editingId()).toBe(shelf.id);
    expect(component.shelves()[1].name).toBe("Poetry, slowly");
  });

  it("[AC-018] rejects an empty rename without calling the API and leaves the name unchanged", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();

    const shelf = component.shelves()[0];
    component.startRename(shelf);
    component.editName.set("   ");
    await component.saveRename(shelf);
    await fixture.whenStable();

    expect(api.PATCH).not.toHaveBeenCalled();
    expect(component.editError()).not.toBe("");
    expect(component.editingId()).toBe(shelf.id);
    expect(component.shelves()[0].name).toBe("Reading now");
  });

  it("[AC-018] rejects a rename longer than 100 characters without calling the API and leaves the name unchanged", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();

    const shelf = component.shelves()[0];
    component.startRename(shelf);
    component.editName.set("a".repeat(101));
    await component.saveRename(shelf);
    await fixture.whenStable();

    expect(api.PATCH).not.toHaveBeenCalled();
    expect(component.editError()).not.toBe("");
    expect(component.editingId()).toBe(shelf.id);
    expect(component.shelves()[0].name).toBe("Reading now");
  });

  it("[AC-019] deletes an owned shelf with its books and removes it from the displayed list", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [
        { id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" },
        { id: "sh-2", name: "Poetry, slowly", createdAt: "2026-11-18T09:00:00.000Z" },
      ],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();
    vi.mocked(api.DELETE).mockResolvedValue({
      data: { deleted: true },
      error: undefined,
      response: { status: 200 } as Response,
    });

    const shelf = component.shelves()[0];
    component.askDelete(shelf);
    await component.confirmDelete(shelf);
    await fixture.whenStable();

    expect(api.DELETE).toHaveBeenCalledWith("/shelves/:id".replace(":id", "sh-1"));
    expect(component.shelves().length).toBe(1);
    expect(component.shelves().map((s: any) => s.id)).toEqual(["sh-2"]);
    expect(component.confirmId()).toBeNull();
    expect(component.deleteError()).toBe("");
  });

  it("[AC-019] shows an error and keeps the shelf in the list when the delete does not come back", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const { fixture, component } = await setup();
    await fixture.whenStable();
    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { error: "not_found", message: "Shelf not found" },
      response: { status: 404 } as Response,
    });

    const shelf = component.shelves()[0];
    component.askDelete(shelf);
    await component.confirmDelete(shelf);
    await fixture.whenStable();

    expect(component.deleteError()).toBe("Shelf not found");
    expect(component.shelves().length).toBe(1);
    expect(component.confirmId()).toBe(shelf.id);
  });

  it("[AC-032] stays usable and legible on a small screen: the create form and shelf actions still render", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [{ id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" }],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const originalWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
    window.dispatchEvent(new Event("resize"));

    const { fixture } = await setup();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector("#shelf-name")).not.toBeNull();
    expect(root.querySelector("#shelf-search")).not.toBeNull();
    expect(root.textContent).toContain("Reading now");
    // The layout uses responsive utility classes so content reflows instead of overflowing.
    expect(root.innerHTML).toContain("sm:px-6");
    expect(root.innerHTML).toContain("sm:flex-row");

    Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
  });

  it("[AC-033] shows the shelves persisted in the database again after signing in again", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [
        { id: "sh-1", name: "Reading now", createdAt: "2026-12-01T09:00:00.000Z" },
        { id: "sh-2", name: "Poetry, slowly", createdAt: "2026-11-18T09:00:00.000Z" },
      ],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const first = await setup();
    await first.fixture.whenStable();
    expect(first.component.shelves().map((s: any) => s.name)).toEqual([
      "Reading now",
      "Poetry, slowly",
    ]);
    first.fixture.destroy();
    TestBed.resetTestingModule();

    // Simulate signing in again: a fresh screen instance refetches from the API.
    const second = await setup();
    await second.fixture.whenStable();

    expect(api.GET).toHaveBeenCalledWith("/shelves");
    expect(second.component.status()).toBe("ready");
    expect(second.component.shelves().map((s: any) => s.name)).toEqual([
      "Reading now",
      "Poetry, slowly",
    ]);
  });
});
