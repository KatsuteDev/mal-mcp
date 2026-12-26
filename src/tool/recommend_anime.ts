import { z } from "zod";

import type { MyAnimeList } from "../mal.js";
import { json_rating, rating_limit, rating_note } from "../rating.js";
import { annotations, tool, username_schema } from "../tool.js";
import { transform_anime } from "../transform/anime.js";

export const recommend_anime = (mal: MyAnimeList, me?: string) => tool({
    name: "recommend_anime",
    config: {
        title: "Recommend Anime",
        description: `Get a user's anime ratings, including their highest scored anime and their average score for each tag (MyAnimeList genres, themes, and demographics). Use this when the user asks if they would like an anime, or asks for anime recommendations. To judge an anime, get its genres and synopsis using search_anime or get_anime_by_id, then compare its genres to score_by_tag and its synopsis to the synopses in top. If the user has few scored anime then also try recommend_manga. ${rating_note}`,
        inputSchema: z.object({
            username: username_schema(me),
            limit: rating_limit
        }),
        annotations
    },
    handler: async ({ username, limit }) =>
        json_rating(
            limit,
            (offset, limit, fields) => mal.getUserAnimeList(username, undefined, "list_score", offset, limit, fields),
            transform_anime
        )
});
