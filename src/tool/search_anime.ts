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

import {anime_list} from "../fields.js";
import {json_page} from "../json/json_page.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, search, tool} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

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
    handler: async ({query, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.searchAnime(query, offset, limit, anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});