import { z } from "zod";

import { character_list } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json_page, pagination, tool } from "../tool.js";
import { transform_character } from "../transform/character.js";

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
    handler: async ({ anime_id, limit, page, include }) =>
        json_page(
            { page, limit },
            offset => mal.getAnimeCharacters(anime_id, offset, limit, character_list.query(include)),
            character => transform_character(character, include)
        )
});