import { z } from "zod";

import { anime_ranking } from "../mal.js";
import { anime_list } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, pagination, tool } from "../tool.js";
import { transform_anime } from "../transform/anime.js";

export const get_anime_ranking = (mal: MyAnimeList) => tool({
    name: "get_anime_ranking",
    config: {
        title: "Get Anime Ranking",
        description: "Get the top anime on MyAnimeList for a ranking type, in ranked order. Only use get_anime_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            ranking_type: z.enum(anime_ranking).default("all").describe("Ranking to get, all is by score, bypopularity is by number of users, favorite is by number of favorites"),
            ...pagination,
            include: anime_list.include
        }),
        annotations
    },
    handler: async ({ ranking_type, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.getAnimeRanking(ranking_type, offset, limit, anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});