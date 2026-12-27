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
import {json_rating, rating_limit, rating_note} from "../json/json_rating.js";
import {annotations, tool, username_schema} from "../tool.js";
import {transform_manga} from "../transform/manga.js";

export const recommend_manga = (mal: MyAnimeList, me?: string) => tool({
    name: "recommend_manga",
    config: {
        title: "Recommend Manga",
        description: `Get a user's manga ratings, including their highest scored manga and their average score for each tag (MyAnimeList genres, themes, and demographics). Use this when the user asks if they would like a manga, or asks for manga recommendations. To judge a manga, get its genres and synopsis using search_manga or get_manga_by_id, then compare its genres to score_by_tag and its synopsis to the synopses in top. If the user has few scored manga then also try recommend_anime. ${rating_note}`,
        inputSchema: z.object({
            username: username_schema(me),
            limit: rating_limit
        }),
        annotations
    },
    handler: async ({username, limit}) =>
        json_rating(
            limit,
            (offset, limit, fields) => mal.getUserMangaList(username, undefined, "list_score", offset, limit, fields),
            transform_manga
        )
});
