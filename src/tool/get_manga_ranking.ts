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

import {json_page} from "../json/json_page.js";
import {manga_ranking} from "../mal.js";
import {manga_list} from "../fields.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, pagination, tool} from "../tool.js";
import {transform} from "../transform/transform.js";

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
    handler: async ({ranking_type, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.getMangaRanking(ranking_type, offset, limit, manga_list.query(include)),
            manga => transform("manga", manga, include)
        )
});