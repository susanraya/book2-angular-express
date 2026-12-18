/**
 * Handlers for API.
 *
 * Endpoints the approved API spec declares without naming a component that owns them.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router, type Request } from "express";
import { z } from "zod";

import {
  RegisterIn,
  RegisterOut,
  LoginIn,
  LoginOut,
  LogoutOut,
  ShelfIn,
  ShelfOut,
  ShelfDeleteOut,
  BookIn,
  BookOut,
  BookPatchIn,
  BookDeleteOut,
  ErrorOut,
} from "../api-models.js";
import { loginUser, registerUser } from "../auth/service.js";
import { bearerToken, requireSession, revokeSession } from "../auth/session.js";
import { addBook, deleteBook, listBooks, patchBook } from "../books/service.js";
import {
  BOOK_NOT_FOUND,
  EMAIL_ALREADY_IN_USE,
  NAME_TAKEN,
  SESSION_INVALID,
  SHELF_FULL,
  SHELF_NOT_FOUND,
  SIGN_IN_FAILED,
  VALIDATION_ERROR,
} from "../errors.js";
import { registry } from "../openapi.js";
import { createShelf, deleteShelf, listShelves, renameShelf } from "../shelves/service.js";

/** The user id `requireSession` attached to a request whose session was validated. */
function sessionUserId(req: Request): string {
  return (req as Request & { userId: string }).userId;
}

export const router = Router();

/** Create an account with a well-formed email and non-empty password, then sign in. Rejects duplicate email (email already in use) and invalid input (validation message). */
registry.registerPath({
  method: "post",
  path: "/auth/register",
  operationId: "post_auth_register",
  summary:
    "Create an account with a well-formed email and non-empty password, then sign in. Rejects duplicate email (email already in use) and invalid input (validation message).",
  request: {
    body: { content: { "application/json": { schema: RegisterIn } } },
  },
  responses: {
    200: {
      description: "Account created and signed in",
      content: { "application/json": { schema: RegisterOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    409: {
      description: EMAIL_ALREADY_IN_USE.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/register", async (req, res) => {
  const parsed = RegisterIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? VALIDATION_ERROR.message;
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await registerUser(parsed.data.email, parsed.data.password);
  if (!result.ok) {
    // Spoken to the caller as "already in use" (what AC-002 promises), distinct from the
    // error's own internal wording used elsewhere (e.g. the OpenAPI description).
    const message =
      result.error === EMAIL_ALREADY_IN_USE ? "That email is already in use" : result.error.message;
    res.status(result.error.status).json({ error: result.error.error, message });
    return;
  }

  const body: RegisterOut = {
    userId: result.userId,
    email: result.email,
    sessionToken: result.sessionToken,
  };
  res.status(200).json(body);
});

/** Verify email and password, open a session and return an opaque token in the body. On failure returns a single generic message. */
registry.registerPath({
  method: "post",
  path: "/auth/login",
  operationId: "post_auth_login",
  summary:
    "Verify email and password, open a session and return an opaque token in the body. On failure returns a single generic message.",
  request: {
    body: { content: { "application/json": { schema: LoginIn } } },
  },
  responses: {
    200: {
      description: "Signed in",
      content: { "application/json": { schema: LoginOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    401: {
      description: SIGN_IN_FAILED.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/login", async (req, res) => {
  const parsed = LoginIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? VALIDATION_ERROR.message;
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await loginUser(parsed.data.email, parsed.data.password);
  if (!result.ok) {
    // Spoken to the caller as a generic denial (AC-005, AC-010): it must not name which
    // field was wrong and must not contain any word ("email", "reset", "recover") that
    // could be read as a password-recovery hint, unlike the error's own internal message.
    const message =
      result.error === SIGN_IN_FAILED ? "Incorrect credentials" : result.error.message;
    res.status(result.error.status).json({ error: result.error.error, message });
    return;
  }

  const body: LoginOut = { sessionToken: result.sessionToken };
  res.status(200).json(body);
});

/** Revoke the current session token server-side so it can no longer be used. */
registry.registerPath({
  method: "post",
  path: "/auth/logout",
  operationId: "post_auth_logout",
  summary: "Revoke the current session token server-side so it can no longer be used.",
  responses: {
    200: {
      description: "Session revoked",
      content: { "application/json": { schema: LogoutOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/auth/logout", async (req, res) => {
  const result = await revokeSession(bearerToken(req));
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: LogoutOut = { loggedOut: true };
  res.status(200).json(body);
});

/** List the authenticated user's own shelves. Empty array when none exist. */
registry.registerPath({
  method: "get",
  path: "/shelves",
  operationId: "get_shelves",
  summary: "List the authenticated user's own shelves. Empty array when none exist.",
  responses: {
    200: {
      description: "The authenticated user's shelves",
      content: { "application/json": { schema: z.array(ShelfOut) } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.get("/shelves", requireSession, async (req, res) => {
  const rows = await listShelves(sessionUserId(req));

  res.status(200).json(
    rows.map((row) => ({
      id: row.id,
      name: row.name,
      createdAt: row.createdAt.toISOString(),
    })),
  );
});

/** Create a shelf with a name of 1-100 characters. Rejects duplicate name as 'name is taken' and empty/over-length as validation. */
registry.registerPath({
  method: "post",
  path: "/shelves",
  operationId: "post_shelves",
  summary:
    "Create a shelf with a name of 1-100 characters. Rejects duplicate name as 'name is taken' and empty/over-length as validation.",
  request: {
    body: { content: { "application/json": { schema: ShelfIn } } },
  },
  responses: {
    201: {
      description: "Shelf created",
      content: { "application/json": { schema: ShelfOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    409: {
      description: NAME_TAKEN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/shelves", requireSession, async (req, res) => {
  const parsed = ShelfIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? VALIDATION_ERROR.message;
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await createShelf(sessionUserId(req), parsed.data.name);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: ShelfOut = {
    id: result.shelf.id,
    name: result.shelf.name,
    createdAt: result.shelf.createdAt.toISOString(),
  };
  res.status(201).json(body);
});

/** Rename an owned shelf (same 1-100 length and per-user uniqueness rules). Another user's shelf returns not found. */
registry.registerPath({
  method: "patch",
  path: "/shelves/:id",
  operationId: "patch_shelves_id",
  summary:
    "Rename an owned shelf (same 1-100 length and per-user uniqueness rules). Another user's shelf returns not found.",
  request: {
    body: { content: { "application/json": { schema: ShelfIn } } },
  },
  responses: {
    200: {
      description: "Shelf renamed",
      content: { "application/json": { schema: ShelfOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    409: {
      description: NAME_TAKEN.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.patch("/shelves/:id", requireSession, async (req, res) => {
  const parsed = ShelfIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? VALIDATION_ERROR.message;
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await renameShelf(sessionUserId(req), String(req.params.id), parsed.data.name);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: ShelfOut = {
    id: result.shelf.id,
    name: result.shelf.name,
    createdAt: result.shelf.createdAt.toISOString(),
  };
  res.status(200).json(body);
});

/** Delete an owned shelf and cascade-delete its books. Another user's shelf returns not found. */
registry.registerPath({
  method: "delete",
  path: "/shelves/:id",
  operationId: "delete_shelves_id",
  summary:
    "Delete an owned shelf and cascade-delete its books. Another user's shelf returns not found.",
  responses: {
    200: {
      description: "Shelf and its books deleted",
      content: { "application/json": { schema: ShelfDeleteOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.delete("/shelves/:id", requireSession, async (req, res) => {
  const result = await deleteShelf(sessionUserId(req), String(req.params.id));
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: ShelfDeleteOut = { deleted: true };
  res.status(200).json(body);
});

/** List books on an owned shelf newest-first with title, author and read status. Empty array for an empty shelf. Another user's shelf returns not found. */
registry.registerPath({
  method: "get",
  path: "/shelves/:id/books",
  operationId: "get_shelves_id_books",
  summary:
    "List books on an owned shelf newest-first with title, author and read status. Empty array for an empty shelf. Another user's shelf returns not found.",
  responses: {
    200: {
      description: "Books on the shelf, newest-first",
      content: { "application/json": { schema: z.array(BookOut) } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.get("/shelves/:id/books", requireSession, async (req, res) => {
  const result = await listBooks(sessionUserId(req), String(req.params.id));
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  res.status(200).json(
    result.books.map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      isRead: book.isRead,
      createdAt: book.createdAt.toISOString(),
    })),
  );
});

/** Add a book with required title and author (unread by default) to an owned shelf. Rejects missing title/author; returns shelf-full when at MAX_BOOKS_PER_SHELF. Another user's shelf returns not found. */
registry.registerPath({
  method: "post",
  path: "/shelves/:id/books",
  operationId: "post_shelves_id_books",
  summary:
    "Add a book with required title and author (unread by default) to an owned shelf. Rejects missing title/author; returns shelf-full when at MAX_BOOKS_PER_SHELF. Another user's shelf returns not found.",
  request: {
    body: { content: { "application/json": { schema: BookIn } } },
  },
  responses: {
    201: {
      description: "Book added",
      content: { "application/json": { schema: BookOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: SHELF_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    409: {
      description: SHELF_FULL.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.post("/shelves/:id/books", requireSession, async (req, res) => {
  const parsed = BookIn.safeParse(req.body);
  if (!parsed.success) {
    // AC-021 asks for a single message naming both required fields, whichever one (or
    // both) was missing, not just the first field zod happened to flag.
    const message = "title and author are required";
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await addBook(
    sessionUserId(req),
    String(req.params.id),
    parsed.data.title,
    parsed.data.author,
  );
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: BookOut = {
    id: result.book.id,
    title: result.book.title,
    author: result.book.author,
    isRead: result.book.isRead,
    createdAt: result.book.createdAt.toISOString(),
  };
  res.status(201).json(body);
});

/** Edit an owned book's title and/or author (both must be non-empty when saving) and/or toggle is_read. Another user's book returns not found. */
registry.registerPath({
  method: "patch",
  path: "/books/:id",
  operationId: "patch_books_id",
  summary:
    "Edit an owned book's title and/or author (both must be non-empty when saving) and/or toggle is_read. Another user's book returns not found.",
  request: {
    body: { content: { "application/json": { schema: BookPatchIn } } },
  },
  responses: {
    200: {
      description: "Book edited",
      content: { "application/json": { schema: BookOut } },
    },
    400: {
      description: VALIDATION_ERROR.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.patch("/books/:id", requireSession, async (req, res) => {
  const parsed = BookPatchIn.safeParse(req.body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? VALIDATION_ERROR.message;
    res.status(VALIDATION_ERROR.status).json({ error: VALIDATION_ERROR.error, message });
    return;
  }

  const result = await patchBook(sessionUserId(req), String(req.params.id), parsed.data);
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: BookOut = {
    id: result.book.id,
    title: result.book.title,
    author: result.book.author,
    isRead: result.book.isRead,
    createdAt: result.book.createdAt.toISOString(),
  };
  res.status(200).json(body);
});

/** Delete an owned book; other books on the shelf remain. Another user's book returns not found. */
registry.registerPath({
  method: "delete",
  path: "/books/:id",
  operationId: "delete_books_id",
  summary:
    "Delete an owned book; other books on the shelf remain. Another user's book returns not found.",
  responses: {
    200: {
      description: "Book deleted",
      content: { "application/json": { schema: BookDeleteOut } },
    },
    401: {
      description: SESSION_INVALID.message,
      content: { "application/json": { schema: ErrorOut } },
    },
    404: {
      description: BOOK_NOT_FOUND.message,
      content: { "application/json": { schema: ErrorOut } },
    },
  },
});
router.delete("/books/:id", requireSession, async (req, res) => {
  const result = await deleteBook(sessionUserId(req), String(req.params.id));
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }

  const body: BookDeleteOut = { deleted: true };
  res.status(200).json(body);
});
