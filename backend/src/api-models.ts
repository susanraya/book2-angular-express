/**
 * Request and response schemas for the API, as zod schemas.
 *
 * Each schema is registered under `.openapi("Name")` so the generated OpenAPI document
 * names it, and the frontend's generated client types its calls from it.
 */
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

/** Body of POST /auth/register: a well-formed email and a non-empty password. */
export const RegisterIn = z
  .object({
    email: z.string().min(1, "email is required").email("email is invalid"),
    password: z.string().min(1, "password is required"),
  })
  .openapi("RegisterIn");
export type RegisterIn = z.infer<typeof RegisterIn>;

/** Response of POST /auth/register: the created account and its new signed-in session. */
export const RegisterOut = z
  .object({
    userId: z.string().openapi({ description: "The new account's id" }),
    email: z.string(),
    sessionToken: z.string().openapi({ description: "Opaque token for the session just opened" }),
  })
  .openapi("RegisterOut");
export type RegisterOut = z.infer<typeof RegisterOut>;

/** Body of POST /auth/login: the email and password to verify. */
export const LoginIn = z
  .object({
    email: z.string().min(1, "email is required").email("email is invalid"),
    password: z.string().min(1, "password is required"),
  })
  .openapi("LoginIn");
export type LoginIn = z.infer<typeof LoginIn>;

/** Response of POST /auth/login: the opaque token for the session just opened. */
export const LoginOut = z
  .object({
    sessionToken: z.string().openapi({ description: "Opaque token for the session just opened" }),
  })
  .openapi("LoginOut");
export type LoginOut = z.infer<typeof LoginOut>;

/** Response of POST /auth/logout: confirms the session token was revoked. */
export const LogoutOut = z
  .object({
    loggedOut: z.literal(true).openapi({ description: "The session token was revoked" }),
  })
  .openapi("LogoutOut");
export type LogoutOut = z.infer<typeof LogoutOut>;

/** Body of POST /shelves: a shelf name of 1 to 100 characters. */
export const ShelfIn = z
  .object({
    name: z.string().min(1, "name is required").max(100, "name must be 100 characters or fewer"),
  })
  .openapi("ShelfIn");
export type ShelfIn = z.infer<typeof ShelfIn>;

/** A shelf as returned by the API: its id, name and creation time. */
export const ShelfOut = z
  .object({
    id: z.string().openapi({ description: "The shelf's id" }),
    name: z.string(),
    createdAt: z
      .string()
      .openapi({ description: "ISO 8601 timestamp of when the shelf was created" }),
  })
  .openapi("ShelfOut");
export type ShelfOut = z.infer<typeof ShelfOut>;

/** Response of DELETE /shelves/:id: confirms the shelf and its books were deleted. */
export const ShelfDeleteOut = z
  .object({
    deleted: z.literal(true).openapi({ description: "The shelf and its books were deleted" }),
  })
  .openapi("ShelfDeleteOut");
export type ShelfDeleteOut = z.infer<typeof ShelfDeleteOut>;

/** Body of POST /shelves/:id/books: a required title and author. */
export const BookIn = z
  .object({
    title: z.string().min(1, "title is required"),
    author: z.string().min(1, "author is required"),
  })
  .openapi("BookIn");
export type BookIn = z.infer<typeof BookIn>;

/** Body of PATCH /books/:id: title and/or author (non-empty when given) and/or isRead, all optional. */
export const BookPatchIn = z
  .object({
    title: z.string().min(1, "title is required").optional(),
    author: z.string().min(1, "author is required").optional(),
    isRead: z.boolean().optional(),
  })
  .openapi("BookPatchIn");
export type BookPatchIn = z.infer<typeof BookPatchIn>;

/** A book as returned by the API: its id, title, author, read status and creation time. */
export const BookOut = z
  .object({
    id: z.string().openapi({ description: "The book's id" }),
    title: z.string(),
    author: z.string(),
    isRead: z.boolean().openapi({ description: "Whether the book has been marked read" }),
    createdAt: z.string().openapi({ description: "ISO 8601 timestamp of when the book was added" }),
  })
  .openapi("BookOut");
export type BookOut = z.infer<typeof BookOut>;

/** Response of DELETE /books/:id: confirms the book was deleted. */
export const BookDeleteOut = z
  .object({
    deleted: z.literal(true).openapi({ description: "The book was deleted" }),
  })
  .openapi("BookDeleteOut");
export type BookDeleteOut = z.infer<typeof BookDeleteOut>;

/** The one shape every error response takes, whatever the status code. */
export const ErrorOut = z
  .object({
    error: z.string().openapi({ description: "Machine-readable error code" }),
    message: z.string().openapi({ description: "Human-readable explanation" }),
  })
  .openapi("ErrorOut");
export type ErrorOut = z.infer<typeof ErrorOut>;
