import { Barlow_Condensed } from "next/font/google";

/**
 * The brand's italic condensed capitals, as used on the public site. The staff
 * layout does not load it for every heading (dense tables read better in the
 * plain font), so page titles and the sign-in page opt in with `pageTitle`.
 */
export const headingFont = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  style: "italic",
  display: "swap",
});

/** Class for a page's main title. */
export const pageTitle = `${headingFont.className} font-extrabold uppercase`;
