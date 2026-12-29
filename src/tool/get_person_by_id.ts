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

import {json} from "../json/json.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, tool} from "../tool.js";
import {transform} from "../transform/transform.js";

export const get_person_by_id = (mal: MyAnimeList) => tool({
    name: "get_person_by_id",
    config: {
        title: "Get Person by ID",
        description: "Get full details for a person by their MyAnimeList person ID, including birthday, alternative names, and other information. People can not be searched by name, only use IDs from the authors of a related manga, returned by get_manga_by_id, search_manga, or get_manga_ranking when include has authors. IDs for voice actors and anime staff are not available. Do not guess IDs.",
        inputSchema: z.object({
            id: z.int().positive().describe("MyAnimeList person ID, from the authors of a manga")
        }),
        annotations
    },
    handler: async ({id}) =>
        json(transform("people", await mal.getPerson(id), ["main_picture"]))
});