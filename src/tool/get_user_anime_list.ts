/*
 * Copyright (C) 2026 Katsute <https://github.com/Katsute>
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, version 3 of the License.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import {z} from "zod";

import {user_anime_list} from "../fields.js";
import {json_page} from "../json/json_page.js";
import {anime_list_sort, anime_list_status} from "../mal.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, pagination, tool, username_schema} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

export const get_user_anime_list = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_anime_list",
    config: {
        title: "Get User Anime List",
        description: "Get the anime on a user's MyAnimeList list, including their status, score, and progress for each. Read-only, lists can not be added to, edited, or removed from. To check specific anime use check_user_anime_list. Only use get_anime_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            username: username_schema(me),
            list_status: z.enum(anime_list_status).optional().describe("Only return anime with this status on the user's list, omit for all"),
            sort: z.enum(anime_list_sort).optional().describe("list_score is the user's highest scored first, list_updated_at is most recently updated first, anime_title is alphabetical, anime_start_date is newest release first"),
            ...pagination,
            include: user_anime_list.include
        }),
        annotations
    },
    handler: async ({username, list_status, sort, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.getUserAnimeList(username, list_status, sort, offset, limit, user_anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});
