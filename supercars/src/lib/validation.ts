import { z } from "zod";
import { OWN_CAR_PRODUCT_ID, READY_PRODUCT_ID } from "@/config/catalog";
import { ORDER_ID_PATTERN } from "./ids";

/* SHARED VALIDATION. The browser uses these for UX only; the server re-runs
 * them and is authoritative. Every object schema is STRICT: unknown keys such
 * as `price`, `status` or `userId` are rejected, not ignored. */

/** Strip control, format (zero-width, bidi override) chars; NFC; collapse spaces. */
export function normalizeText(input: string): string {
  return input
    .normalize("NFC")
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

const text = (max: number) => z.string().max(max * 4).transform(normalizeText);

/** Arabic and Persian keyboard digits (٢٠٢٤) as the Latin ones the fields below expect. */
export const latinDigits = (value: string): string => value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) & 0xf));

export const LIMITS = {
  carBrand: 30,
  carModel: 40,
  carPaint: 30,
  carNotes: 200,
  customerName: 80,
  addressLine: 100,
  city: 60,
  quantity: 10,
  cartLines: 20,
  supportMessage: 500,
  giftNote: 200,
} as const;

const POSTER_CHARS = /^[\p{L}\p{M}\p{N} .,'’&/#!:+\-–·،]*$/u;
/** Free text people write to us (gift note, car notes). */
const NOTE_CHARS = /^[\p{L}\p{M}\p{N} .,'’&/#!?:;+()\-–·"“”%،؛؟«»]*$/u;
const PERSON_CHARS = /^[\p{L}\p{M} .'’-]+$/u;
const ADDRESS_CHARS = /^[\p{L}\p{M}\p{N} .,'’#/\-–،]+$/u;

const posterField = (label: string, max: number) =>
  text(max).pipe(
    z
      .string()
      .max(max, `${label} must be at most ${max} characters`)
      .regex(POSTER_CHARS, `${label} contains characters we can't print`),
  );

/** A car that is not in the catalog, in the customer's words. */
export const carBriefSchema = z.strictObject({
  brand: posterField("Brand", LIMITS.carBrand).pipe(z.string().min(2, "Enter the brand, like BMW")),
  model: posterField("Model", LIMITS.carModel).pipe(z.string().min(1, "Enter the full model name, like M5 Competition")),
  year: text(4).transform(latinDigits).pipe(z.string().regex(/^(?:18|19|20)\d{2}$/, "Enter the year, like 2021")),
  paint: posterField("Colour", LIMITS.carPaint).pipe(z.string().min(2, "Choose or type the colour of the car")),
  notes: text(LIMITS.carNotes)
    .pipe(z.string().max(LIMITS.carNotes, `Notes must be at most ${LIMITS.carNotes} characters`).regex(NOTE_CHARS, "Notes contain characters we can't read"))
    .optional()
    .transform((v) => v || undefined),
});

export const sizeIdSchema = z.enum(["20x30", "30x40", "40x60", "50x70"]);
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9.]+)*$/, "Invalid identifier").max(80);
export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/, "Invalid identifier");

export const colourSchema = z.enum(["black", "white"]);

const lineShape = {
  id: idSchema,
  sizeId: sizeIdSchema,
  colour: colourSchema,
  quantity: z.number().int().min(1).max(LIMITS.quantity),
};

/** A ready-made poster takes a car, a colour and a size, and nothing else. */
const readyItemSchema = z.strictObject({ ...lineShape, productId: z.literal(READY_PRODUCT_ID), carSlug: slugSchema });
const ownCarItemSchema = z.strictObject({ ...lineShape, productId: z.literal(OWN_CAR_PRODUCT_ID), brief: carBriefSchema });

export const cartItemInputSchema = z.union([readyItemSchema, ownCarItemSchema]);

export const cartItemsSchema = z.array(cartItemInputSchema).min(1).max(LIMITS.cartLines);

export const quoteRequestSchema = z.strictObject({
  items: z.array(cartItemInputSchema).max(LIMITS.cartLines),
  country: z.string().length(2).optional(),
});

export const orderIdSchema = z
  .string()
  .transform((v) => latinDigits(v).trim().toUpperCase())
  .pipe(z.string().regex(ORDER_ID_PATTERN, "Enter an order number like SC-100234"));

export const customerInputSchema = z.strictObject({
  name: text(LIMITS.customerName).pipe(
    z.string().min(2, "Enter your full name").max(LIMITS.customerName, "Name must be at most 80 characters").regex(PERSON_CHARS, "Name contains unsupported characters"),
  ),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email("Enter a valid email address"))
    .transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(24, "Enter a valid phone number")
    .transform(latinDigits)
    .pipe(z.string().regex(/^(?:|\+?[0-9 ()\-.]{6,20})$/, "Enter a valid phone number"))
    .optional()
    .transform((v) => v || undefined),
});

export const addressSchema = z.strictObject({
  line1: text(LIMITS.addressLine).pipe(
    z.string().min(3, "Enter your street address").max(LIMITS.addressLine, "Address must be at most 100 characters").regex(ADDRESS_CHARS, "Address contains unsupported characters"),
  ),
  line2: text(LIMITS.addressLine)
    .pipe(z.string().max(LIMITS.addressLine, "Address must be at most 100 characters").regex(/^(?:|[\p{L}\p{M}\p{N} .,'’#/\-–،]+)$/u, "Address contains unsupported characters"))
    .optional()
    .transform((v) => v || undefined),
  city: text(LIMITS.city).pipe(
    z.string().min(2, "Enter your city").max(LIMITS.city, "City must be at most 60 characters").regex(ADDRESS_CHARS, "City contains unsupported characters"),
  ),
  postalCode: z
    .string()
    .trim()
    .transform(latinDigits)
    .pipe(z.string().regex(/^[A-Za-z0-9][A-Za-z0-9 -]{1,10}[A-Za-z0-9]$/, "Enter a valid postal code")),
  // Format only. Which countries we ship to is decided by the server (see checkout-service), not the client.
  country: z.string().regex(/^[A-Z]{2}$/, "Choose a shipping country"),
});

/** A gift order: an optional note printed on a card, and a packing slip without prices. */
export const giftSchema = z.strictObject({
  note: text(LIMITS.giftNote)
    .pipe(z.string().max(LIMITS.giftNote, `Gift note must be at most ${LIMITS.giftNote} characters`).regex(NOTE_CHARS, "Gift note contains characters we can't print"))
    .optional()
    .transform((v) => v || undefined),
});

export const checkoutRequestSchema = z.strictObject({
  items: cartItemsSchema,
  customer: customerInputSchema,
  shipping: addressSchema,
  /** Present only when the customer ticked "This order is a gift". */
  gift: giftSchema.optional(),
});

export const confirmRequestSchema = z.strictObject({
  sessionId: z.string().min(10).max(600),
  checkout: checkoutRequestSchema,
});

export const lookupRequestSchema = z.strictObject({ orderId: orderIdSchema });

export const supportRequestSchema = z.strictObject({
  message: text(LIMITS.supportMessage).pipe(z.string().min(1, "Type a question").max(LIMITS.supportMessage, "Question must be at most 500 characters")),
});

/** Reads one preview: the signed token our server handed out when it started. */
export const previewTokenSchema = z.strictObject({ token: z.string().regex(/^[A-Za-z0-9_-]{8,300}\.[0-9]{10,16}\.[A-Za-z0-9_-]{20,100}$/, "Invalid preview") });

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;
export type CarBriefInput = z.infer<typeof carBriefSchema>;
