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

const fields_person: string = `id,first_name,last_name,birthday,alternative_names,main_picture,num_favorites,more`;

const api: string = "https://api.myanimelist.net/v2";

// MyAnimeList sometimes accepts a request but never responds, trying again usually works
const timeout: number = 5_000;
const max_attempts: number = 3;

//

type Params = Record<string, string | number | undefined>;

export const anime_ranking = Object.freeze(["all", "airing", "upcoming", "tv", "ova", "movie", "special", "bypopularity", "favorite"] as const);
export type AnimeRanking = typeof anime_ranking[number];

export const anime_season = Object.freeze(["winter", "spring", "summer", "fall"] as const);
export type AnimeSeason = typeof anime_season[number];

export const anime_season_sort = Object.freeze(["anime_score", "anime_num_list_users"] as const);
export type AnimeSeasonSort = typeof anime_season_sort[number];

export const anime_list_status = Object.freeze(["watching", "completed", "on_hold", "dropped", "plan_to_watch"] as const);
export type AnimeListStatus = typeof anime_list_status[number];

export const anime_list_sort = Object.freeze(["list_score", "list_updated_at", "anime_title", "anime_start_date"] as const);
export type AnimeListSort = typeof anime_list_sort[number];

export const manga_ranking = Object.freeze(["all", "manga", "novels", "oneshots", "doujin", "manhwa", "manhua", "bypopularity", "favorite"] as const);
export type MangaRanking = typeof manga_ranking[number];

export const manga_list_status = Object.freeze(["reading", "completed", "on_hold", "dropped", "plan_to_read"] as const);
export type MangaListStatus = typeof manga_list_status[number];

export const manga_list_sort = Object.freeze(["list_score", "list_updated_at", "manga_title", "manga_start_date"] as const);
export type MangaListSort = typeof manga_list_sort[number];

//

export type MyAnimeList = ReturnType<typeof mal>;

export const mal = (client_id: string) => {
    const request = async (path: string, params: Params = {}) => {
        const query: URLSearchParams = new URLSearchParams({nsfw: "true"}); // required cause mal over tags ecchi

        for(const [key, value] of Object.entries(params).filter(([k, v]) => v))
            query.set(key, `${value}`);

        const load = async (attempt: number = 1): Promise<{response: Response; body: string}> => {
            try{
                const response: Response = await fetch(
                    `${api}/${path}?${query}`, {
                        headers: {
                            "Accept": "application/json",
                            "X-MAL-CLIENT-ID": client_id
                        },
                        signal: AbortSignal.timeout(timeout)
                    }
                );
                return {response, body: await response.text()}; // timeout includes the body
            }catch(error){
                if(attempt < max_attempts)
                    return load(attempt + 1);
                throw new Error("MyAnimeList did not respond, try again later", {cause: error});
            }
        };

        const {response, body} = await load();

        if(!response.ok)
            switch(response.status){
                case 400:
                    throw new Error("Invalid request, check the parameters");
                case 401:
                case 403:
                    throw new Error("MyAnimeList denied access, MAL_CLIENT_ID may be invalid or the content is private. Do not retry, tell the user");
                case 404:
                    throw new Error("Not found on MyAnimeList, check the ID or username");
                default:
                    throw new Error(`MyAnimeList returned HTTP ${response.status}, try again later`);
            }

        try{
            return JSON.parse(body);
        }catch(error){
            throw new Error("MyAnimeList returned a malformed response, try again later", {cause: error});
        }
    };

    return Object.freeze({
        // anime
        searchAnime: (q: string, offset: number, limit: number, fields: string) =>
            request("anime", {
                q,
                offset,
                limit,
                fields
            }),
        getAnime: (anime_id: number, fields: string) =>
            request(`anime/${anime_id}`, {
                fields
            }),
        getAnimeRanking: (ranking_type: AnimeRanking, offset: number, limit: number, fields: string) =>
            request("anime/ranking", {
                ranking_type,
                offset,
                limit,
                fields
            }),
        getSeasonalAnime: (year: number, season: AnimeSeason, sort: AnimeSeasonSort | undefined, offset: number, limit: number, fields: string) =>
            request(`anime/season/${year}/${season}`, {
                sort,
                offset,
                limit,
                fields
            }),
        getAnimeCharacters: (anime_id: number, offset: number, limit: number, fields: string) => // undocumented
            request(`anime/${anime_id}/characters`, {
                offset,
                limit,
                fields
            }),
        // manga
        searchManga: (q: string, offset: number, limit: number, fields: string) =>
            request("manga", {
                q,
                offset,
                limit,
                fields
            }),
        getManga: (manga_id: number, fields: string) =>
            request(`manga/${manga_id}`, {
                fields
            }),
        getMangaRanking: (ranking_type: MangaRanking, offset: number, limit: number, fields: string) =>
            request("manga/ranking", {
                ranking_type,
                offset,
                limit,
                fields
            }),
        // characters
        getCharacter: (character_id: number, fields: string) =>
            request(`characters/${character_id}`, {
                fields
            }),
        getPerson: (person_id: number) =>
            request(`people/${person_id}`, {
                fields: fields_person
            }),
        // user lists
        getUserAnimeList: (user_name: string, status: AnimeListStatus | undefined, sort: AnimeListSort | undefined, offset: number, limit: number, fields: string) =>
            request(`users/${encodeURIComponent(user_name)}/animelist`, {
                status,
                sort,
                offset,
                limit,
                fields
            }),
        getUserMangaList: (user_name: string, status: MangaListStatus | undefined, sort: MangaListSort | undefined, offset: number, limit: number, fields: string) =>
            request(`users/${encodeURIComponent(user_name)}/mangalist`, {
                status,
                sort,
                offset,
                limit,
                fields
            }),
    });
};