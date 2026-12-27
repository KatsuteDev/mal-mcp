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

import {character} from "../fields.js";
import {json} from "../json/json.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, tool} from "../tool.js";
import {transform_character} from "../transform/character.js";

export const get_character_by_id = (mal: MyAnimeList) => tool({
    name: "get_character_by_id",
    config: {
        title: "Get Character by ID",
        description: "Get details for a character by its MyAnimeList character ID. Characters can not be searched by name, only use IDs returned by get_anime_characters for a related anime. Do not guess IDs.",
        inputSchema: z.object({
            id: z.int().positive().describe("MyAnimeList character ID, from get_anime_characters"),
            include: character.include
        }),
        annotations
    },
    handler: async ({id, include}) =>
        json(transform_character(await mal.getCharacter(id, character.query(include)), include))
});