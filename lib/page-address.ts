/**
 * The address that visitor counting may see. Anything that could point to one
 * person, note or question stays here: the query, the hash and every id.
 */
export function pageAddress(address: string) {
  const url = new URL(address);
  const path = url.pathname
    .split("/")
    .map((part) => (/\d/.test(part) || part.length > 40 ? "[id]" : part))
    .join("/");
  return url.origin + path;
}
