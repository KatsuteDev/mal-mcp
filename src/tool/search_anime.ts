import { z } from "zod";

import { anime_list } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, search, tool } from "../tool.js";
import { transform_anime } from "../transform/anime.js";

export const search_anime = (mal: MyAnimeList) => tool({
    name: "search_anime",
    config: {
        title: "Search Anime",
        description: "Search MyAnimeList for anime by title. Returns matching anime with their IDs, only use get_anime_by_id for fields not available here. If next_page is present there are more results, set page to it to get them. Result order can change between requests, so pages may repeat or skip anime, when complete results are needed use a higher limit instead of multiple pages.",
        inputSchema: z.object({
            ...search,
            include: anime_list.include
        }),
        annotations
    },
    handler: async ({ query, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.searchAnime(query, offset, limit, anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});