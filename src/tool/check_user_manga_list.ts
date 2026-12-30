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
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import {check_ids, check_list} from "../ctr/check_list.js";
import type {MyAnimeList} from "../mal.js";
import {tool, username_schema} from "../tool.js";
import {transform} from "../transform/transform.js";

export const check_user_manga_list = (mal: MyAnimeList, me?: string) => tool({
    name: "check_user_manga_list",
    title: "Check User Manga List",
    description: "Check if specific manga are on a user's MyAnimeList list, and get their status, score, and progress for each. Use this when the user asks if they have read something, or to remove what they have already read before recommending manga. Use search_manga to find IDs, and check multiple IDs in one call instead of calling this repeatedly.",
    input_schema: {
        username: username_schema(me),
        ids: check_ids.describe("MyAnimeList manga IDs, up to 100")
    }
}, async ({username, ids}) =>
    check_list(
        ids,
        (offset, limit, fields) => mal.getUserMangaList(username, undefined, undefined, offset, limit, fields),
        manga => transform("manga", manga)
    )
);