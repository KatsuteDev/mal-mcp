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

import {z} from "zod";

type Fields = Record<string, string>;

type Selection<F extends Fields> = Readonly<{
    include: z.ZodOptional<z.ZodArray<z.ZodEnum<{[K in keyof F & string]: K}>>>;
    query: (include?: (keyof F & string)[]) => string;
}>;

// tool field -> MyAnimeList fields

const media_fields = {
    alternative_titles: "alternative_titles",
    dates: "start_date,end_date",
    synopsis: "synopsis",
    score: "mean,rank,num_scoring_users",
    popularity: "popularity,num_list_users",
    type: "media_type",
    status: "status",
    genres: "genres",
    nsfw: "nsfw",
    timestamps: "created_at,updated_at",
    main_picture: "main_picture"
};

// MyAnimeList silently omits these from anything that returns a list
const media_detail_fields = {
    background: "background",
    pictures: "pictures",
    related: "related_anime,related_manga",
    recommendations: "recommendations"
};

// used to check if a movie is likely available, removed from the response if not requested
const availability_fields: string = "media_type,start_date,num_list_users,num_scoring_users";

export const anime_list_fields = Object.freeze({
    ...media_fields,
    dates: `${media_fields.dates},${availability_fields}`,
    episodes: "num_episodes,average_episode_duration",
    season: "start_season",
    broadcast: `broadcast,${availability_fields}`,
    source: "source",
    age_rating: "rating",
    studios: "studios"
});

export const anime_fields = Object.freeze({
    ...anime_list_fields,
    ...media_detail_fields,
    statistics: "statistics",
    themes: "opening_themes,ending_themes",
    videos: "videos"
});

export const manga_list_fields = Object.freeze({
    ...media_fields,
    chapters: "num_volumes,num_chapters",
    authors: "authors{first_name,last_name}"
});

export const manga_fields = Object.freeze({
    ...manga_list_fields,
    ...media_detail_fields,
    serialization: "serialization{name,role}"
});

export const user_anime_list_fields = Object.freeze({
    ...anime_list_fields,
    list_details: "list_status{start_date,finish_date,priority,tags,comments,num_times_rewatched,rewatch_value}"
});

export const user_manga_list_fields = Object.freeze({
    ...manga_list_fields,
    list_details: "list_status{start_date,finish_date,priority,tags,comments,num_times_reread,reread_value}"
});

export const character_list_fields = Object.freeze({
    alternative_name: "alternative_name",
    favorites: "num_favorites",
    biography: "biography",
    main_picture: "main_picture"
});

export const character_fields = Object.freeze({
    ...character_list_fields,
    pictures: "pictures",
    animeography: "animeography"
});

//

// fields returned when include is omitted, everything else has to be asked for
const selection = <F extends Fields>(always: string, fields: F, defaults: (keyof F & string)[], note: string = "") => {
    const keys: (keyof F & string)[] = Object.keys(fields) as (keyof F & string)[];
    return Object.freeze({
        include: z.array(z.enum(keys)).optional().describe(
            `Only request what is needed. When set, returns only the ID, name or title, url, and these fields. When omitted, returns ${defaults.join(", ") || "only the ID, name, and url"}.${note && ` ${note}`}`
        ),
        query: (include?: (keyof F & string)[]): string =>
            [always, ...(include?.length ? include : defaults).map(key => fields[key])].join(",")
    });
};

const missing = (list: Fields, full: Fields, tool: string): string =>
    `Not available here: ${Object.keys(full).filter(key => !(key in list)).join(", ")}. For those, use ${tool}.`;

const broadcast_note: string = "broadcast has the weekly air time in Japan time, and already converted to the user's timezone in local, no other conversion is needed. Movies do not have a broadcast, use dates. If the user asks when or where they can watch a movie, include dates or broadcast, availability_note is returned if the movie is likely not available outside of Japan.";

export const anime_list: Selection<typeof anime_list_fields> = selection("id,title", anime_list_fields,
    ["alternative_titles", "type", "status", "dates", "score", "genres", "episodes"],
    `${broadcast_note} ${missing(anime_list_fields, anime_fields, "get_anime_by_id")}`);

export const anime: Selection<typeof anime_fields> = selection("id,title", anime_fields,
    ["alternative_titles", "type", "status", "dates", "score", "genres", "episodes", "synopsis"],
    broadcast_note);

export const manga_list: Selection<typeof manga_list_fields> = selection("id,title", manga_list_fields,
    ["alternative_titles", "type", "status", "dates", "score", "genres", "chapters"],
    missing(manga_list_fields, manga_fields, "get_manga_by_id"));

export const manga: Selection<typeof manga_fields> = selection("id,title", manga_fields,
    ["alternative_titles", "type", "status", "dates", "score", "genres", "chapters", "synopsis"]);

const list_note: string = "The user's own status, score, progress, and start and finish dates are always returned in list_status, list_details adds their priority, tags, comments, and repeats. score and status are for the entry itself, not the user.";

export const user_anime_list: Selection<typeof user_anime_list_fields> = selection("id,title,list_status", user_anime_list_fields,
    ["type", "episodes"],
    `${list_note} ${broadcast_note} ${missing(anime_list_fields, anime_fields, "get_anime_by_id")}`);

export const user_manga_list: Selection<typeof user_manga_list_fields> = selection("id,title,list_status", user_manga_list_fields,
    ["type", "chapters"],
    `${list_note} ${missing(manga_list_fields, manga_fields, "get_manga_by_id")}`);

export const character_list: Selection<typeof character_list_fields> = selection("id,first_name,last_name", character_list_fields,
    [],
    missing(character_list_fields, character_fields, "get_character_by_id"));

export const character: Selection<typeof character_fields> = selection("id,first_name,last_name", character_fields,
    ["alternative_name", "biography"]);