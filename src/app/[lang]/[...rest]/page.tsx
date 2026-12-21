import { notFound } from "next/navigation";

/** Deeper unknown addresses get the 404 page in the right language. */
export default function UnknownPage() {
  notFound();
}
