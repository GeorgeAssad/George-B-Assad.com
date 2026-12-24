import { notFound } from "next/navigation";

/** Any address that is not a page gets the "not found" page, in the visitor's language. */
export default function Missing(): never {
  notFound();
}
