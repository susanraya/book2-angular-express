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

describe("Shelf screen - books list", () => {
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
  });

  it("[AC-023] loads the shelf's books newest-first, each showing title, author and read status", async () => {
    const newerTitle = `Orbital ${crypto.randomUUID()}`;
    const newerAuthor = `Samantha Harvey ${crypto.randomUUID()}`;
    const olderTitle = `Pachinko ${crypto.randomUUID()}`;
    const olderAuthor = `Min Jin Lee ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [
        {
          id: "bk-newer",
          title: newerTitle,
          author: newerAuthor,
          isRead: false,
          createdAt: "2026-12-17T09:00:00.000Z",
        },
        {
          id: "bk-older",
          title: olderTitle,
          author: olderAuthor,
          isRead: true,
          createdAt: "2026-12-01T09:00:00.000Z",
        },
      ],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    expect(api.GET).toHaveBeenCalledWith(`/shelves/${component.shelfId()}/books`);
    expect(component.loading()).toBe(false);
    expect(component.books().length).toBe(2);
    expect(component.books()[0].id).toBe("bk-newer");
    expect(component.books()[0].is_read).toBe(false);
    expect(component.books()[1].id).toBe("bk-older");
    expect(component.books()[1].is_read).toBe(true);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain(newerTitle);
    expect(text).toContain(newerAuthor);
    expect(text).toContain(olderTitle);
    expect(text).toContain(olderAuthor);
    expect(text).toContain("Unread");
    expect(text).toContain("Read");

    const newerIndex = text.indexOf(newerTitle);
    const olderIndex = text.indexOf(olderTitle);
    expect(newerIndex).toBeGreaterThan(-1);
    expect(olderIndex).toBeGreaterThan(newerIndex);
  });

  it("[AC-024] shows an empty-shelf message when the shelf has no books", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: [],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    expect(component.loading()).toBe(false);
    expect(component.books().length).toBe(0);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("This shelf has no books yet");
  });

  it("[AC-023] shows a loading state while the books are being fetched", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    vi.mocked(api.GET).mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }) as any,
    );

    const { fixture, component } = await setup();

    expect(component.loading()).toBe(true);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Loading books");

    resolveFetch({ data: [], error: undefined, response: { status: 200 } });
    await fixture.whenStable();
    expect(component.loading()).toBe(false);
  });
});

describe("Shelf screen - add a book", () => {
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
  });

  it("[AC-020] adds a book with a title and an author to the top of the newest-first list, marked unread", async () => {
    const { fixture, component } = await setup();
    await fixture.whenStable();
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
    await fixture.whenStable();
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
    await fixture.whenStable();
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
    await fixture.whenStable();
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
    await fixture.whenStable();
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
    await fixture.whenStable();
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

describe("Shelf screen - edit a book's title and author", () => {
  function bookRow(id: string, title: string, author: string, isRead = false) {
    return {
      id,
      title,
      author,
      isRead,
      createdAt: "2026-12-01T09:00:00.000Z",
    };
  }

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-025] saves the updated title and author when both are non-empty", async () => {
    const originalTitle = `Original Title ${crypto.randomUUID()}`;
    const originalAuthor = `Original Author ${crypto.randomUUID()}`;
    const newTitle = `Updated Title ${crypto.randomUUID()}`;
    const newAuthor = `Updated Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", originalTitle, originalAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.startEdit(book);
    await fixture.whenStable();
    expect(component.editingId()).toBe("bk-1");

    component.editTitle.set(newTitle);
    component.editAuthor.set(newAuthor);

    vi.mocked(api.PATCH).mockResolvedValue({
      data: {
        id: "bk-1",
        title: newTitle,
        author: newAuthor,
        isRead: false,
        createdAt: book.added,
      },
      error: undefined,
      response: { status: 200 } as Response,
    });

    await component.saveEdit(book);
    await fixture.whenStable();

    expect(api.PATCH).toHaveBeenCalledWith("/books/bk-1", {
      body: { title: newTitle, author: newAuthor },
    });
    expect(component.editingId()).toBe(null);
    expect(component.editError()).toBe("");
    expect(component.books()[0].title).toBe(newTitle);
    expect(component.books()[0].author).toBe(newAuthor);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain(newTitle);
    expect(text).toContain(newAuthor);
  });

  it("[AC-026] rejects an edit with an empty title and leaves the book unchanged", async () => {
    const originalTitle = `Original Title ${crypto.randomUUID()}`;
    const originalAuthor = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", originalTitle, originalAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.startEdit(book);
    await fixture.whenStable();

    component.editTitle.set("");
    component.editAuthor.set(`Someone Else ${crypto.randomUUID()}`);

    await component.saveEdit(book);
    await fixture.whenStable();

    expect(api.PATCH).not.toHaveBeenCalled();
    expect(component.editingId()).toBe("bk-1");
    expect(component.editError()).toBe(
      "Both a title and an author are required. Your changes are still here.",
    );
    expect(component.books()[0].title).toBe(originalTitle);
    expect(component.books()[0].author).toBe(originalAuthor);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Both a title and an author are required. Your changes are still here.");
  });

  it("[AC-026] rejects an edit with an empty author and leaves the book unchanged", async () => {
    const originalTitle = `Original Title ${crypto.randomUUID()}`;
    const originalAuthor = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", originalTitle, originalAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.startEdit(book);
    await fixture.whenStable();

    component.editTitle.set(`Some New Title ${crypto.randomUUID()}`);
    component.editAuthor.set("");

    await component.saveEdit(book);
    await fixture.whenStable();

    expect(api.PATCH).not.toHaveBeenCalled();
    expect(component.editingId()).toBe("bk-1");
    expect(component.editError()).toBe(
      "Both a title and an author are required. Your changes are still here.",
    );
    expect(component.books()[0].title).toBe(originalTitle);
    expect(component.books()[0].author).toBe(originalAuthor);
  });

  it("[AC-026] surfaces the server's validation message and leaves the book unchanged", async () => {
    const originalTitle = `Original Title ${crypto.randomUUID()}`;
    const originalAuthor = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", originalTitle, originalAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.startEdit(book);
    await fixture.whenStable();

    component.editTitle.set(`Some New Title ${crypto.randomUUID()}`);
    component.editAuthor.set(`Some New Author ${crypto.randomUUID()}`);

    vi.mocked(api.PATCH).mockResolvedValue({
      data: undefined,
      error: { error: "validation_error", message: "Both a title and an author are required." },
      response: { status: 400 } as Response,
    });

    await component.saveEdit(book);
    await fixture.whenStable();

    expect(component.editingId()).toBe("bk-1");
    expect(component.editError()).toBe("Both a title and an author are required.");
    expect(component.books()[0].title).toBe(originalTitle);
    expect(component.books()[0].author).toBe(originalAuthor);
  });

  it("[AC-025] cancels an edit without saving, leaving the book unchanged", async () => {
    const originalTitle = `Original Title ${crypto.randomUUID()}`;
    const originalAuthor = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", originalTitle, originalAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.startEdit(book);
    await fixture.whenStable();

    component.editTitle.set(`Changed Title ${crypto.randomUUID()}`);
    component.editAuthor.set(`Changed Author ${crypto.randomUUID()}`);
    component.cancelEdit();
    await fixture.whenStable();

    expect(api.PATCH).not.toHaveBeenCalled();
    expect(component.editingId()).toBe(null);
    expect(component.books()[0].title).toBe(originalTitle);
    expect(component.books()[0].author).toBe(originalAuthor);
  });
});

describe("Shelf screen - mark a book read or unread", () => {
  function bookRow(id: string, title: string, author: string, isRead = false) {
    return {
      id,
      title,
      author,
      isRead,
      createdAt: "2026-12-01T09:00:00.000Z",
    };
  }

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-027] marks an unread book as read and shows its read status in the shelf list", async () => {
    const title = `Original Title ${crypto.randomUUID()}`;
    const author = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author, false)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    expect(book.is_read).toBe(false);

    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk-1", title, author, isRead: true, createdAt: book.added },
      error: undefined,
      response: { status: 200 } as Response,
    });

    await component.toggleRead(book);
    await fixture.whenStable();

    expect(api.PATCH).toHaveBeenCalledWith("/books/bk-1", { body: { isRead: true } });
    expect(component.books()[0].is_read).toBe(true);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Read");
    expect(text).toContain("Mark unread");
  });

  it("[AC-028] marks a read book as unread and shows its read status in the shelf list", async () => {
    const title = `Original Title ${crypto.randomUUID()}`;
    const author = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author, true)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    expect(book.is_read).toBe(true);

    vi.mocked(api.PATCH).mockResolvedValue({
      data: { id: "bk-1", title, author, isRead: false, createdAt: book.added },
      error: undefined,
      response: { status: 200 } as Response,
    });

    await component.toggleRead(book);
    await fixture.whenStable();

    expect(api.PATCH).toHaveBeenCalledWith("/books/bk-1", { body: { isRead: false } });
    expect(component.books()[0].is_read).toBe(false);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Unread");
    expect(text).toContain("Mark read");
  });

  it("[AC-027] shows an error and leaves the book unread when the server rejects the toggle", async () => {
    const title = `Original Title ${crypto.randomUUID()}`;
    const author = `Original Author ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author, false)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];

    vi.mocked(api.PATCH).mockResolvedValue({
      data: undefined,
      error: { error: "not_found", message: "That book could not be found." },
      response: { status: 404 } as Response,
    });

    await component.toggleRead(book);
    await fixture.whenStable();

    expect(component.books()[0].is_read).toBe(false);
    expect(component.notice()?.kind).toBe("error");
    expect(component.notice()?.text).toBe("That book could not be found.");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("That book could not be found.");
  });
});

describe("Shelf screen - delete a book", () => {
  function bookRow(id: string, title: string, author: string, isRead = false) {
    return {
      id,
      title,
      author,
      isRead,
      createdAt: "2026-12-01T09:00:00.000Z",
    };
  }

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-029] removes the book from the list while other books remain, after confirming deletion", async () => {
    const keptTitle = `Keeper ${crypto.randomUUID()}`;
    const keptAuthor = `Author Kept ${crypto.randomUUID()}`;
    const goneTitle = `Gone ${crypto.randomUUID()}`;
    const goneAuthor = `Author Gone ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-gone", goneTitle, goneAuthor), bookRow("bk-keep", keptTitle, keptAuthor)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const toDelete = component.books().find((b: any) => b.id === "bk-gone");

    component.askDelete(toDelete);
    await fixture.whenStable();
    expect(component.confirmId()).toBe("bk-gone");

    vi.mocked(api.DELETE).mockResolvedValue({
      data: { deleted: true },
      error: undefined,
      response: { status: 200 } as Response,
    });

    await component.deleteBook(toDelete);
    await fixture.whenStable();

    expect(api.DELETE).toHaveBeenCalledWith("/books/bk-gone");
    expect(component.confirmId()).toBe(null);
    expect(component.books().length).toBe(1);
    expect(component.books()[0].id).toBe("bk-keep");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain(keptTitle);
    expect(text).toContain("Deleted " + goneTitle);
  });

  it("[AC-029] shows an error and keeps the book when another user's book cannot be found", async () => {
    const title = `Orphan ${crypto.randomUUID()}`;
    const author = `Author Orphan ${crypto.randomUUID()}`;

    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const { fixture, component } = await setup();
    await fixture.whenStable();

    const book = component.books()[0];
    component.askDelete(book);
    await fixture.whenStable();

    vi.mocked(api.DELETE).mockResolvedValue({
      data: undefined,
      error: { error: "not_found", message: "That book could not be found." },
      response: { status: 404 } as Response,
    });

    await component.deleteBook(book);
    await fixture.whenStable();

    expect(api.DELETE).toHaveBeenCalledWith("/books/bk-1");
    expect(component.books().length).toBe(1);
    expect(component.books()[0].missing).toBe(true);
    expect(component.notice()?.kind).toBe("error");

    const text = (fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain("Not found");
  });
});

describe("Shelf screen - responsive layout and persisted data", () => {
  function bookRow(id: string, title: string, author: string, isRead = false) {
    return {
      id,
      title,
      author,
      isRead,
      createdAt: "2026-12-01T09:00:00.000Z",
    };
  }

  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PATCH).mockReset();
    vi.mocked(api.DELETE).mockReset();
  });

  it("[AC-032] stays usable and legible on a small screen: the book list and add-book form still render", async () => {
    const title = `Small Screen Book ${crypto.randomUUID()}`;
    const author = `Author ${crypto.randomUUID()}`;
    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author)],
      error: undefined,
      response: { status: 200 } as Response,
    });
    const originalWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
    window.dispatchEvent(new Event("resize"));

    const { fixture } = await setup();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector("#bookTitle")).not.toBeNull();
    expect(root.querySelector("#bookAuthor")).not.toBeNull();
    expect(root.textContent).toContain(title);
    // The layout uses responsive utility classes so content reflows instead of overflowing.
    expect(root.innerHTML).toContain("sm:px-[16px]");
    expect(root.innerHTML).toContain("sm:grid-cols-2");

    Object.defineProperty(window, "innerWidth", { configurable: true, value: originalWidth });
  });

  it("[AC-033] shows the books persisted in the database again after signing in again", async () => {
    const title = `Persisted Book ${crypto.randomUUID()}`;
    const author = `Persisted Author ${crypto.randomUUID()}`;
    vi.mocked(api.GET).mockResolvedValue({
      data: [bookRow("bk-1", title, author, true)],
      error: undefined,
      response: { status: 200 } as Response,
    });

    const first = await setup();
    await first.fixture.whenStable();
    expect(first.component.books().map((b: any) => b.id)).toEqual(["bk-1"]);
    first.fixture.destroy();
    TestBed.resetTestingModule();

    // Simulate signing in again: a fresh screen instance refetches from the API.
    const second = await setup();
    await second.fixture.whenStable();

    expect(api.GET).toHaveBeenCalledWith(`/shelves/${second.component.shelfId()}/books`);
    expect(second.component.loading()).toBe(false);
    expect(second.component.books().length).toBe(1);
    expect(second.component.books()[0].title).toBe(title);
    expect(second.component.books()[0].is_read).toBe(true);

    const text = (second.fixture.nativeElement as HTMLElement).textContent ?? "";
    expect(text).toContain(title);
  });
});
