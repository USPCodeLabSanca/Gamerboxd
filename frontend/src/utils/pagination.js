// Keep API requests on the configured Axios base URL. The reverse proxy may
// strip the deployment prefix before FastAPI generates its cursor URLs.
export function getPaginationPath(path, nextUrl) {
  if (!nextUrl) return path;
  const url = new URL(nextUrl, "http://pagination.invalid");
  return path + url.search;
}
