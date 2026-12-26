import { z } from "zod";

import { manga_list } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, search, tool } from "../tool.js";
import { transform_manga } from "../transform/manga.js";

export const search_manga = (mal: MyAnimeList) => tool({
    name: "search_manga",
    config: {
        title: "Search Manga",
        description: "Search MyAnimeList for manga by title. Returns matching manga with their IDs, only use get_manga_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            ...search,
            include: manga_list.include
        }),
        annotations
    },
    handler: async ({ query, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.searchManga(query, offset, limit, manga_list.query(include)),
            manga => transform_manga(manga, include)
        )
});