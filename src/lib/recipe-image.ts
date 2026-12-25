import type { Recipe } from "./types";

const DEGUE_IMAGE = "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&q=85&w=1000";

/** Replaces the legacy Degué photo that contains a third-party watermark. */
export function getRecipeImage(recipe: Pick<Recipe, "title" | "image_url">) {
  if (/d[eé]gu[eé]/i.test(recipe.title)) return DEGUE_IMAGE;
  return recipe.image_url;
}
