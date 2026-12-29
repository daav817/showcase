import { apps } from "../content/apps.ts";
import { featured } from "../content/case-studies.ts";
import { accent } from "./accents.ts";

const others = apps.filter((a) => !featured.includes(a.slug)).map((a) => a.slug);

/** A project's colour, used by its tile on the home page and by its own page. It follows the order of the tiles. */
export const appAccent = (slug: string) => accent(featured.includes(slug) ? featured.indexOf(slug) : others.indexOf(slug));
