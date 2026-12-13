export function normalizeJobSearch(text: string) {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLocaleLowerCase("vi")
        .replaceAll("đ", "d");
}
