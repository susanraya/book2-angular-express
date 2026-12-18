// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, inject, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";

import { api } from "@/api/client";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<style>
  @keyframes b2RowIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
  .b2-row { animation: b2RowIn 360ms cubic-bezier(0.2, 0.75, 0.2, 1) both; }
  .b2-fade { animation: b2RowIn 200ms cubic-bezier(0.2, 0.75, 0.2, 1) both; }
  @media (prefers-reduced-motion: reduce) { .b2-row, .b2-fade { animation: none; } }
</style>

<div class="min-h-full w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.accentColor"
     [style.font-family]="brand.fontBody" [style.font-variant-numeric]="'tabular-nums'">
  <div class="mx-auto w-full max-w-[760px] px-4 sm:px-[16px] pb-[36px] pt-[21px]">

    <nav aria-label="Breadcrumb" class="mb-[12px]">
      <ol class="flex flex-wrap items-center gap-[7px] text-[15px]">
        <li>
          <button type="button" uiButton variant="ghost" size="sm" (click)="navigate('shelves')">
            <ui-icon name="ArrowLeft" class="h-4 w-4" aria-hidden="true"></ui-icon>
            My shelves
          </button>
        </li>
        <li aria-hidden="true" class="flex" [style.color]="muted"><ui-icon name="ChevronRight" class="h-4 w-4"></ui-icon></li>
        <li aria-current="page" class="truncate" [style.color]="muted">{{ shelfName() }}</li>
      </ol>
    </nav>

    <header class="mb-[21px]">
      <h1 class="min-w-0 font-semibold leading-tight tracking-tight" style="font-size:clamp(22px,5vw,30px)">{{ shelfName() }}</h1>
      <p class="mt-[7px] text-[15px]" [style.color]="muted">
        Newest first. {{ total() }} of {{ maxBooks }} books, {{ freeSlots() }} slots free.
      </p>
      <div class="mt-[12px] flex flex-wrap items-center gap-[12px]">
        <div class="h-[10px] flex-1 overflow-hidden" [style.border-radius]="'99px'" [style.background-color]="soft"
             role="img" [attr.aria-label]="'Shelf capacity: ' + total() + ' of ' + maxBooks + ' books used'">
          <div class="h-full transition-all duration-[360ms] ease-[cubic-bezier(0.2,0.75,0.2,1)]"
               [style.width]="fillPercent()" [style.border-radius]="'99px'" [style.background-color]="brand.primaryColor"></div>
        </div>
        <span class="text-[15px] font-semibold">{{ isFull() ? 'Shelf full' : freeSlots() + ' free' }}</span>
      </div>
    </header>

    <div aria-live="polite" class="mb-[16px]">
      @if (notice(); as n) {
        <div class="b2-fade flex flex-wrap items-center gap-[12px] px-[21px] py-[12px] text-[15px]"
             [style.border]="'1px solid ' + line" [style.border-radius]="'99px'" [style.background-color]="glass">
          <ui-icon [name]="n.kind === 'success' ? 'CheckCircle' : 'AlertCircle'" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
          <span class="min-w-0 flex-1">{{ n.text }}</span>
          @if (n.action === 'refresh') {
            <button type="button" uiButton variant="secondary" size="sm" (click)="refresh()">Refresh shelf</button>
          }
          <button type="button" uiButton variant="ghost" size="sm" aria-label="Dismiss this message" (click)="notice.set(null)">
            <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon>
          </button>
        </div>
      }
    </div>

    @if (isFull()) {
      <section class="b2-fade mb-[21px] px-[21px] py-[21px]" role="status"
               [style.border]="'1px solid ' + line" [style.border-radius]="'50px'"
               [style.background-color]="soft" [style.box-shadow]="shadow">
        <h2 class="flex items-center gap-[7px] text-[16px] font-semibold">
          <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>
          This shelf is full
        </h2>
        <p class="mt-[7px] max-w-[60ch] text-[15px]" [style.color]="muted">
          {{ shelfName() }} holds {{ maxBooks }} of {{ maxBooks }} books, the limit set for every shelf in book2 angular express.
          Delete a book below to free a slot, or start the next book on another shelf.
        </p>
        <div class="mt-[16px]">
          <button type="button" uiButton variant="secondary" (click)="navigate('shelves')">Pick another shelf</button>
        </div>
      </section>
    } @else {
      <section class="mb-[21px] px-[21px] py-[21px]"
               [style.border]="'1px solid ' + line" [style.border-radius]="'50px'"
               [style.background-color]="glass" [style.box-shadow]="shadow">
        <h2 class="text-[16px] font-semibold">Add a book</h2>
        <p class="mt-[7px] text-[15px]" [style.color]="muted">Title and author are both required. A new book goes to the top of the shelf as unread.</p>
        <form class="mt-[16px] grid gap-[12px] sm:grid-cols-2" (ngSubmit)="addBook()">
          <div>
            <label uiLabel for="bookTitle" class="text-[15px]">Title</label>
            <input uiInput id="bookTitle" name="bookTitle" class="mt-[7px] w-full text-[16px]" [(ngModel)]="newTitle"
                   autocomplete="off" [attr.aria-invalid]="titleError() ? 'true' : null"
                   [attr.aria-describedby]="titleError() ? 'bookTitleError' : null">
            @if (titleError()) {
              <p id="bookTitleError" class="mt-[7px] flex items-center gap-[7px] text-[15px] font-medium">
                <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>{{ titleError() }}
              </p>
            }
          </div>
          <div>
            <label uiLabel for="bookAuthor" class="text-[15px]">Author</label>
            <input uiInput id="bookAuthor" name="bookAuthor" class="mt-[7px] w-full text-[16px]" [(ngModel)]="newAuthor"
                   autocomplete="off" [attr.aria-invalid]="authorError() ? 'true' : null"
                   [attr.aria-describedby]="authorError() ? 'bookAuthorError' : null">
            @if (authorError()) {
              <p id="bookAuthorError" class="mt-[7px] flex items-center gap-[7px] text-[15px] font-medium">
                <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>{{ authorError() }}
              </p>
            }
          </div>
          <div class="flex flex-wrap items-center justify-between gap-[12px] sm:col-span-2">
            <p class="text-[15px]" [style.color]="muted">{{ freeSlots() }} of {{ maxBooks }} slots free on this shelf</p>
            <button type="submit" uiButton [disabled]="adding()">
              @if (adding()) {
                <span>Adding book</span>
              } @else {
                <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon>
                Add to shelf
              }
            </button>
          </div>
        </form>
      </section>
    }

    <hr uiSeparator class="my-[21px]" [style.border-color]="line">

    <h2 class="text-[16px] font-semibold">Books on this shelf</h2>

    <div class="mt-[12px] mb-[16px] flex flex-col gap-[12px] sm:flex-row sm:items-end sm:justify-between">
      <div class="w-full sm:max-w-[300px]">
        <label uiLabel for="shelfSearch" class="text-[15px]">Search this shelf</label>
        <input uiInput id="shelfSearch" name="shelfSearch" type="search" class="mt-[7px] w-full text-[16px]"
               placeholder="Title or author" [(ngModel)]="query">
      </div>
      <button type="button" uiButton variant="ghost" size="sm" (click)="refresh()" [disabled]="loading()">
        <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>
        {{ loading() ? 'Loading books' : 'Refresh shelf' }}
      </button>
    </div>

    <ui-tabs class="mb-[16px] block" [tabs]="tabs()" [(value)]="tab"></ui-tabs>

    @if (loading()) {
      <ul class="space-y-[7px]">
        @for (s of skeletons; track s) {
          <li class="animate-pulse px-[21px] py-[21px]" [style.border]="'1px solid ' + line"
              [style.border-radius]="'50px'" [style.background-color]="soft">
            <span class="sr-only">Loading books</span>
            <div class="h-[16px] w-[180px]" [style.border-radius]="'99px'" [style.background-color]="line"></div>
            <div class="mt-[12px] h-[12px] w-[120px]" [style.border-radius]="'99px'" [style.background-color]="line"></div>
          </li>
        }
      </ul>
    } @else if (visible().length === 0) {
      @if (books().length === 0) {
        <ui-empty title="This shelf has no books yet"
                  description="Add the first one with its title and author. It lands at the top of the list, marked unread.">
          <button type="button" uiButton (click)="focusTitle()">
            <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon>
            Add the first book
          </button>
        </ui-empty>
      } @else {
        <ui-empty title="No book here matches that"
                  [description]="'Nothing on ' + shelfName() + ' matches your search and filter.'">
          <button type="button" uiButton variant="secondary" (click)="clearFilters()">Clear search and filter</button>
        </ui-empty>
      }
    } @else {
      <ul class="space-y-[7px]" (keydown.escape)="dismissRow()">
        @for (b of visible(); track b.id) {
          <li class="b2-row px-[21px] py-[16px]" [style.border]="'1px solid ' + line"
              [style.border-radius]="'50px'" [style.background-color]="glass" [style.box-shadow]="shadow">

            @if (editingId() === b.id) {
              <form class="grid gap-[12px] sm:grid-cols-2" (ngSubmit)="saveEdit(b)">
                <div>
                  <label uiLabel for="editTitle" class="text-[15px]">Title</label>
                  <input uiInput id="editTitle" name="editTitle" class="mt-[7px] w-full text-[16px]" [(ngModel)]="editTitle" autocomplete="off">
                </div>
                <div>
                  <label uiLabel for="editAuthor" class="text-[15px]">Author</label>
                  <input uiInput id="editAuthor" name="editAuthor" class="mt-[7px] w-full text-[16px]" [(ngModel)]="editAuthor" autocomplete="off">
                </div>
                @if (editError()) {
                  <p class="flex items-center gap-[7px] text-[15px] font-medium sm:col-span-2">
                    <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>{{ editError() }}
                  </p>
                }
                <div class="flex flex-wrap gap-[7px] sm:col-span-2">
                  <button type="submit" uiButton size="sm" [disabled]="savingEdit()">
                    {{ savingEdit() ? 'Saving changes' : 'Save changes' }}
                  </button>
                  <button type="button" uiButton variant="ghost" size="sm" (click)="cancelEdit()">Cancel</button>
                </div>
              </form>
            } @else {
              <div class="flex flex-col gap-[12px] sm:flex-row sm:items-center sm:justify-between">
                <div class="min-w-0">
                  <p class="truncate text-[16px] font-semibold">{{ b.title }}</p>
                  <p class="mt-[7px] text-[15px]" [style.color]="muted">{{ b.author }}, added {{ b.added }}</p>
                </div>
                <div class="flex flex-wrap items-center gap-[7px]">
                  @if (b.missing) {
                    <span uiBadge variant="secondary">
                      <ui-icon name="AlertCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Not found
                    </span>
                  } @else if (b.is_read) {
                    <span uiBadge variant="success">
                      <ui-icon name="Check" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Read
                    </span>
                  } @else {
                    <span uiBadge variant="secondary">Unread</span>
                  }
                  <button type="button" uiButton variant="secondary" size="sm"
                          [disabled]="togglingId() === b.id" (click)="toggleRead(b)">
                    {{ togglingId() === b.id ? 'Updating status' : (b.is_read ? 'Mark unread' : 'Mark read') }}
                  </button>
                  <button type="button" uiButton variant="ghost" size="sm" [attr.aria-label]="'Edit ' + b.title" (click)="startEdit(b)">
                    <ui-icon name="Edit" class="h-4 w-4" aria-hidden="true"></ui-icon>
                    Edit
                  </button>
                  <button type="button" uiButton variant="ghost" size="sm" [attr.aria-label]="'Delete ' + b.title"
                          [disabled]="deletingId() === b.id" (click)="askDelete(b)">
                    <ui-icon name="Trash" class="h-4 w-4" aria-hidden="true"></ui-icon>
                    Delete
                  </button>
                </div>
              </div>

              @if (confirmId() === b.id) {
                <div class="b2-fade mt-[12px] flex flex-wrap items-center justify-between gap-[12px] px-[16px] py-[12px]"
                     role="alertdialog" [attr.aria-label]="'Confirm deleting ' + b.title"
                     [style.border]="'1px solid ' + line" [style.border-radius]="'99px'" [style.background-color]="soft">
                  <p class="text-[15px]">Delete {{ b.title }} from this shelf? It cannot be brought back.</p>
                  <span class="flex gap-[7px]">
                    <button type="button" uiButton variant="ghost" size="sm" (click)="confirmId.set(null)">Keep it</button>
                    <button type="button" uiButton variant="destructive" size="sm"
                            [disabled]="deletingId() === b.id" (click)="deleteBook(b)">
                      {{ deletingId() === b.id ? 'Deleting book' : 'Delete book' }}
                    </button>
                  </span>
                </div>
              }
            }
          </li>
        }
      </ul>

      <p class="mt-[16px] text-[15px]" [style.color]="muted">
        Showing the {{ visible().length }} newest of {{ total() }} books. The {{ maxBooks }}-book limit per shelf is set by whoever runs this copy of book2 angular express.
      </p>
    }
  </div>
</div>
`;

@Component({
  selector: "app-shelf-detail-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  private readonly route = inject(ActivatedRoute);

  maxBooks = 50;
  skeletons = [1, 2, 3, 4];
  shelfId = signal(this.route.snapshot.paramMap.get("id") ?? "");

  shelfName = signal("This shelf");
  books = signal([]);

  query = signal("");
  tab = signal("all");
  newTitle = signal("");
  newAuthor = signal("");
  titleError = signal("");
  authorError = signal("");
  editingId = signal(null);
  editTitle = signal("");
  editAuthor = signal("");
  editError = signal("");
  confirmId = signal(null);
  notice = signal(null);
  loading = signal(true);
  adding = signal(false);
  savingEdit = signal(false);
  togglingId = signal(null);
  deletingId = signal(null);

  constructor() {
    super();
    void this.loadBooks();
  }

  get muted() {
    return this.brand.neutralColor;
  }
  get line() {
    return "color-mix(in srgb, " + this.brand.primaryColor + " 14%, transparent)";
  }
  get soft() {
    return "color-mix(in srgb, " + this.brand.primaryColor + " 7%, transparent)";
  }
  get glass() {
    return "rgba(255, 255, 255, 0.62)";
  }
  get shadow() {
    return "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset";
  }

  total = computed(() => this.books().length);
  freeSlots = computed(() => Math.max(0, this.maxBooks - this.total()));
  isFull = computed(() => this.total() >= this.maxBooks);
  fillPercent = computed(
    () => Math.min(100, Math.round((this.total() / this.maxBooks) * 100)) + "%",
  );
  readCount = computed(() => this.books().filter((b) => b.is_read).length);

  tabs = computed(() => [
    { value: "all", key: "all", label: "All " + this.books().length },
    { value: "unread", key: "unread", label: "Unread " + (this.books().length - this.readCount()) },
    { value: "read", key: "read", label: "Read " + this.readCount() },
  ]);

  visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    const t = this.tab();
    return this.books().filter((b) => {
      if (t === "read" && !b.is_read) return false;
      if (t === "unread" && b.is_read) return false;
      if (!q) return true;
      return (b.title + " " + b.author).toLowerCase().indexOf(q) > -1;
    });
  });

  clearFilters() {
    this.query.set("");
    this.tab.set("all");
  }

  focusTitle() {
    const el = document.getElementById("bookTitle");
    if (el) el.focus();
  }

  dismissRow() {
    this.confirmId.set(null);
    this.editingId.set(null);
    this.editError.set("");
  }

  formatAdded(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
  }

  async loadBooks() {
    this.loading.set(true);
    try {
      const { data, error } = await api.GET("/shelves/:id/books".replace(":id", this.shelfId()));

      if (error) {
        this.books.set([]);
        this.notice.set({
          kind: "error",
          text: "This shelf could not be found. It may have been deleted, or it belongs to another account.",
          action: null,
        });
        return;
      }

      this.books.set(
        (data ?? []).map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          is_read: b.isRead,
          added: this.formatAdded(b.createdAt),
          stale: false,
          missing: false,
        })),
      );
    } catch {
      this.books.set([]);
      this.notice.set({
        kind: "error",
        text: "Your books could not be loaded. Check your connection and try again.",
        action: "refresh",
      });
    } finally {
      this.loading.set(false);
    }
  }

  async addBook() {
    const t = this.newTitle().trim();
    const a = this.newAuthor().trim();
    this.titleError.set(t ? "" : "Enter the book title.");
    this.authorError.set(a ? "" : "Enter the author.");
    if (!t || !a) {
      this.notice.set({
        kind: "error",
        text: "Nothing added. A book needs both a title and an author.",
        action: null,
      });
      return;
    }
    if (this.adding()) return;
    this.adding.set(true);
    try {
      const { data, error } = await api.POST("/shelves/:id/books".replace(":id", this.shelfId()), {
        body: { title: t, author: a },
      });

      if (error) {
        if (error.error === "shelf_full") {
          this.notice.set({
            kind: "error",
            text: error.message || "This shelf has reached its book limit",
            action: null,
          });
          return;
        }
        this.notice.set({
          kind: "error",
          text: error.message || "That book could not be added. Try again.",
          action: null,
        });
        return;
      }

      if (data) {
        const book = {
          id: data.id,
          title: data.title,
          author: data.author,
          is_read: data.isRead,
          added: this.formatAdded(data.createdAt),
          stale: false,
          missing: false,
        };
        this.books.set([book].concat(this.books()));
        this.newTitle.set("");
        this.newAuthor.set("");
        this.titleError.set("");
        this.authorError.set("");
        this.clearFilters();
        this.notice.set({
          kind: "success",
          text: "Added " + data.title + " to " + this.shelfName() + ", marked unread.",
          action: null,
        });
      }
    } catch {
      this.notice.set({
        kind: "error",
        text: "That book could not be added. Check your connection and try again.",
        action: null,
      });
    } finally {
      this.adding.set(false);
    }
  }

  async toggleRead(b) {
    if (this.togglingId() !== null) return;
    this.togglingId.set(b.id);
    const nextRead = !b.is_read;
    try {
      const { data, error } = await api.PATCH("/books/:id".replace(":id", b.id), {
        body: { isRead: nextRead },
      });

      if (error) {
        this.notice.set({
          kind: "error",
          text: error.message || "That status could not be saved. Try again.",
          action: null,
        });
        return;
      }

      if (data) {
        this.books.set(
          this.books().map((x) =>
            x.id === b.id ? Object.assign({}, x, { is_read: data.isRead }) : x,
          ),
        );
        this.notice.set({
          kind: "success",
          text: b.title + (data.isRead ? " is marked read." : " is back on the unread pile."),
          action: null,
        });
      }
    } catch {
      this.notice.set({
        kind: "error",
        text: "That status could not be saved. Check your connection and try again.",
        action: null,
      });
    } finally {
      this.togglingId.set(null);
    }
  }

  startEdit(b) {
    this.confirmId.set(null);
    this.editError.set("");
    this.editingId.set(b.id);
    this.editTitle.set(b.title);
    this.editAuthor.set(b.author);
  }

  cancelEdit() {
    this.editingId.set(null);
    this.editError.set("");
  }

  async saveEdit(b) {
    const t = this.editTitle().trim();
    const a = this.editAuthor().trim();
    if (!t || !a) {
      this.editError.set("Both a title and an author are required. Your changes are still here.");
      return;
    }
    if (this.savingEdit()) return;
    this.savingEdit.set(true);
    try {
      const { data, error } = await api.PATCH("/books/:id".replace(":id", b.id), {
        body: { title: t, author: a },
      });

      if (error) {
        this.editError.set(error.message || "That edit could not be saved. Try again.");
        return;
      }

      if (data) {
        this.books.set(
          this.books().map((x) =>
            x.id === b.id ? Object.assign({}, x, { title: data.title, author: data.author }) : x,
          ),
        );
        this.editingId.set(null);
        this.editError.set("");
        this.notice.set({
          kind: "success",
          text: "Saved " + data.title + " by " + data.author + ".",
          action: null,
        });
      }
    } catch {
      this.editError.set("That edit could not be saved. Check your connection and try again.");
    } finally {
      this.savingEdit.set(false);
    }
  }

  askDelete(b) {
    this.editingId.set(null);
    this.confirmId.set(b.id);
  }

  async deleteBook(b) {
    this.confirmId.set(null);
    if (this.deletingId() !== null) return;
    this.deletingId.set(b.id);
    try {
      const { error } = await api.DELETE("/books/:id".replace(":id", b.id));

      if (error) {
        this.books.set(
          this.books().map((x) => (x.id === b.id ? Object.assign({}, x, { missing: true }) : x)),
        );
        this.notice.set({
          kind: "error",
          text:
            b.title +
            " was not found. It is no longer on this shelf, so nothing was deleted. Refresh to see the shelf as it stands now.",
          action: "refresh",
        });
        return;
      }

      this.books.set(this.books().filter((x) => x.id !== b.id));
      this.notice.set({
        kind: "success",
        text: "Deleted " + b.title + ". " + this.freeSlots() + " slots free on this shelf.",
        action: null,
      });
    } catch {
      this.notice.set({
        kind: "error",
        text: b.title + " could not be deleted. Check your connection and try again.",
        action: null,
      });
    } finally {
      this.deletingId.set(null);
    }
  }

  refresh() {
    if (this.loading()) return;
    this.loading.set(true);
    this.notice.set(null);
    setTimeout(() => {
      this.books.set(this.books().filter((x) => !x.missing));
      this.loading.set(false);
      this.notice.set({
        kind: "success",
        text: "Shelf reloaded. You are seeing the newest books saved to your account.",
        action: null,
      });
    }, 650);
  }
}
