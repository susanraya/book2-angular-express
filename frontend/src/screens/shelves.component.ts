// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Component, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<style>
  @keyframes b2-row-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes b2-pulse { 0%, 100% { opacity: .45; } 50% { opacity: .8; } }
  .b2-row-in { animation: b2-row-in 360ms cubic-bezier(0.2, 0.75, 0.2, 1); }
  .b2-skel { animation: b2-pulse 1200ms cubic-bezier(0.2, 0.75, 0.2, 1) infinite; }
  .b2-row { transition: transform 200ms cubic-bezier(0.2, 0.75, 0.2, 1), background-color 200ms cubic-bezier(0.2, 0.75, 0.2, 1); }
  .b2-row:hover { transform: translateY(-1px); }
  .b2-link { text-align: left; border-radius: 99px; }
  .b2-link:hover { text-decoration: underline; text-underline-offset: 4px; }
  :where(button, a, input, select, textarea):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; border-radius: 99px; }
  .b2-toast { animation: b2-row-in 200ms cubic-bezier(0.2, 0.75, 0.2, 1); }
  @media (prefers-reduced-motion: reduce) {
    .b2-row-in, .b2-skel, .b2-toast { animation: none; }
    .b2-row, .b2-row:hover { transition: none; transform: none; }
  }
</style>

<div class="min-h-screen w-full" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <div class="mx-auto w-full max-w-3xl px-4 sm:px-6" style="padding-top:clamp(20px,4vw,36px);padding-bottom:clamp(20px,4vw,36px)">

    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <h1 class="font-semibold tracking-tight" style="font-size:clamp(24px,5vw,32px);line-height:1.2">My shelves</h1>
        <p class="mt-2" style="font-size:15px" [style.color]="muted">
          Signed in as {{ userEmail }}. Only your own shelves and books are shown here.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <span class="inline-flex items-center gap-2 px-4 py-2" style="font-size:15px;border-radius:99px" [style.color]="muted" [style.border]="hairline">
          <ui-icon name="Clock" class="h-4 w-4" aria-hidden="true"></ui-icon>
          Synced {{ lastSynced() }}
        </span>
        <button uiButton variant="secondary" (click)="signOut()">
          <ui-icon name="ArrowLeft" class="h-4 w-4" aria-hidden="true"></ui-icon>
          Sign out
        </button>
      </div>
    </header>

    @if (notice()) {
      <div class="b2-row-in mt-5 flex items-start justify-between gap-4 px-6 py-4" role="status"
           style="border-radius:50px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">
        <p class="flex items-start gap-3" style="font-size:15px">
          <ui-icon name="AlertCircle" class="h-5 w-5 shrink-0" aria-hidden="true"></ui-icon>
          <span>We could not open that shelf. It was not found, so it has either been deleted or it belongs to another account.</span>
        </p>
        <button uiButton variant="ghost" size="sm" aria-label="Dismiss the shelf-not-found notice" (click)="notice.set(false)">
          <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon>
        </button>
      </div>
    }

    <section class="mt-9 px-7 py-6" aria-labelledby="create-heading"
             style="border-radius:50px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">
      <h2 id="create-heading" class="font-semibold" style="font-size:16px">Create a shelf</h2>
      <p class="mt-2" style="font-size:15px" [style.color]="muted">Give it a name you will recognise later, up to 100 characters.</p>

      <form class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end" (ngSubmit)="createShelf()">
        <div class="flex-1">
          <label uiLabel for="shelf-name" style="font-size:15px">Shelf name</label>
          <input uiInput id="shelf-name" name="shelfName" class="mt-2 w-full" maxlength="120"
                 [(ngModel)]="newName" [attr.aria-invalid]="formError() ? 'true' : null"
                 [attr.aria-describedby]="formError() ? 'shelf-name-error' : 'shelf-name-count'"
                 placeholder="Translated fiction" />
          @if (formError()) {
            <p id="shelf-name-error" class="mt-2 flex items-start gap-2 font-medium" style="font-size:15px" role="alert">
              <ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
              {{ formError() }}
            </p>
          } @else {
            <p id="shelf-name-count" class="mt-2" style="font-size:15px;font-variant-numeric:tabular-nums" [style.color]="muted">
              {{ newName().length }} of 100 characters used
            </p>
          }
        </div>
        <button uiButton type="submit" class="shrink-0" [disabled]="creating()">
          @if (creating()) { <span>Creating shelf</span> } @else {
            <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon>
            <span>Create shelf</span>
          }
        </button>
      </form>
    </section>

    <section class="mt-9" aria-labelledby="shelves-heading">
      <div class="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="shelves-heading" class="font-semibold" style="font-size:16px">Your shelves</h2>
        <p style="font-size:15px;font-variant-numeric:tabular-nums" [style.color]="muted">
          {{ shelves().length }} shelves, {{ totalBooks() }} books, {{ maxBooks }} books per shelf
        </p>
      </div>

      <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div class="sm:w-72">
          <label uiLabel for="shelf-search" style="font-size:15px">Find a shelf</label>
          <input uiInput id="shelf-search" name="shelfSearch" type="search" class="mt-2 w-full" [(ngModel)]="query" placeholder="Search by name" />
        </div>
        <ui-tabs [tabs]="tabs" [(value)]="tab"></ui-tabs>
      </div>

      @if (status() === 'loading') {
        <ul class="mt-5 space-y-3" aria-busy="true" aria-label="Loading your shelves">
          @for (n of [1, 2, 3]; track n) {
            <li class="b2-skel" style="height:84px;border-radius:99px" [style.border]="hairline" [style.background-color]="surface"></li>
          }
        </ul>
        <p class="mt-3" style="font-size:15px" [style.color]="muted">Reading your shelves from the library.</p>
      } @else if (status() === 'error') {
        <div class="mt-5 px-7 py-6" role="alert" style="border-radius:50px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">
          <h3 class="flex items-center gap-3 font-semibold" style="font-size:16px">
            <ui-icon name="AlertCircle" class="h-5 w-5" aria-hidden="true"></ui-icon>
            The shelf list did not come back
          </h3>
          <p class="mt-2" style="font-size:15px" [style.color]="muted">
            The server closed the connection before it answered. Nothing was changed, and every shelf is still saved. Try again in a moment.
          </p>
          <button uiButton class="mt-5" (click)="reload()">Try again</button>
        </div>
      } @else if (filtered().length === 0 && shelves().length === 0) {
        <div class="mt-5 px-7 py-9" style="border-radius:50px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">
          <ui-empty title="Your first shelf is one name away"
                    description="Shelves group your books: one for what you are reading now, one for poetry, one for the pile by the bed.">
            <button uiButton (click)="focusNewShelf()">
              <ui-icon name="Plus" class="h-4 w-4" aria-hidden="true"></ui-icon>
              Name a shelf
            </button>
          </ui-empty>
        </div>
      } @else if (filtered().length === 0) {
        <div class="mt-5 px-7 py-9" style="border-radius:50px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">
          <ui-empty title="No shelf matches that"
                    description="Nothing here is named like your search, in this filter. Clear it to see all of your shelves again.">
            <button uiButton variant="secondary" (click)="clearFilters()">Clear search and filter</button>
          </ui-empty>
        </div>
      } @else {
        <ul class="mt-5 space-y-3">
          @for (s of filtered(); track s.id) {
            <li class="b2-row px-7 py-5" [class.b2-row-in]="s.id === justAdded()"
                style="border-radius:99px" [style.border]="hairline" [style.background-color]="surface" [style.box-shadow]="glass">

              @if (editingId() === s.id) {
                <form class="flex flex-col gap-3 sm:flex-row sm:items-end" (ngSubmit)="saveRename(s)" (keydown.escape)="cancelRename()">
                  <div class="flex-1">
                    <label uiLabel [attr.for]="'rename-' + s.id" style="font-size:15px">New name for {{ s.name }}</label>
                    <input uiInput [id]="'rename-' + s.id" name="renameName" class="mt-2 w-full" maxlength="120"
                           [(ngModel)]="editName" [attr.aria-invalid]="editError() ? 'true' : null"
                           [attr.aria-describedby]="editError() ? 'rename-error-' + s.id : null" />
                    @if (editError()) {
                      <p [id]="'rename-error-' + s.id" class="mt-2 flex items-start gap-2 font-medium" style="font-size:15px" role="alert">
                        <ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
                        {{ editError() }}
                      </p>
                    }
                  </div>
                  <div class="flex gap-3">
                    <button uiButton type="submit" [disabled]="renaming()">
                      <ui-icon name="Check" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Save name
                    </button>
                    <button uiButton type="button" variant="ghost" (click)="cancelRename()">Cancel</button>
                  </div>
                </form>
              } @else if (confirmId() === s.id) {
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p style="font-size:15px">
                      <span class="font-semibold">Delete {{ s.name }}?</span>
                      <span [style.color]="muted"> Its {{ s.books }} books go with it, and this cannot be undone.</span>
                    </p>
                    @if (deleteError()) {
                      <p class="mt-2 flex items-start gap-2 font-medium" style="font-size:15px" role="alert">
                        <ui-icon name="AlertCircle" class="h-4 w-4 shrink-0" aria-hidden="true"></ui-icon>
                        {{ deleteError() }}
                      </p>
                    }
                  </div>
                  <div class="flex shrink-0 gap-3">
                    <button uiButton variant="destructive" [disabled]="deleting()" (click)="confirmDelete(s)">
                      <ui-icon name="Trash" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Delete shelf
                    </button>
                    <button uiButton variant="ghost" (click)="confirmId.set(null)">Keep it</button>
                  </div>
                </div>
              } @else {
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div class="min-w-0">
                    <h3 class="font-semibold" style="font-size:16px">
                      <button type="button" class="b2-link" (click)="openShelf(s)">{{ s.name }}</button>
                    </h3>
                    <p class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1" style="font-size:15px;font-variant-numeric:tabular-nums" [style.color]="muted">
                      <span>
                        @if (s.books === 0) { No books yet } @else { {{ s.books }} of {{ maxBooks }} books }
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>Created {{ s.created }}</span>
                      @if (s.books >= maxBooks) {
                        <span uiBadge>Shelf full</span>
                      }
                    </p>
                  </div>
                  <div class="flex shrink-0 flex-wrap gap-2">
                    <button uiButton variant="secondary" size="sm" (click)="openShelf(s)">
                      Open
                      <ui-icon name="ChevronRight" class="h-4 w-4" aria-hidden="true"></ui-icon>
                    </button>
                    <button uiButton variant="ghost" size="sm" (click)="startRename(s)">
                      <ui-icon name="Edit" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Rename
                    </button>
                    <button uiButton variant="ghost" size="sm" (click)="askDelete(s)">
                      <ui-icon name="Trash" class="h-4 w-4" aria-hidden="true"></ui-icon>
                      Delete
                    </button>
                  </div>
                </div>
              }
            </li>
          }
        </ul>
      }
    </section>

    <hr uiSeparator class="my-9" />
    <footer class="flex flex-wrap items-center justify-between gap-3" style="font-size:15px" [style.color]="muted">
      <p>book2 angular express. Shelves and books are stored against your account only.</p>
      <button uiButton variant="ghost" size="sm" (click)="reload()">Reload shelves</button>
    </footer>
  </div>

  @if (toast()) {
    <div class="b2-toast fixed inset-x-0 bottom-6 mx-auto w-fit px-6 py-3" role="status"
         style="border-radius:99px;font-size:15px" [style.background-color]="brand.primaryColor" [style.color]="brand.backgroundColor">
      <span class="flex items-center gap-2">
        <ui-icon name="CheckCircle" class="h-4 w-4" aria-hidden="true"></ui-icon>
        {{ toast() }}
      </span>
    </div>
  }
</div>
`;

@Component({
  selector: "app-shelves-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  userEmail = "susan.raya@quorq.ai";
  maxBooks = 50;
  glass = "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset";
  surface = "rgba(255, 255, 255, 0.72)";

  tabs = [
    { value: "all", label: "All shelves" },
    { value: "has", label: "With books" },
    { value: "empty", label: "Empty" },
  ];

  tab = signal("all");
  query = signal("");
  newName = signal("");
  editName = signal("");
  formError = signal("");
  editError = signal("");
  editingId = signal(null);
  confirmId = signal(null);
  justAdded = signal(null);
  creating = signal(false);
  renaming = signal(false);
  deleting = signal(false);
  deleteError = signal("");
  status = signal("loading");
  notice = signal(true);
  toast = signal("");
  lastSynced = signal("");

  shelves = signal([]);

  constructor() {
    super();
    void this.loadShelves();
  }

  get hairline() {
    return "1px solid " + this.brand.primaryColor + "1A";
  }
  get muted() {
    return this.brand.neutralColor;
  }

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const t = this.tab();
    return this.shelves().filter((s) => {
      const matchesName = !q || s.name.toLowerCase().includes(q);
      const matchesTab =
        t === "all" || (t === "has" && s.books > 0) || (t === "empty" && s.books === 0);
      return matchesName && matchesTab;
    });
  });

  totalBooks = computed(() => this.shelves().reduce((sum, s) => sum + s.books, 0));

  validateName(name, ignoreId) {
    const value = (name || "").trim();
    if (!value) return "Enter a shelf name. A shelf needs one to be saved.";
    if (value.length > 100)
      return "Shelf names are at most 100 characters. This one is " + value.length + ".";
    const clash = this.shelves().find(
      (s) => s.id !== ignoreId && s.name.toLowerCase() === value.toLowerCase(),
    );
    if (clash) return "That name is taken. You already have a shelf called " + clash.name + ".";
    return "";
  }

  formatCreated(iso) {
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

  showToast(message) {
    this.toast.set(message);
    setTimeout(() => this.toast.set(""), 2600);
  }

  async createShelf() {
    if (this.creating()) return;
    const name = this.newName().trim();
    const problem = this.validateName(name, null);
    if (problem) {
      this.formError.set(problem);
      return;
    }
    this.formError.set("");
    this.creating.set(true);
    try {
      const { data, error } = await api.POST("/shelves", { body: { name } });

      if (error) {
        this.formError.set(error.message || "That shelf could not be created. Try again.");
        return;
      }

      if (data) {
        this.shelves.update((list) => [
          { id: data.id, name: data.name, books: 0, created: this.formatCreated(data.createdAt) },
          ...list,
        ]);
        this.justAdded.set(data.id);
        this.newName.set("");
        this.tab.set("all");
        this.query.set("");
        this.showToast("Shelf created: " + data.name);
      }
    } catch {
      this.formError.set("That shelf could not be created. Check your connection and try again.");
    } finally {
      this.creating.set(false);
    }
  }

  focusNewShelf() {
    const el = document.getElementById("shelf-name");
    if (el) el.focus();
  }

  clearFilters() {
    this.query.set("");
    this.tab.set("all");
  }

  startRename(shelf) {
    this.confirmId.set(null);
    this.editError.set("");
    this.editName.set(shelf.name);
    this.editingId.set(shelf.id);
  }

  cancelRename() {
    this.editingId.set(null);
    this.editError.set("");
  }

  async saveRename(shelf) {
    const name = this.editName().trim();
    const problem = this.validateName(name, shelf.id);
    if (problem) {
      this.editError.set(problem);
      return;
    }
    if (this.renaming()) return;
    this.renaming.set(true);
    this.editError.set("");
    try {
      const { data, error } = await api.PATCH("/shelves/:id".replace(":id", shelf.id), {
        body: { name },
      });

      if (error) {
        this.editError.set(error.message || "That shelf could not be renamed. Try again.");
        return;
      }

      if (data) {
        this.shelves.update((list) =>
          list.map((s) => (s.id === shelf.id ? { ...s, name: data.name } : s)),
        );
        this.editingId.set(null);
        this.editError.set("");
        this.showToast("Shelf renamed to " + data.name);
      }
    } catch {
      this.editError.set("That shelf could not be renamed. Check your connection and try again.");
    } finally {
      this.renaming.set(false);
    }
  }

  askDelete(shelf) {
    this.editingId.set(null);
    this.deleteError.set("");
    this.confirmId.set(shelf.id);
  }

  async confirmDelete(shelf) {
    if (this.deleting()) return;
    this.deleting.set(true);
    this.deleteError.set("");
    try {
      const { error } = await api.DELETE("/shelves/:id".replace(":id", shelf.id));

      if (error) {
        this.deleteError.set(error.message || "That shelf could not be deleted. Try again.");
        return;
      }

      this.shelves.update((list) => list.filter((s) => s.id !== shelf.id));
      this.confirmId.set(null);
      this.showToast("Deleted " + shelf.name + " and its " + shelf.books + " books");
    } catch {
      this.deleteError.set("That shelf could not be deleted. Check your connection and try again.");
    } finally {
      this.deleting.set(false);
    }
  }

  openShelf(shelf) {
    this.navigate("shelf-detail");
  }

  reload() {
    void this.loadShelves();
  }

  async loadShelves() {
    this.status.set("loading");
    try {
      const { data, error } = await api.GET("/shelves");
      if (error) {
        this.status.set("error");
        return;
      }
      this.shelves.set(
        (data ?? []).map((s) => ({
          id: s.id,
          name: s.name,
          books: 0,
          created: this.formatCreated(s.createdAt),
        })),
      );
      this.lastSynced.set(this.currentTime());
      this.status.set("ready");
    } catch {
      this.status.set("error");
    }
  }

  currentTime() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return hh + ":" + mm;
  }

  async signOut() {
    try {
      await api.POST("/auth/logout");
    } catch {
      // The session is ended locally either way: no one using this device reaches the
      // account again, even if the server could not be told.
    }
    clearSessionToken();
    this.navigate("sign-in");
  }
}
