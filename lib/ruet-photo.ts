/**
 * Where pictures from RUET are. `next.config.ts` allows the same places. The
 * server asks this as well, so it can't live beside the browser code of
 * `RuetPhoto`.
 */
export const isRuetPhoto = (src: string) =>
  /^https:\/\/www\.(mte\.)?ruet\.ac\.bd\/public\/storage\/profile\//.test(src);
