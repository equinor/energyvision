/**
 * Adds the query string of a request to the URL it is redirected to.
 * Parameters the destination already has are kept as they are.
 *
 * @param search The query string including the leading `?`, or an empty string
 */
export const addSearchToUrl = (destination: string, search: string) => {
  const url = new URL(destination);

  if (!url.search) {
    // Assigned as a string so the parameters keep the encoding they arrived with
    url.search = search;
    return url;
  }

  const destinationKeys = new Set(url.searchParams.keys());
  for (const [key, value] of new URLSearchParams(search)) {
    if (!destinationKeys.has(key)) {
      url.searchParams.append(key, value);
    }
  }
  return url;
};
