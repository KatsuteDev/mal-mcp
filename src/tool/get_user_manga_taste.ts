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
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import {manga_list_status} from "../mal.js";
import type {MyAnimeList} from "../mal.js";
import {rating, rating_limit, rating_note, rating_tags, rating_years} from "../ctr/rating.js";
import {tool, username_schema} from "../tool.js";
import {transform} from "../transform/transform.js";

export const get_user_manga_taste = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_manga_taste",
    title: "Get User Manga Taste",
    description: `Get a user's manga taste, use this for manga recommendations, or when the user asks if they would like a manga, what they usually like, or how many manga they have completed, dropped, or planned. Includes their highest scored manga and the count and average score for each tag (MyAnimeList genres, themes, and demographics), overall and for recent years and their seasons, and how many manga they have for each status. Use check_user_manga_list to make sure that a recommendation is not already on their list. To judge a manga, get its genres and synopsis using search_manga or get_manga_by_id, then compare its genres to the tags in all and by_year, and its synopsis to the synopses in top. If the user has few scored manga then also try get_user_anime_taste. ${rating_note}`,
    input_schema: {
        username: username_schema(me),
        limit: rating_limit,
        years: rating_years,
        tags: rating_tags
    }
}, async ({username, limit, years, tags}) =>
    rating(
        limit,
        years,
        tags,
        manga_list_status,
        (offset, limit, fields) => mal.getUserMangaList(username, undefined, "list_score", offset, limit, fields),
        manga => transform("manga", manga)
    )
);