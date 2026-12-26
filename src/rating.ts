import type { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import { json } from "./tool.js";

const page_size = 1000; // MyAnimeList maximum

const average = (scores: readonly number[]): number | undefined =>
    scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 100) / 100 : undefined;

// MyAnimeList uses a score of 0 for entries that are not scored
const is_scored = (entry: any): boolean => entry.list_status?.score > 0;

export const rating_limit = z.int().min(1).max(50).default(10).describe("Number of highest scored entries to return in top, does not affect score_by_tag");

export const rating_note = "Compare tag averages to the user's overall average_score, not to 10, and give little weight to tags with a low count. Explain which tags and entries the conclusion is based on. If scored_count is low then tell the user there is not enough data to be confident.";

// get must return the list sorted by highest score first
export const json_rating = async (limit: number, get: (offset: number, limit: number, fields: string) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    // synopses are large, only request them for the top entries
    const top = await get(0, limit, "id,title,list_status,genres,synopsis");

    const scored: any[] = [];
    for(let offset = 0, next = true; next; offset += page_size){
        const { data, paging } = await get(offset, page_size, "id,list_status,genres");
        scored.push(...data.filter(is_scored));
        next = !!paging?.next;
    }

    const tags = new Map<string, number[]>();
    for(const { node, list_status } of scored)
        for(const { name } of node.genres ?? []) // genres can be missing
            tags.set(name, [...tags.get(name) ?? [], list_status.score]);

    return json({
        average_score: average(scored.map(entry => entry.list_status.score)),
        scored_count: scored.length,
        top: top.data.filter(is_scored).map(({ node, list_status }: any) => {
            const { id, title, url, genres, synopsis } = transform(node);
            return {
                id,
                title,
                url,
                score: list_status.score,
                status: list_status.status,
                tags: genres?.map((genre: any) => genre.name),
                synopsis
            };
        }),
        score_by_tag: [...tags]
            .map(([tag, scores]) => ({ tag, average_score: average(scores)!, count: scores.length }))
            .sort((a, b) => b.average_score - a.average_score || b.count - a.count)
    });
};