import { notFound } from "next/navigation";

/**
 * Catches unknown URLs inside a language (for example /en/missing) so they show
 * the translated not-found screen with the site header and footer.
 */
export default function UnknownPage() {
  notFound();
}
