/*export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;
  const publicPages = new Set([
    "/",
    "/index",
    "/index.html",
    "/Mainpage.css",
    "/login",
    "/login.html",
    "/bio",
    "/bio.html",
    "/ai",
    "/ai.html",
    "/aiti",
    "/aiti.html",
    "/terms",
    "/terms.html",
    "/Cloudflare.png",
    "/robots.txt"
  ]);
  
  if (
  publicPages.has(pathname) || 
  pathname === "/api/login" || 
  pathname === "/api/signup" ||  
  pathname.startsWith("/assets/")
) {
  return next(); 
}

  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/sb-access-token=([^;]+)/);
  const token = match ? match[1] : null;

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Access Denied" }), { status: 401 });
    }
    return Response.redirect(`${url.origin}/login`, 302);
  }

  try {
    const SUPABASE_URL = env.SUPABASE_URL;
    const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      if (pathname.startsWith("/api/")) {
        return new Response(JSON.stringify({ error: "Access Denied" }), { status: 500 });
      }
      return Response.redirect(`${url.origin}/login`, 302);
    }

    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: "GET",
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${token}`
      }
    });

    if (!userRes.ok) {
      if (pathname.startsWith("/api/")) {
        return new Response(JSON.stringify({ error: "Access Denied" }), { status: 401 });
      }
      return Response.redirect(`${url.origin}/login`, 302);
    }

    const userData = await userRes.json();
    context.data.user = userData;

    return next();
  } catch (err) {
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Access Denied" }), { status: 500 });
    }
    return Response.redirect(`${url.origin}/login`, 302);
  }
}*/
