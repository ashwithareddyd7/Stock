const allowedOrigins = new Set(
  [
    "http://localhost:3001",
    process.env.FRONTEND_URL?.replace(/\/$/, ""),
  ].filter((origin): origin is string => Boolean(origin))
);

export function corsHeaders(origin?: string | null) {
  const headers = new Headers();

  if (origin && allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
    headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    headers.set("Vary", "Origin");
  }

  return headers;
}

export function optionsResponse(origin?: string | null) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}
