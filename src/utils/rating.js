// averages are shown with one decimal (4.3), and null means "nobody has rated yet"
export const round1 = (n) => (n == null ? null : Math.round(n * 10) / 10);