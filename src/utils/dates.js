export function fmtDate(s) { return new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
export function fmtShort(s) { return new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
export function getDays(y, m) { return new Date(y, m + 1, 0).getDate(); }
export function inRange(d, s, e) { return d >= new Date(s) && d <= new Date(e); }
