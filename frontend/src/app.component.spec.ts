import { TestBed } from "@angular/core/testing";
import { Router, provideRouter } from "@angular/router";

import { setSessionToken } from "@/lib/api";

import { AppComponent, routes } from "./app.component";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders a screen inside the app shell and shows its menu", async () => {
    setSessionToken(crypto.randomUUID());
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/shelves");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain("My shelves");
  });

  it("[AC-007] redirects to sign-in when a shelf page is opened without a session", async () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/shelves");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain("My shelves");
    expect(fixture.nativeElement.textContent).toContain("Your shelves, kept to yourself");
  });

  it("[AC-009] shows only the sign-in page when the application is opened without a session", async () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain("My shelves");
    expect(fixture.nativeElement.textContent).not.toContain("App menu");
    expect(fixture.nativeElement.textContent).toContain("Your shelves, kept to yourself");
  });

  it("[AC-009] shows only the sign-in page when a book URL is requested directly without a session", async () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/shelf-detail");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).not.toContain("Shelf");
    expect(fixture.nativeElement.textContent).toContain("Your shelves, kept to yourself");
  });

  it("[AC-009] redirects an unknown URL to the sign-in page without a session", async () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/shelves/42/books/7");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain("Your shelves, kept to yourself");
  });

  it("[AC-009] goes straight to the shelves screen on the root URL once signed in", async () => {
    setSessionToken(crypto.randomUUID());
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl("/");
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain("My shelves");
  });
});
