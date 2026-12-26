import { z } from "zod";

import { manga } from "../fields.js";
import type { MyAnimeList } from "../mal.js";
import { annotations, ids_schema, json_by_ids, tool } from "../tool.js";
import { transform_manga } from "../transform/manga.js";

export const get_manga_by_id = (mal: MyAnimeList) => tool({
    name: "get_manga_by_id",
    config: {
        title: "Get Manga by ID",
        description: "Get details for one or more manga by MyAnimeList manga ID. Use search_manga to find IDs, and request multiple IDs in one call instead of calling this repeatedly. IDs that fail have an error instead of details.",
        inputSchema: z.object({
            ids: ids_schema.describe("MyAnimeList manga IDs, up to 10"),
            include: manga.include
        }),
        annotations
    },
    handler: ({ ids, include }) =>
        json_by_ids(ids, async id => transform_manga(await mal.getManga(id, manga.query(include)), include))
});