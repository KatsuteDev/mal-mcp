export const transform_person = (data: any) => {
    const person = { ...data };

    person.url = `https://myanimelist.net/people/${person.id}`;

    return person;
};