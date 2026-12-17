// @ts-nocheck -- generated from the approved design under its plain-JavaScript contract; not hand-written TypeScript.

import { Component, signal, effect } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";
import { ScreenBase } from "@/lib/screen-base";
import { UI_KIT } from "@/lib/ui";
const template = `
<div class="min-h-screen flex flex-col" [style.background-color]="brand.backgroundColor" [style.color]="brand.primaryColor" [style.font-family]="brand.fontBody">
  <style>
    .b2-rise{animation:b2rise 360ms cubic-bezier(0.2,0.75,0.2,1) both}
    @keyframes b2rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    .b2-spin{animation:b2spin 900ms linear infinite}
    @keyframes b2spin{to{transform:rotate(360deg)}}
    .b2-focus:focus-visible{outline:2px solid currentColor;outline-offset:2px}
    @media (prefers-reduced-motion: reduce){.b2-rise,.b2-spin{animation:none}}
  </style>

  <header class="w-full border-b" [style.border-color]="tint(12)">
    <div class="mx-auto w-full max-w-[920px] px-[21px] py-[16px] flex items-center justify-between gap-[12px]">
      <p class="text-[16px] font-semibold tracking-tight">book2 angular express</p>
      <p class="text-[15px]" [style.color]="brand.neutralColor">Free to use</p>
    </div>
  </header>

  <main class="flex-1 w-full flex justify-center px-[21px] py-[36px]">
    <div class="w-full max-w-[440px]">

      <ul class="flex items-end gap-[7px] h-[36px] mb-[21px]" aria-hidden="true">
        @for (s of spines; track s.id) {
          <li class="rounded-[99px]" [style.width.px]="s.w" [style.height.%]="s.h" [style.background-color]="tint(s.o)"></li>
        }
      </ul>

      <h1 class="text-[28px] font-semibold leading-[1.2] tracking-tight">Your shelves, kept to yourself</h1>
      <p class="mt-[7px] text-[16px] leading-[1.5]" [style.color]="brand.neutralColor">
        Sign in to open your shelves, or make an account with an email and a password. Nothing here is visible until you do.
      </p>

      @if (notice()) {
        <div class="b2-rise mt-[21px] flex items-start gap-[12px] rounded-[50px] border px-[21px] py-[16px]"
             [style.border-color]="tint(14)" [style.background-color]="tint(5)" role="status">
          <ui-icon name="Clock" class="h-4 w-4 mt-[4px] shrink-0" aria-hidden="true"></ui-icon>
          <p class="text-[15px] leading-[1.5] flex-1" [style.color]="brand.neutralColor">{{ notice() }}</p>
          <button type="button" class="b2-focus shrink-0 h-[32px] w-[32px] rounded-[99px] grid place-items-center"
                  [style.transition]="'background-color 200ms cubic-bezier(0.2,0.75,0.2,1)'"
                  (click)="notice.set('')" aria-label="Dismiss this notice">
            <ui-icon name="X" class="h-4 w-4" aria-hidden="true"></ui-icon>
          </button>
        </div>
      }

      <section class="mt-[21px] rounded-[50px] border p-[21px] sm:p-[35px]"
               [style.border-color]="tint(12)" [style.background-color]="surface"
               [style.box-shadow]="glass" [attr.aria-labelledby]="'form-heading'">

        @if (session(); as who) {
          <div class="b2-rise text-center">
            <div class="mx-auto h-[50px] w-[50px] rounded-[99px] grid place-items-center" [style.background-color]="tint(10)">
              <ui-icon name="CheckCircle" class="h-5 w-5" aria-hidden="true"></ui-icon>
            </div>
            <h2 id="form-heading" class="mt-[16px] text-[16px] font-semibold">Signed in</h2>
            <p class="mt-[7px] text-[15px] leading-[1.5] break-all" [style.color]="brand.neutralColor">
              Session open for {{ who }}. It ends after 30 minutes without activity.
            </p>
            <button uiButton type="button" class="b2-focus mt-[21px] w-full h-[48px] text-[16px] font-medium"
                    [style.border-radius]="'99px'" [style.background-color]="brand.primaryColor"
                    [style.color]="brand.backgroundColor"
                    [style.transition]="'opacity 200ms cubic-bezier(0.2,0.75,0.2,1)'"
                    (click)="navigate('shelves')">Open my shelves</button>
            <button uiButton variant="ghost" type="button" class="b2-focus mt-[12px] w-full h-[44px] text-[15px]"
                    [style.border-radius]="'99px'" [style.color]="brand.neutralColor"
                    (click)="signOut()">Sign out of this device</button>
          </div>
        } @else {
          <h2 id="form-heading" class="sr-only">Sign in or create an account</h2>

          <ui-tabs [tabs]="tabs" [(value)]="mode"></ui-tabs>

          <form class="mt-[21px]" (ngSubmit)="submit()" novalidate>

            @if (errors().form) {
              <div class="b2-rise mb-[16px] rounded-[50px] border px-[21px] py-[16px]"
                   [style.border-color]="tint(30)" [style.background-color]="tint(8)" role="alert">
                <div class="flex items-start gap-[12px]">
                  <ui-icon name="AlertCircle" class="h-4 w-4 mt-[3px] shrink-0" aria-hidden="true"></ui-icon>
                  <div class="flex-1">
                    <p class="text-[15px] leading-[1.5] font-medium">{{ errors().form }}</p>
                    @if (errors().taken) {
                      <button type="button" class="b2-focus mt-[7px] text-[15px] underline underline-offset-4"
                              (click)="switchTo('signin')">Sign in with this email instead</button>
                    }
                  </div>
                </div>
              </div>
            }

            <div>
              <label uiLabel for="email" class="block text-[15px] font-medium">Email address</label>
              <input uiInput id="email" name="email" type="email" autocomplete="email"
                     class="b2-focus mt-[7px] w-full h-[48px] px-[21px] text-[16px] border"
                     [style.border-radius]="'99px'" [style.background-color]="brand.backgroundColor"
                     [style.border-color]="errors().email ? tint(45) : tint(16)"
                     [style.transition]="'border-color 200ms cubic-bezier(0.2,0.75,0.2,1)'"
                     [disabled]="busy()"
                     [attr.aria-invalid]="errors().email ? 'true' : null"
                     [attr.aria-describedby]="errors().email ? 'email-error' : null"
                     [(ngModel)]="email" />
              @if (errors().email) {
                <p id="email-error" class="mt-[7px] text-[15px] font-medium" role="alert">{{ errors().email }}</p>
              }
            </div>

            <div class="mt-[16px]">
              <div class="flex items-baseline justify-between gap-[12px]">
                <label uiLabel for="password" class="block text-[15px] font-medium">Password</label>
                <button type="button" class="b2-focus text-[15px] underline underline-offset-4"
                        [style.color]="brand.neutralColor" (click)="showPassword.set(!showPassword())">
                  {{ showPassword() ? 'Hide' : 'Show' }}
                </button>
              </div>
              <input uiInput id="password" name="password" [type]="showPassword() ? 'text' : 'password'"
                     [attr.autocomplete]="mode() === 'register' ? 'new-password' : 'current-password'"
                     class="b2-focus mt-[7px] w-full h-[48px] px-[21px] text-[16px] border"
                     [style.border-radius]="'99px'" [style.background-color]="brand.backgroundColor"
                     [style.border-color]="errors().password ? tint(45) : tint(16)"
                     [style.transition]="'border-color 200ms cubic-bezier(0.2,0.75,0.2,1)'"
                     [disabled]="busy()"
                     [attr.aria-invalid]="errors().password ? 'true' : null"
                     [attr.aria-describedby]="errors().password ? 'password-error' : 'password-hint'"
                     [(ngModel)]="password" />
              @if (errors().password) {
                <p id="password-error" class="mt-[7px] text-[15px] font-medium" role="alert">{{ errors().password }}</p>
              } @else {
                <p id="password-hint" class="mt-[7px] text-[15px]" [style.color]="brand.neutralColor">
                  At least 8 characters.
                </p>
              }
            </div>

            @if (mode() === 'register') {
              <div class="b2-rise mt-[16px] flex items-start gap-[12px]">
                <input uiCheckbox id="understand" name="understand" type="checkbox"
                       class="b2-focus mt-[4px] h-[20px] w-[20px] shrink-0" [disabled]="busy()"
                       [attr.aria-invalid]="errors().accept ? 'true' : null"
                       [(ngModel)]="understands" />
                <label uiLabel for="understand" class="text-[15px] leading-[1.5]" [style.color]="brand.neutralColor">
                  I understand my password cannot be reset or recovered.
                </label>
              </div>
              @if (errors().accept) {
                <p class="mt-[7px] text-[15px] font-medium" role="alert">{{ errors().accept }}</p>
              }
            }

            <button uiButton type="submit"
                    class="b2-focus mt-[21px] w-full h-[48px] text-[16px] font-medium inline-flex items-center justify-center gap-[7px]"
                    [style.border-radius]="'99px'" [style.background-color]="brand.primaryColor"
                    [style.color]="brand.backgroundColor" [style.opacity]="busy() ? '0.7' : '1'"
                    [style.transition]="'opacity 200ms cubic-bezier(0.2,0.75,0.2,1)'"
                    [disabled]="busy()">
              @if (busy()) {
                <span class="b2-spin inline-block h-4 w-4 rounded-[99px] border-2 border-current border-r-transparent" aria-hidden="true"></span>
                <span>{{ mode() === 'signin' ? 'Checking your details' : 'Creating your account' }}</span>
              } @else {
                <span>{{ mode() === 'signin' ? 'Sign in' : 'Create account' }}</span>
              }
            </button>
          </form>
        }
      </section>

      @if (!session()) {
        <div class="mt-[21px] px-[21px]">
          <h2 class="text-[15px] font-semibold">If you forget your password</h2>
          <p class="mt-[7px] text-[15px] leading-[1.5]" [style.color]="brand.neutralColor">
            There is no reset link. book2 angular express sends no email at all, so a forgotten password cannot be
            recovered and the shelves behind it stay locked. Keep yours in a password manager.
          </p>
        </div>
      }
    </div>
  </main>

  <footer class="w-full border-t" [style.border-color]="tint(12)">
    <div class="mx-auto w-full max-w-[920px] px-[21px] py-[21px] flex flex-wrap items-center justify-between gap-[12px]">
      <p class="text-[15px]" [style.color]="brand.neutralColor">No payments, no subscriptions, no card ever asked for.</p>
      <p class="text-[15px]" style="font-variant-numeric: tabular-nums" [style.color]="brand.neutralColor">
        {{ accounts().length }} shelves accounts on this server
      </p>
    </div>
  </footer>
</div>
`;

@Component({
  selector: "app-sign-in-screen",
  imports: [...UI_KIT, FormsModule],
  template,
})
export default class Screen extends ScreenBase {
  tabs = [
    { label: "Sign in", value: "signin" },
    { label: "Create account", value: "register" },
  ];

  spines = [
    { id: 1, w: 10, h: 62, o: 70 },
    { id: 2, w: 7, h: 88, o: 22 },
    { id: 3, w: 14, h: 46, o: 40 },
    { id: 4, w: 8, h: 100, o: 85 },
    { id: 5, w: 12, h: 70, o: 16 },
    { id: 6, w: 7, h: 54, o: 55 },
    { id: 7, w: 10, h: 80, o: 28 },
    { id: 8, w: 8, h: 40, o: 12 },
  ];

  accounts = signal([
    "susan.raya@quorq.ai",
    "marta.vlk@fastmail.com",
    "dmitri.oyelaran@posteo.net",
    "j.hallgren@runbox.com",
  ]);

  mode = signal("signin");
  email = signal("");
  password = signal("");
  understands = signal(false);
  showPassword = signal(false);
  busy = signal(false);
  errors = signal({});
  session = signal("");
  notice = signal(
    "Your session timed out after 30 minutes without activity, so your shelves were closed. Sign in to carry on.",
  );

  clearOnModeChange = effect(() => {
    this.mode();
    this.errors.set({});
  });

  get surface() {
    return "color-mix(in srgb, " + this.brand.backgroundColor + " 45%, white)";
  }

  get glass() {
    return "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset";
  }

  tint(pct) {
    return "color-mix(in srgb, " + this.brand.primaryColor + " " + pct + "%, transparent)";
  }

  switchTo(value) {
    this.mode.set(value);
  }

  validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  async submit() {
    if (this.busy()) return;
    const email = this.email().trim().toLowerCase();
    const password = this.password();
    const next = {};

    if (!email) next.email = "Enter the email address for your account.";
    else if (!this.validEmail(email))
      next.email = "That does not look like an email address. Try name@example.com.";

    if (!password) next.password = "Enter your password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";

    if (this.mode() === "register" && !this.understands()) {
      next.accept = "Tick the box to confirm you know the password cannot be recovered.";
    }

    if (Object.keys(next).length) {
      this.errors.set(next);
      return;
    }

    this.errors.set({});
    this.busy.set(true);
    this.notice.set("");

    if (this.mode() === "register") {
      await this.registerAccount(email, password);
      return;
    }

    await this.signIn(email, password);
  }

  async signIn(email, password) {
    try {
      const { data, error } = await api.POST("/auth/login", {
        body: { email, password },
      });

      if (error) {
        this.errors.set({ form: "Email or password is not right. Check both and try again." });
        return;
      }

      if (data) {
        setSessionToken(data.sessionToken);
        this.session.set(email);
        this.password.set("");
        this.understands.set(false);
        this.showPassword.set(false);
        this.navigate("shelves");
      }
    } catch {
      this.errors.set({ form: "Email or password is not right. Check both and try again." });
    } finally {
      this.busy.set(false);
    }
  }

  async registerAccount(email, password) {
    try {
      const { data, error, response } = await api.POST("/auth/register", {
        body: { email, password },
      });

      if (error) {
        if (response.status === 409) {
          this.errors.set({
            form: error.message || "That email already has an account here.",
            taken: true,
          });
        } else {
          this.errors.set({
            form:
              error.message ||
              "That registration could not be completed. Check your details and try again.",
          });
        }
        return;
      }

      if (data) {
        setSessionToken(data.sessionToken);
        this.accounts.set([...this.accounts(), data.email]);
        this.session.set(data.email);
        this.password.set("");
        this.understands.set(false);
        this.showPassword.set(false);
      }
    } catch {
      this.errors.set({
        form: "That registration could not be completed. Check your connection and try again.",
      });
    } finally {
      this.busy.set(false);
    }
  }

  signOut() {
    this.session.set("");
    this.mode.set("signin");
    this.email.set("");
    this.password.set("");
    this.notice.set(
      "You signed out. Your shelves and books are hidden again until you sign in on this device.",
    );
  }
}
