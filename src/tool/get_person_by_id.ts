import { z } from "zod";

import type { MyAnimeList } from "../mal.js";
import { annotations, json, tool } from "../tool.js";
import { transform_person } from "../transform/person.js";

export const get_person_by_id = (mal: MyAnimeList) => tool({
    name: "get_person_by_id",
    config: {
        title: "Get Person by ID",
        description: "Get full details for a person by their MyAnimeList person ID, including birthday, alternative names, and other information. People can not be searched by name, only use IDs from the authors of a related manga, returned by get_manga_by_id, search_manga, or get_manga_ranking when include has authors. IDs for voice actors and anime staff are not available. Do not guess IDs.",
        inputSchema: z.object({
            id: z.int().positive().describe("MyAnimeList person ID, from the authors of a manga")
        }),
        annotations
    },
    handler: async ({ id }) =>
        json(transform_person(await mal.getPerson(id)))
});