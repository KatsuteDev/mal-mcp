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

import type {MyAnimeList} from "../mal.js";
import {markdown_tree, tree_inputs, tree_note} from "../markdown/markdown_tree.js";
import {annotations, tool} from "../tool.js";

export const get_manga_tree = (mal: MyAnimeList) => tool({
    name: "get_manga_tree",
    config: {
        title: "Get Manga Tree",
        description: `Get a tree of all manga in the same series as a MyAnimeList manga ID, including sequels, prequels, side stories, and spin-offs. Use this when the user asks for the reading order, relations, or everything in a series. Use search_manga to find the ID. Only includes manga, use get_anime_tree for anime. ${tree_note}`,
        inputSchema: z.object({
            id: z.int().positive().describe("MyAnimeList manga ID"),
            ...tree_inputs
        }),
        annotations
    },
    handler: ({id, limit, relations, bold}) =>
        markdown_tree(id, limit, relations, bold, "manga", mal.getManga)
});