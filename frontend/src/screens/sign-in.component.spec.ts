import { provideRouter, Router } from "@angular/router";
import { TestBed } from "@angular/core/testing";
import { vi } from "vitest";

import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

import Screen from "./sign-in.component";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

async function setup() {
  TestBed.configureTestingModule({ imports: [Screen], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Screen);
  const component = fixture.componentInstance as InstanceType<typeof Screen> & Record<string, any>;
  component.mode.set("register");
  component.understands.set(true);
  await fixture.whenStable();
  return { fixture, component };
}

describe("Sign in / register screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    window.localStorage.clear();
  });

  it("[AC-001] registers with a well-formed email and password, stores the session token, and shows signed-in state", async () => {
    const { fixture, component } = await setup();
    const email = `new.reader+${crypto.randomUUID()}@example.com`;
    const token = crypto.randomUUID();

    vi.mocked(api.POST).mockResolvedValue({
      data: { userId: crypto.randomUUID(), email, sessionToken: token },
      error: undefined,
      response: { status: 200 } as Response,
    });

    component.email.set(email);
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/register", {
      body: { email, password: "a-strong-password" },
    });
    expect(component.session()).toBe(email);
    expect(getSessionToken()).toBe(token);
    expect(fixture.nativeElement.textContent).toContain("Signed in");
  });

  it("[AC-002] rejects a duplicate email and tells the visitor it is already in use, without signing in", async () => {
    const { fixture, component } = await setup();
    const email = `taken.${crypto.randomUUID()}@example.com`;

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "email_already_in_use", message: "That email already has an account" },
      response: { status: 409 } as Response,
    });

    component.email.set(email);
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(component.errors().form).toBe("That email already has an account");
    expect(component.session()).toBe("");
    expect(fixture.nativeElement.textContent).toContain("That email already has an account");
    expect(fixture.nativeElement.textContent).toContain("Sign in with this email instead");
  });

  it("[AC-003] rejects a malformed email before calling the API", async () => {
    const { fixture, component } = await setup();

    component.email.set("not-an-email");
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.errors().email).toBe(
      "That does not look like an email address. Try name@example.com.",
    );
    expect(component.session()).toBe("");
  });

  it("[AC-003] rejects an empty password before calling the API", async () => {
    const { fixture, component } = await setup();

    component.email.set(`visitor.${crypto.randomUUID()}@example.com`);
    component.password.set("");
    await component.submit();
    await fixture.whenStable();

    expect(api.POST).not.toHaveBeenCalled();
    expect(component.errors().password).toBe("Enter your password.");
    expect(component.session()).toBe("");
  });

  it("[AC-003] surfaces a validation message the backend returns for a 400 response", async () => {
    const { fixture, component } = await setup();

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "validation_error", message: "The request failed validation" },
      response: { status: 400 } as Response,
    });

    component.email.set(`visitor.${crypto.randomUUID()}@example.com`);
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(component.errors().form).toBe("The request failed validation");
    expect(component.session()).toBe("");
  });

  it("[AC-004] signs in with a correct email and password, stores the session token, and goes to shelves", async () => {
    const { fixture, component } = await setup();
    component.mode.set("signin");
    const email = `reader.${crypto.randomUUID()}@example.com`;
    const token = crypto.randomUUID();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, "navigateByUrl").mockResolvedValue(true);

    vi.mocked(api.POST).mockResolvedValue({
      data: { sessionToken: token },
      error: undefined,
      response: { status: 200 } as Response,
    });

    component.email.set(email);
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(api.POST).toHaveBeenCalledWith("/auth/login", {
      body: { email, password: "a-strong-password" },
    });
    expect(getSessionToken()).toBe(token);
    expect(component.session()).toBe(email);
    expect(navigateSpy).toHaveBeenCalledWith("/shelves");
  });

  it("[AC-005] shows a single generic message on a wrong email or password, without signing in", async () => {
    const { fixture, component } = await setup();
    component.mode.set("signin");
    await fixture.whenStable();

    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { error: "invalid_credentials", message: "Incorrect email or password" },
      response: { status: 401 } as Response,
    });

    component.email.set(`visitor.${crypto.randomUUID()}@example.com`);
    component.password.set("a-wrong-password");
    await component.submit();
    await fixture.whenStable();

    expect(component.errors().form).toBe(
      "Email or password is not right. Check both and try again.",
    );
    expect(component.session()).toBe("");
    expect(getSessionToken()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(
      "Email or password is not right. Check both and try again.",
    );
  });

  it("[AC-005] shows the same generic message when the request fails outright", async () => {
    const { fixture, component } = await setup();
    component.mode.set("signin");
    await fixture.whenStable();

    vi.mocked(api.POST).mockRejectedValue(new Error("network down"));

    component.email.set(`visitor.${crypto.randomUUID()}@example.com`);
    component.password.set("a-strong-password");
    await component.submit();
    await fixture.whenStable();

    expect(component.errors().form).toBe(
      "Email or password is not right. Check both and try again.",
    );
    expect(component.session()).toBe("");
  });

  it("[AC-010] offers no password-reset or forgot-password option on the sign-in page", async () => {
    const { fixture, component } = await setup();
    component.mode.set("signin");
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).not.toContain("Forgot password");
    expect(text).not.toContain("Reset password");
    expect(fixture.nativeElement.querySelector('[data-testid="forgot-password"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-testid="reset-password"]')).toBeNull();
  });

  it("[AC-010] makes clear that a forgotten password cannot be recovered", async () => {
    const { fixture, component } = await setup();
    component.mode.set("signin");
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain("If you forget your password");
    expect(text).toContain(
      "There is no reset link. book2 angular express sends no email at all, so a forgotten password cannot be",
    );
    expect(text).toContain(
      "recovered and the shelves behind it stay locked. Keep yours in a password manager.",
    );
  });
});
