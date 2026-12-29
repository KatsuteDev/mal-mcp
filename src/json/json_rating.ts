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

import type {CallToolResult} from "@modelcontextprotocol/server";
import {z} from "zod";

import {load_list} from "../list.js";
import {json} from "./json.js";

export const rating_limit: z.ZodDefault<z.ZodInt> = z.int().min(1).max(50).default(10).describe("Number of highest scored entries to return in top, does not affect all, by_year, or by_season");

export const rating_note: string = "list is how many entries the user has on their entire list for each status, including unscored entries. Everything else only includes entries the user scored, except for dropped and planned. all covers every scored entry, by_year and by_season cover their most recent active years and seasons, based on when they finished the entry, or last updated it if there is no finish date, not when it was released. Tags are sorted by most common first, by_year and by_season only have the most common tags. count is how many entries were scored, average_score is the user's average, and average_vs_mal is how much higher or lower the user scores than the MyAnimeList average for the same entries. Compare the average_score and average_vs_mal of a tag to the overall values in all, not to 10 or 0, because some users score everything high or low. Use both the count and the averages, a tag with a high count is something the user often chooses even if its average is lower, because averages drop as more entries are scored, while averages from a low count are unreliable. In all, each tag also has dropped and planned, which are how many entries with that tag the user dropped or plans to start, scored or not. Many dropped compared to count means the user often does not enjoy that tag, planned only means they are interested, not that they like it. Use by_year and by_season to find recent interests and compare them to all to see if tastes have changed. Explain which tags and entries the conclusion is based on. If the count in all is low then tell the user there is not enough data to be confident.";

// limit recent periods to keep the response small
const recent_years: number = 3;
const recent_seasons: number = 4;
const recent_tags: number = 15;

const seasons: string[] = ["winter", "spring", "summer", "fall"];

// number of entries the user has for each status
const status_counts = (entries: any[], statuses: readonly string[]): Record<string, number> => ({
    total: entries.length,
    ...Object.fromEntries(statuses.map(status => [status, entries.filter(({list_status}) => list_status.status === status).length]))
});

const tag_names = (node: any): string[] => node.genres?.map((genre: any) => genre.name) ?? []; // genres can be missing

const average = (values: number[]): number | undefined =>
    values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length * 100) / 100 : undefined;

// MyAnimeList uses a score of 0 for entries that are not scored
const is_scored = (entry: any): boolean => entry?.list_status?.score > 0;

// unscored entries can not be averaged
const summary = (entries: any[]) => {
    const scored: any[] = entries.filter(is_scored);
    return {
        count: scored.length,
        average_score: average(scored.map(({list_status}) => list_status.score)),
        average_vs_mal: average(scored.filter(({node}) => node.mean).map(({node, list_status}) => list_status.score - node.mean)) // mean can be missing
    };
};

const unscored_summary = (entries: any[]) => ({
    dropped: entries.filter(({list_status}) => list_status.status === "dropped").length,
    planned: entries.filter(({list_status}) => list_status.status?.startsWith("plan_to_")).length
});

const group = (entries: any[], keys: (entry: any) => string[]): [string, any[]][] => {
    const groups: Map<string, any[]> = new Map<string, any[]>();
    for(const entry of entries)
        for(const key of keys(entry))
            if(groups.has(key))
                groups.get(key)!.push(entry);
            else
                groups.set(key, [entry]);
    return [...groups];
};

const breakdown = (entries: any[], {unscored = false, tag_limit}: {unscored?: boolean; tag_limit?: number}) => ({
    ...summary(entries),
    tags: group(entries, ({node}) => tag_names(node))
        .map(([tag, entries]): any => ({tag, ...summary(entries), ...unscored && unscored_summary(entries)}))
        .filter(({count, dropped, planned}) => count || dropped || planned)
        .sort((a, b) => b.count - a.count || (b.average_score ?? 0) - (a.average_score ?? 0))
        .slice(0, tag_limit)
});

// finish date is set by the user and can be missing, or only have a year
const date = ({list_status}: any): string => list_status.finish_date ?? list_status.updated_at ?? "";

// sortable, year then season index
const year = (entry: any): string[] => /^\d{4}/.exec(date(entry)) ?? [];
const season = (entry: any): string[] => {
    const [, year, month] = /^(\d{4})-(\d{2})/.exec(date(entry)) ?? [];
    return year && month ? [`${year} ${Math.floor((+month - 1) / 3)}`] : [];
};

const recent = (entries: any[], keys: (entry: any) => string[], limit: number): [string, any[]][] =>
    group(entries, keys).sort(([a], [b]) => b.localeCompare(a)).slice(0, limit);

// get must return the list sorted by highest score first
export const json_rating = async (limit: number, statuses: readonly string[], get: (offset: number, limit: number, fields: string) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    // synopses are large, only request them for the top entries
    const top: any = await get(0, limit, "id,title,list_status,genres,synopsis,mean");

    const entries: any[] = await load_list((offset, limit) => get(offset, limit, "id,list_status{finish_date},genres,mean"));
    const scored: any[] = entries.filter(is_scored);

    return json({
        list: status_counts(entries, statuses),
        top: top.data.filter(is_scored).map(({node, list_status}: any) => {
            const {id, title, url, genres, synopsis, mean} = transform(node);
            return {
                id,
                title,
                url,
                score: list_status.score,
                mal_score: mean,
                status: list_status.status,
                tags: genres?.map((genre: any) => genre.name),
                synopsis
            };
        }),
        all: breakdown(entries, {unscored: true}),
        by_year: recent(scored, year, recent_years).map(([year, entries]) => ({year: +year, ...breakdown(entries, {tag_limit: recent_tags})})),
        by_season: recent(scored, season, recent_seasons).map(([key, entries]) => {
            const [year, index] = key.split(" ");
            return {year: +year!, season: seasons[+index!], ...breakdown(entries, {tag_limit: recent_tags})};
        })
    });
};