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

import {character_list} from "../fields.js";
import {json_page} from "../json/json_page.js";
import type {MyAnimeList} from "../mal.js";
import {annotations, pagination, tool} from "../tool.js";
import {transform_character} from "../transform/character.js";

export const get_anime_characters = (mal: MyAnimeList) => tool({
    name: "get_anime_characters",
    config: {
        title: "Get Anime Characters",
        description: "Get the characters in an anime by its MyAnimeList anime ID, including their character IDs, names, and roles. Use search_anime to find the anime ID, and only use get_character_by_id for fields not available here. Not available for manga. If next_page is present there are more results, set page to it to get them.",
        inputSchema: z.object({
            anime_id: z.int().positive().describe("MyAnimeList anime ID"),
            ...pagination,
            include: character_list.include
        }),
        annotations
    },
    handler: async ({anime_id, limit, page, include}) =>
        json_page(
            {page, limit},
            offset => mal.getAnimeCharacters(anime_id, offset, limit, character_list.query(include)),
            character => transform_character(character, include)
        )
});