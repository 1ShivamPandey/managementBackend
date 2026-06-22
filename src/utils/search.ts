export const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const textRegex = (value = "") => new RegExp(escapeRegex(value), "i");
