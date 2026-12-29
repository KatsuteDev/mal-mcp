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

import {manga_list} from "../fields.js";
import {json_page} from "../json/json_page.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, search, tool} from "../tool.js";
import {transform} from "../transform/transform.js";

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
    handler: async ({query, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.searchManga(query, offset, limit, manga_list.query(include)),
            manga => transform("manga", manga, include)
        )
});