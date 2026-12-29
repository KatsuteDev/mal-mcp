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

import {check_ids, json_check_list} from "../json/json_check_list.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, tool, username_schema} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

export const check_user_anime_list = (mal: MyAnimeList, me?: string) => tool({
    name: "check_user_anime_list",
    config: {
        title: "Check User Anime List",
        description: "Check if specific anime are on a user's MyAnimeList list, and get their status, score, and progress for each. Use this when the user asks if they have watched something, or to remove what they have already watched before recommending anime. Use search_anime to find IDs, and check multiple IDs in one call instead of calling this repeatedly.",
        inputSchema: z.object({
            username: username_schema(me),
            ids: check_ids.describe("MyAnimeList anime IDs, up to 100")
        }),
        annotations
    },
    handler: async ({username, ids}) =>
        json_check_list(
            ids,
            (offset, limit, fields) => mal.getUserAnimeList(username, undefined, undefined, offset, limit, fields),
            transform_anime
        )
});