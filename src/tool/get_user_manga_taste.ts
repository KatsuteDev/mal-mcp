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

import {manga_list_status} from "../mal.js";
import type {MyAnimeList} from "../mal.js";
import {json_rating, rating_limit, rating_note} from "../json/json_rating.js";
import {annotations, tool, username_schema} from "../tool.js";
import {transform} from "../transform/transform.js";

export const get_user_manga_taste = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_manga_taste",
    config: {
        title: "Get User Manga Taste",
        description: `Get a user's manga taste, use this for manga recommendations, or when the user asks if they would like a manga, what they usually like, or how many manga they have completed, dropped, or planned. Includes their highest scored manga and the count, average score, and difference from the MyAnimeList average for each tag (MyAnimeList genres, themes, and demographics), overall and for recent years and seasons, and how many manga they have for each status. Use check_user_manga_list to make sure that a recommendation is not already on their list. To judge a manga, get its genres and synopsis using search_manga or get_manga_by_id, then compare its genres to the tags in all, by_year, and by_season, and its synopsis to the synopses in top. If the user has few scored manga then also try get_user_anime_taste. ${rating_note}`,
        inputSchema: z.object({
            username: username_schema(me),
            limit: rating_limit
        }),
        annotations
    },
    handler: async ({username, limit}) =>
        json_rating(
            limit,
            manga_list_status,
            (offset, limit, fields) => mal.getUserMangaList(username, undefined, "list_score", offset, limit, fields),
            manga => transform("manga", manga)
        )
});