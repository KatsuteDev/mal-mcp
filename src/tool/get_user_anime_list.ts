import { z } from "zod";

import { user_anime_list } from "../fields.js";
import { anime_list_sort, anime_list_status } from "../mal.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, pagination, tool, username_schema } from "../tool.js";
import { transform_anime } from "../transform/anime.js";

export const get_user_anime_list = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_anime_list",
    config: {
        title: "Get User Anime List",
        description: "Get the anime on a user's MyAnimeList list, including their status, score, and progress for each. Read-only, lists can not be added to, edited, or removed from. Only use get_anime_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            username: username_schema(me),
            list_status: z.enum(anime_list_status).optional().describe("Only return anime with this status on the user's list, omit for all"),
            sort: z.enum(anime_list_sort).optional().describe("list_score is the user's highest scored first, list_updated_at is most recently updated first, anime_title is alphabetical, anime_start_date is newest release first"),
            ...pagination,
            include: user_anime_list.include
        }),
        annotations
    },
    handler: async ({ username, list_status, sort, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.getUserAnimeList(username, list_status, sort, offset, limit, user_anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});
