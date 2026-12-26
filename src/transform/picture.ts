export const without_main_picture = (value: any): any => {
    if(Array.isArray(value))
        return value.map(without_main_picture);

    if(value === null || typeof value !== "object")
        return value;

    return Object.fromEntries(
        Object.entries(value)
            .filter(([key]) => key !== "main_picture")
            .map(([key, v]) => [key, without_main_picture(v)])
    );
};