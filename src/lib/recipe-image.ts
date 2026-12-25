import type { Recipe } from "./types";

const DEGUE_IMAGE = "https://i.pinimg.com/736x/8d/e1/37/8de137e9f67401796e1b9893f4a2b541.jpg";

/** Replaces the legacy Degué photo that contains a third-party watermark. */
export function getRecipeImage(recipe: Pick<Recipe, "title" | "image_url">) {
  if (/d[eéèê]gu[eéèê]/i.test(recipe.title)) return DEGUE_IMAGE;
  return recipe.image_url;
}
