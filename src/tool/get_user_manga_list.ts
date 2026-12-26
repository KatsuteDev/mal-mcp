import { z } from "zod";

import { user_manga_list } from "../fields.js";
import { manga_list_sort, manga_list_status } from "../mal.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, pagination, tool, username_schema } from "../tool.js";
import { transform_manga } from "../transform/manga.js";

export const get_user_manga_list = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_manga_list",
    config: {
        title: "Get User Manga List",
        description: "Get the manga on a user's MyAnimeList list, including their status, score, and progress for each. Read-only, lists can not be added to, edited, or removed from. Only use get_manga_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            username: username_schema(me),
            list_status: z.enum(manga_list_status).optional().describe("Only return manga with this status on the user's list, omit for all"),
            sort: z.enum(manga_list_sort).optional().describe("list_score is the user's highest scored first, list_updated_at is most recently updated first, manga_title is alphabetical, manga_start_date is most recently started by the user first"),
            ...pagination,
            include: user_manga_list.include
        }),
        annotations
    },
    handler: async ({ username, list_status, sort, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.getUserMangaList(username, list_status, sort, offset, limit, user_manga_list.query(include)),
            manga => transform_manga(manga, include)
        )
});
