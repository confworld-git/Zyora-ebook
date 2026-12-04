export const slugify = (str = "") =>
  str
    .toLowerCase()
    .replace(/>/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");