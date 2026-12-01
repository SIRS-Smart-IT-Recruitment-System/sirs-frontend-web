export function formatDateVi(isoDate?: string): string {
    if (!isoDate) return "—";
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}

export function formatNumberVi(value: number): string {
    return value.toLocaleString("vi-VN");
}
