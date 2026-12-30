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

import {anime_list_status} from "../mal.js";
import type {MyAnimeList} from "../mal.js";
import {rating, rating_limit, rating_note, rating_tags, rating_years} from "../ctr/rating.js";
import {tool, username_schema} from "../tool.js";
import {transform_anime} from "../transform/anime.js";

export const get_user_anime_taste = (mal: MyAnimeList, me?: string) => tool({
    name: "get_user_anime_taste",
    title: "Get User Anime Taste",
    description: `Get a user's anime taste, use this for anime recommendations, or when the user asks if they would like an anime, what they usually like, or how many anime they have completed, dropped, or planned. Includes their highest scored anime and the count and average score for each tag (MyAnimeList genres, themes, and demographics), overall and for recent years and their seasons, and how many anime they have for each status. Use check_user_anime_list to make sure that a recommendation is not already on their list. To judge an anime, get its genres and synopsis using search_anime or get_anime_by_id, then compare its genres to the tags in all and by_year, and its synopsis to the synopses in top. If the user has few scored anime then also try get_user_manga_taste. ${rating_note}`,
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
        anime_list_status,
        (offset, limit, fields) => mal.getUserAnimeList(username, undefined, "list_score", offset, limit, fields),
        transform_anime
    )
);