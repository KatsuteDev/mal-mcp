import { z } from "zod";

import { manga_ranking } from "../mal.js";
import { manga_list } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, pagination, tool } from "../tool.js";
import { transform_manga } from "../transform/manga.js";

export const get_manga_ranking = (mal: MyAnimeList) => tool({
    name: "get_manga_ranking",
    config: {
        title: "Get Manga Ranking",
        description: "Get the top manga on MyAnimeList for a ranking type, in ranked order. Only use get_manga_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            ranking_type: z.enum(manga_ranking).default("all").describe("Ranking to get, all is by score, bypopularity is by number of users, favorite is by number of favorites"),
            ...pagination,
            include: manga_list.include
        }),
        annotations
    },
    handler: async ({ ranking_type, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.getMangaRanking(ranking_type, offset, limit, manga_list.query(include)),
            manga => transform_manga(manga, include)
        )
});