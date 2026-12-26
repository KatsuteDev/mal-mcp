import { z } from "zod";

import { character } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, json, tool } from "../tool.js";
import { transform_character } from "../transform/character.js";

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
    handler: async ({ id, include }) =>
        json(transform_character(await mal.getCharacter(id, character.query(include)), include))
});