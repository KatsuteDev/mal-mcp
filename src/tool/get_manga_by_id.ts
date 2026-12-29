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

import {manga} from "../fields.js";
import {json_by_ids} from "../json/json_by_ids.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, ids_schema, tool} from "../tool.js";
import {transform} from "../transform/transform.js";

export const get_manga_by_id = (mal: MyAnimeList) => tool({
    name: "get_manga_by_id",
    config: {
        title: "Get Manga by ID",
        description: "Get details for one or more manga by MyAnimeList manga ID. Use search_manga to find IDs, and request multiple IDs in one call instead of calling this repeatedly. IDs that fail have an error instead of details.",
        inputSchema: z.object({
            ids: ids_schema.describe("MyAnimeList manga IDs, up to 10"),
            include: manga.include
        }),
        annotations
    },
    handler: ({ids, include}) =>
        json_by_ids(ids, async id => transform("manga", await mal.getManga(id, manga.query(include)), include))
});