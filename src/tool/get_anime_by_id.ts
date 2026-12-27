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

import {anime} from "../fields.js";
import {json_by_ids} from "../json/json_by_ids.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, ids_schema, tool} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

export const get_anime_by_id = (mal: MyAnimeList) => tool({
    name: "get_anime_by_id",
    config: {
        title: "Get Anime by ID",
        description: "Get details for one or more anime by MyAnimeList anime ID. Use search_anime to find IDs, and request multiple IDs in one call instead of calling this repeatedly. IDs that fail have an error instead of details.",
        inputSchema: z.object({
            ids: ids_schema.describe("MyAnimeList anime IDs, up to 10"),
            include: anime.include
        }),
        annotations
    },
    handler: ({ids, include}) =>
        json_by_ids(ids, async id => transform_anime(await mal.getAnime(id, anime.query(include)), include))
});