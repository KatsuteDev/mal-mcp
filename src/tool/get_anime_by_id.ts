import { z } from "zod";

import { anime } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, ids_schema, json_by_ids, tool } from "../tool.js";
import { transform_anime } from "../transform/anime.js";

export const get_anime_by_id = (mal: MyAnimeList) => tool({
    name: "get_anime_by_id",
    config: {
        title: "Get Anime by ID",
        description: "Get details for one or more anime by MyAnimeList anime ID. Use search_anime to find IDs, and request multiple IDs in one call instead of calling this repeatedly. IDs that fail have an error instead of details.",
        inputSchema: z.object({
            ids: ids_schema.describe("MyAnimeList anime IDs, up to 10"),
            include: anime.include
        }),
        annotations
    },
    handler: ({ ids, include }) =>
        json_by_ids(ids, async id => transform_anime(await mal.getAnime(id, anime.query(include)), include))
});