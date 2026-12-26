const fields_anime: string = `id,title,main_picture,alternative_titles,start_date,end_date,synopsis,mean,rank,popularity,num_list_users,num_scoring_users,nsfw,created_at,updated_at,media_type,status,genres,pictures,background,related_anime,related_manga,recommendations,num_episodes,start_season,broadcast,source,average_episode_duration,rating,studios,statistics,opening_themes,ending_themes,videos,list_status{start_date,finish_date,priority,tags,comments,num_times_rewatched,rewatch_value},my_list_status{start_date,finish_date,priority,tags,comments,num_times_rewatched,rewatch_value}`;

const fields_manga: string = `id,title,main_picture,alternative_titles,start_date,end_date,synopsis,mean,rank,popularity,num_list_users,num_scoring_users,nsfw,created_at,updated_at,media_type,status,genres,pictures,background,related_anime,related_manga,recommendations,num_volumes,num_chapters,list_status{start_date,finish_date,priority,tags,comments,num_times_reread,reread_value},my_list_status{start_date,finish_date,priority,tags,comments,num_times_reread,reread_value},authors{first_name,last_name},serialization{name,role}`;

const fields_character: string = `id,first_name,last_name,alternative_name,main_picture,num_favorites,pictures,biography,animeography`;

const fields_person: string = `id,first_name,last_name,birthday,alternative_names,main_picture,num_favorites,more`;

const api: string = "https://api.myanimelist.net/v2";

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
        const query = new URLSearchParams({nsfw: "true"}); // required cause mal over tags ecchi

        for(const [key, value] of Object.entries(params).filter(([k, v]) => v))
            query.set(key, `${value}`);

        const response = await fetch(
            `${api}/${path}?${query}`, {
                headers: {
                    "Accept": "application/json",
                    "X-MAL-CLIENT-ID": client_id
                }
            }
        );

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
            return await response.json(); // await is required for catch to work
        }catch(error){
            throw new Error("MyAnimeList returned a malformed response, try again later", { cause: error });
        }
    };

    return Object.freeze({
        // anime
        searchAnime: (q: string, offset?: number, limit: number = 100, fields: string = fields_anime) =>
            request("anime", {
                q,
                offset,
                limit,
                fields
            }),
        getAnime: (anime_id: number, fields: string = fields_anime) =>
            request(`anime/${anime_id}`, {
                fields
            }),
        getAnimeRanking: (ranking_type: AnimeRanking, offset?: number, limit: number = 500, fields: string = fields_anime) =>
            request("anime/ranking", {
                ranking_type,
                offset,
                limit,
                fields
            }),
        getSeasonalAnime: (year: number, season: AnimeSeason, sort?: AnimeSeasonSort, offset?: number, limit: number = 500, fields: string = fields_anime) =>
            request(`anime/season/${year}/${season}`, {
                sort,
                offset,
                limit,
                fields
            }),
        getAnimeCharacters: (anime_id: number, offset?: number, limit: number = 100, fields: string = fields_character) => // undocumented
            request(`anime/${anime_id}/characters`, {
                offset,
                limit,
                fields
            }),
        // manga
        searchManga: (q: string, offset?: number, limit: number = 100, fields: string = fields_manga) =>
            request("manga", {
                q,
                offset,
                limit,
                fields
            }),
        getManga: (manga_id: number, fields: string = fields_manga) =>
            request(`manga/${manga_id}`, {
                fields
            }),
        getMangaRanking: (ranking_type: MangaRanking, offset?: number, limit: number = 500, fields: string = fields_manga) =>
            request("manga/ranking", {
                ranking_type,
                offset,
                limit,
                fields
            }),
        // characters
        getCharacter: (character_id: number, fields: string = fields_character) =>
            request(`characters/${character_id}`, {
                fields
            }),
        getPerson: (person_id: number) =>
            request(`people/${person_id}`, {
                fields: fields_person
            }),
        // user lists
        getUserAnimeList: (user_name: string, status?: AnimeListStatus, sort?: AnimeListSort, offset?: number, limit: number = 1000, fields: string = fields_anime) =>
            request(`users/${encodeURIComponent(user_name)}/animelist`, {
                status,
                sort,
                offset,
                limit,
                fields
            }),
        getUserMangaList: (user_name: string, status?: MangaListStatus, sort?: MangaListSort, offset?: number, limit: number = 1000, fields: string = fields_manga) =>
            request(`users/${encodeURIComponent(user_name)}/mangalist`, {
                status,
                sort,
                offset,
                limit,
                fields
            }),
    });
};