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
import {anime_season, anime_season_sort} from "../mal.js";
import {anime_list} from "../fields.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, pagination, tool} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

export const get_seasonal_anime = (mal: MyAnimeList) => tool({
    name: "get_seasonal_anime",
    config: {
        title: "Get Seasonal Anime",
        description: "Get anime from a specific year and season on MyAnimeList. Only use get_anime_by_id for fields not available here. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            year: z.int().min(1917).describe("Year of the season"),
            season: z.enum(anime_season).describe("winter is January to March, spring is April to June, summer is July to September, fall is October to December"),
            sort: z.enum(anime_season_sort).optional().describe("Sort by score or by number of users, both descending"),
            ...pagination,
            include: anime_list.include
        }),
        annotations
    },
    handler: async ({year, season, sort, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.getSeasonalAnime(year, season, sort, offset, limit, anime_list.query(include)),
            anime => transform_anime(anime, include)
        )
});