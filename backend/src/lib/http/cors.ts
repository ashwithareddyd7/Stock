const allowedOrigin = "http://localhost:3001";

export function corsHeaders(origin?: string | null) {
  const headers = new Headers();

  if (origin === allowedOrigin) {
    headers.set("Access-Control-Allow-Origin", allowedOrigin);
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
