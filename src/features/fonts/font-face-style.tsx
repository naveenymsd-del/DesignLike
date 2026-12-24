import { siteFontFaceCss, type FontFamilyInfo } from "@/content/fonts";

/**
 * Loads one DesignLike typeface on this site. React hoists <style href precedence>
 * into the head and de-duplicates it, so cards, posters and the tester can all ask
 * for the same family without repeating the rules.
 */
export function FontFaceStyle({ family }: { family: FontFamilyInfo }) {
  return (
    <style href={`dl-font-${family.slug}`} precedence="default">
      {siteFontFaceCss(family)}
    </style>
  );
}
