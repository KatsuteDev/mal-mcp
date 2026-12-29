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

import {transform} from "./transform.js";

// fields used to check availability -> tool field that returns them
const availability_fields: Record<string, string> = {
    media_type: "type",
    start_date: "dates",
    num_list_users: "popularity",
    num_scoring_users: "score"
};

// movies are often only in Japanese theaters at first, and some are never released elsewhere, most users plan to watch it and few have scored it
const is_likely_unavailable = ({media_type, start_date, num_list_users, num_scoring_users}: any): boolean => {
    if(media_type !== "movie" || !/^\d{4}-\d{2}-\d{2}$/.test(start_date ?? "")) // date can be missing, or only have a year
        return false;
    return Date.parse(start_date) <= Date.now()
        && num_list_users >= 1000 // obscure movies have few scores because they are dropped, not because they are unavailable
        && num_scoring_users / num_list_users <= 0.1; // widely available movies are usually scored by more than 15% of users
};

export const transform_anime = (data: any, include: string[] = []) => {
    const anime: any = transform("anime", data, include);

    if(anime.broadcast){
        const days: string[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

        const am_pm = (hours: number, minutes: number): string =>
            `${hours % 12 || 12}:${`${minutes}`.padStart(2, "0")} ${hours % 24 < 12 ? "AM" : "PM"}`;

        const weekday: number = days.indexOf(anime.broadcast.day_of_the_week);
        const [, hours, minutes] = /^(\d{1,2}):(\d{2})/.exec(anime.broadcast.start_time ?? "") ?? [];

        if(hours && minutes){ // time can be missing
            anime.broadcast = {...anime.broadcast, start_time: am_pm(+hours, +minutes), timezone: "Asia/Tokyo"};

            if(weekday !== -1){ // day can be 'other'
                // use this week's broadcast, local daylight savings depends on the date
                const local: Date = new Date();
                local.setUTCHours((weekday - local.getUTCDay()) * 24 + +hours - 9, +minutes); // Japan is always UTC+9

                anime.broadcast.local = {
                    day_of_the_week: days[local.getDay()],
                    start_time: am_pm(local.getHours(), local.getMinutes()),
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                };
            }
        }
    }

    // start_date is only returned if dates or broadcast was requested
    if(is_likely_unavailable(anime))
        anime.availability_note = "Already released, but few users have seen it, so it is likely not available outside of Japan. This does not apply if the user is in Japan. This is an estimate, check for a local release. Only mention this if the user asks about the release or watching it.";

    // popularity is the only one of these that is never a default
    for(const [field, key] of Object.entries(availability_fields))
        if(include.length ? !include.includes(key) : key === "popularity")
            delete anime[field];

    return anime;
};