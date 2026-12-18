import { provideRouter } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { vi } from "vitest";

import { api } from "@/api/client";

import Screen from "./shelf-detail.component";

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

describe("Shelf screen - add a book", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-020] adds a book with a title and an author to the top of the newest-first list, marked unread", async () => {
    const { fixture, component } = await setup();
    const title = `The Bee Sting ${crypto.randomUUID()}`;
    const author = `Paul Murray ${crypto.randomUUID()}`;
    const booksBefore = component.books().length;

    vi.mocked(api.POST).mockResolvedValue({
      data: {
        id: "bk-new",
        title,
        author,
        isRead: false,
        createdAt: "2026-12-18T09:00:00.000Z",
      },
      error: undefined,
      response: { status: 201 } as Response,
    });

    component.newTitle.set(title);
    component.newAuthor.set(author);
    await component.addBook();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith(`/shelves/${component.shelfId()}/books`, {
      body: { title, author },
    });
    expect(component.books().length).toBe(booksBefore + 1);
    expect(component.books()[0].title).toBe(title);
    expect(component.books()[0].author).toBe(author);
    expect(component.books()[0].is_read).toBe(false);
    expect(component.titleError()).toBe("");
    expect(component.authorError()).toBe("");
    expect(component.newTitle()).toBe("");
    expect(component.newAuthor()).toBe("");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain(title);
  });

  it("[AC-021] shows a validation message and adds nothing when the title is missing", async () => {
    const { fixture, component } = await setup();
    const booksBefore = component.books().length;

    component.newTitle.set("");
    component.newAuthor.set(`Someone ${crypto.randomUUID()}`);
    await component.addBook();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.books().length).toBe(booksBefore);
    expect(component.titleError()).toBe("Enter the book title.");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Enter the book title.");
  });

  it("[AC-021] shows a validation message and adds nothing when the author is missing", async () => {
    const { fixture, component } = await setup();
    const booksBefore = component.books().length;

    component.newTitle.set(`Some Title ${crypto.randomUUID()}`);
    component.newAuthor.set("");
    await component.addBook();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.books().length).toBe(booksBefore);
    expect(component.authorError()).toBe("Enter the author.");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Enter the author.");
  });

  it("[AC-021] shows a validation message and adds nothing when both title and author are missing", async () => {
    const { fixture, component } = await setup();
    const booksBefore = component.books().length;

    component.newTitle.set("");
    component.newAuthor.set("");
    await component.addBook();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.books().length).toBe(booksBefore);
    expect(component.titleError()).toBe("Enter the book title.");
    expect(component.authorError()).toBe("Enter the author.");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Nothing added. A book needs both a title and an author.");
  });

  it("[AC-022] tells me the shelf is full and adds nothing when the server rejects it as shelf-full", async () => {
    const { fixture, component } = await setup();
    const booksBefore = component.books().length;

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "shelf_full", message: "This shelf has reached its book limit" },
      response: { status: 409 } as Response,
    });

    component.newTitle.set(`Some Title ${crypto.randomUUID()}`);
    component.newAuthor.set(`Some Author ${crypto.randomUUID()}`);
    await component.addBook();
    await fixture.whenStable();

    expect(component.books().length).toBe(booksBefore);
    expect(component.notice()?.kind).toBe("error");
    expect(component.notice()?.text).toBe("This shelf has reached its book limit");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("This shelf has reached its book limit");
  });

  it("[AC-021] surfaces the server's validation message and adds nothing when the server rejects it", async () => {
    const { fixture, component } = await setup();
    const booksBefore = component.books().length;

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "validation_error", message: "Both a title and an author are required." },
      response: { status: 400 } as Response,
    });

    component.newTitle.set(`Some Title ${crypto.randomUUID()}`);
    component.newAuthor.set(`Some Author ${crypto.randomUUID()}`);
    await component.addBook();
    await fixture.whenStable();

    expect(component.books().length).toBe(booksBefore);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Both a title and an author are required.");
  });
});
