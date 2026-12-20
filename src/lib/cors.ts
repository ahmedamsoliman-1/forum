/**
 * CORS policy shared by the middleware and every API route. Dependency-free
 * so it is safe to import from edge middleware. The iOS/Android companions
 * and API explorers preflight these routes; native apps ignore CORS.
 */
export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};
