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

import type {CallToolResult} from "@modelcontextprotocol/server";
import {z} from "zod";

import {load_list} from "../list.js";
import {json} from "./json.js";

export const rating_limit: z.ZodDefault<z.ZodInt> = z.int().min(1).max(50).default(10).describe("Number of highest scored entries to return in top, does not affect all or by_year");

export const rating_years: z.ZodDefault<z.ZodInt> = z.int().min(1).max(10).default(3).describe("Number of most recent active years to return in by_year. Increase this only if the user asks about older years or how their taste changed over time, more years return a much larger response");

export const rating_tags: z.ZodDefault<z.ZodInt> = z.int().min(1).max(50).default(15).describe("Number of most common tags to return for each year and season in by_year, does not affect all. Increase this only if the user asks about less common tags in a year or season, more tags return a larger response");

export const rating_note: string = "list is how many entries the user has on their entire list for each status, including unscored entries. Everything else only includes entries the user scored, except for dropped and planned. all covers every scored entry, by_year covers their most recent active years, with the year as the key and the oldest first. Each year has totals for the whole year, and the same for each active season in winter, spring, summer, and fall, these are already part of the year so do not add them together. Entries with only a finish year are not in any season. Years and seasons are based on when they finished the entry, or last updated it if there is no finish date, not when it was released. Tags are sorted by most common first, by_year only has the most common tags. count is how many entries were scored, and average_score is the user's average. Compare the average_score of a tag to the overall average_score in all, not to 10 or 0, because some users score everything high or low. Use both the count and the average, a tag with a high count is something the user often chooses even if its average is lower, because averages drop as more entries are scored, while averages from a low count are unreliable. In all, each tag also has dropped and planned, which are how many entries with that tag the user dropped or plans to start, scored or not. Many dropped compared to count means the user often does not enjoy that tag, planned only means they are interested, not that they like it. Use by_year to find recent interests and compare them to all to see if tastes have changed. Explain which tags and entries the conclusion is based on. If the count in all is low then tell the user there is not enough data to be confident.";

const is_scored = (entry: any): boolean => entry?.list_status?.score > 0;

const summary = (entries: any[]) => {
    const scored: any[] = entries.filter(is_scored);
    return {
        count: scored.length,
        average_score: scored.length ? Math.round(scored.reduce((sum, {list_status}) => sum + list_status.score, 0) / scored.length * 100) / 100 : undefined
    };
};

const group_by = (entries: any[], keys: (entry: any) => string[]): [string, any[]][] => {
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
    tags: group_by(entries, ({node}) => node.genres?.map((genre: any) => genre.name) ?? []) // group by tag
        .map(([tag, entries]): any => ({
            tag,
            ...summary(entries),
            ...unscored && {
                dropped: entries.filter(({list_status}) => list_status.status === "dropped").length,
                planned: entries.filter(({list_status}) => list_status.status?.startsWith("plan_to_")).length
            }
        }))
        .filter(({count, dropped, planned}) => count || dropped || planned)
        .sort((a, b) => b.count - a.count || (b.average_score ?? 0) - (a.average_score ?? 0))
        .slice(0, tag_limit)
});

const date = ({list_status}: any): string => list_status.finish_date ?? list_status.updated_at ?? ""; // recency by explicit date or updated

const year = (entry: any): string[] => /^\d{4}/.exec(date(entry)) ?? [];
const season = (entry: any): string[] => {
    const [, month] = /^\d{4}-(\d{2})/.exec(date(entry)) ?? [];
    return month ? [`${Math.floor((+month - 1) / 3)}`] : []; // index so it can be sorted
};

export const rating = async (limit: number, years: number, tags: number, statuses: readonly string[], get: (offset: number, limit: number, fields: string) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    // synopsis only for top
    const top: any = await get(0, limit, "id,title,list_status,genres,synopsis,mean");

    const entries: any[] = await load_list((offset, limit) => get(offset, limit, "id,list_status{finish_date},genres"));
    const scored: any[] = entries.filter(is_scored);

    return json({
        list: { // number of entries the user has for each status
            total: entries.length,
            ...Object.fromEntries(statuses.map(status => [status, entries.filter(({list_status}) => list_status.status === status).length]))
        }, // top listings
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
        // scoring breakdowns
        all: breakdown(entries, {unscored: true}),
        by_year: Object.fromEntries(group_by(scored, year)
            .sort(([a], [b]) => b.localeCompare(a))
            .slice(0, years) // most recent
            .map(([year, entries]) => [year, {
                ...breakdown(entries, {tag_limit: tags}), // year breakdown
                ...Object.fromEntries(group_by(entries, season) // breakdown by season in year
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([index, entries]) => [["winter", "spring", "summer", "fall"][+index], breakdown(entries, {tag_limit: tags})]))
            }]))
    });
};