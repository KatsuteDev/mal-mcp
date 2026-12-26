#!/usr/bin/env node
// ^ mac and linux requires this

import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createRequire } from "module";

import { mal } from "./mal.js";
import { get_anime_by_id } from "./tool/get_anime_by_id.js";
import { get_anime_characters } from "./tool/get_anime_characters.js";
import { get_anime_ranking } from "./tool/get_anime_ranking.js";
import { get_character_by_id } from "./tool/get_character_by_id.js";
import { get_manga_by_id } from "./tool/get_manga_by_id.js";
import { get_manga_ranking } from "./tool/get_manga_ranking.js";
import { get_person_by_id } from "./tool/get_person_by_id.js";
import { get_seasonal_anime } from "./tool/get_seasonal_anime.js";
import { get_user_anime_list } from "./tool/get_user_anime_list.js";
import { get_user_manga_list } from "./tool/get_user_manga_list.js";
import { recommend_anime } from "./tool/recommend_anime.js";
import { recommend_manga } from "./tool/recommend_manga.js";
import { search_anime } from "./tool/search_anime.js";
import { search_manga } from "./tool/search_manga.js";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const tools = [
    search_anime,
    get_anime_by_id,
    get_anime_ranking,
    get_seasonal_anime,
    get_anime_characters,
    search_manga,
    get_manga_by_id,
    get_manga_ranking,
    get_character_by_id,
    get_person_by_id,
    get_user_anime_list,
    get_user_manga_list,
    recommend_anime,
    recommend_manga
];

// write access is intentionally not supported, for security
const instructions = [
    "Read-only access to MyAnimeList. Adding, editing, or removing anything on a user's list, including status, score, and progress, is intentionally not supported for security.",
    "If the user asks to add, edit, or remove something, tell them this is read-only and ask if they want to open its MyAnimeList page to make the change themselves. Only open the page if they agree, if you can not open links then give them the link. Do not attempt to make the change for them using other tools.",
    "Use the url of an entry to link to or open its page. For nested entries without a url, pages are https://myanimelist.net/anime/{id}, https://myanimelist.net/manga/{id}, https://myanimelist.net/character/{id}, and https://myanimelist.net/people/{id}. If the ID is not known, search for it first."
].join("\n");

serveStdio(async () => {
    if(!process.env.MAL_CLIENT_ID){
        console.error("Missing MAL_CLIENT_ID environment variable, create one at https://myanimelist.net/apiconfig");
        process.exit(1);
    }

    const server = new McpServer({
        name: "mal-mcp",
        version
    }, {
        instructions
    });

    const client = mal(process.env.MAL_CLIENT_ID);
    const me = process.env.MAL_USERNAME?.trim();

    for(const init of tools){
        const tool = init(client, me);
        server.registerTool(tool.name, tool.config, tool.handler);
    }

    return server
});