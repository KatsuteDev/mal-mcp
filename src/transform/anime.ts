import { without_main_picture } from "./picture.js";

// MyAnimeList broadcasts are weekly in Japan time, add the equivalent in the timezone of this machine
const with_local_broadcast = (broadcast: { day_of_the_week?: string; start_time?: string }) => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const am_pm = (hours: number, minutes: number): string =>
        `${hours % 12 || 12}:${`${minutes}`.padStart(2, "0")} ${hours % 24 < 12 ? "AM" : "PM"}`;

    const weekday = days.indexOf(broadcast.day_of_the_week ?? "");
    const [, hours, minutes] = /^(\d{1,2}):(\d{2})/.exec(broadcast.start_time ?? "") ?? [];

    if(!hours || !minutes) // time can be missing
        return broadcast;

    const start_time = am_pm(+hours, +minutes);

    if(weekday === -1) // day can be 'other'
        return { ...broadcast, start_time, timezone: "Asia/Tokyo" };

    // use this week's broadcast, local daylight savings depends on the date
    const local = new Date();
    local.setUTCHours((weekday - local.getUTCDay()) * 24 + +hours - 9, +minutes); // Japan is always UTC+9

    return {
        ...broadcast,
        start_time,
        timezone: "Asia/Tokyo",
        local: {
            day_of_the_week: days[local.getDay()],
            start_time: am_pm(local.getHours(), local.getMinutes()),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        }
    };
};

export const transform_anime = (data: any, include: readonly string[] = []) => {
    const anime = include.includes("main_picture") ? { ...data } : without_main_picture(data);

    if(anime.broadcast)
        anime.broadcast = with_local_broadcast(anime.broadcast);

    anime.url = `https://myanimelist.net/anime/${anime.id}`;

    return anime;
};