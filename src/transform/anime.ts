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

import {without_main_picture} from "./picture.js";

export const transform_anime = (data: any, include: string[] = []) => {
    const anime: any = include.includes("main_picture") ? {...data} : without_main_picture(data);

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

    anime.url = `https://myanimelist.net/anime/${anime.id}`;

    return anime;
};