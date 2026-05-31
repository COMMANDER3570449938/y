/* export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  
  
  const clientIP = request.headers.get("cf-connecting-ip") || "未知 IP";

  
  const decodedSearchParams = decodeURIComponent(url.search);
  const decodedPathname = decodeURIComponent(url.pathname);

  
  const sqlInjectionPattern = /union\s+select|select\s+.*\s+from|insert\s+into|delete\s+from|update\s+.*set|--|\/\*|\*\/|'|"/i;

  
  if (sqlInjectionPattern.test(decodedSearchParams) || sqlInjectionPattern.test(decodedPathname)) {
    
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title>403 Forbidden</title>
    <link rel="stylesheet" href="/Mainpage.css">
</head>
<body>
<div id="MainContent" class="ShowContent">
    <div class="HomeWrapper">
        <h1 class="Title">你死定了</h1>
        <p class="Subtitle">您的操作对网站安全造成威胁</p>
        <p style="color:rgba(255,255,255,0.5);">Your IP:${clientIP}</p>
    </div>
</div>
</body>
</html>
    `;

    return new Response(htmlContent, {
      status: 403,
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        "X-Frame-Options": "DENY"
      }
    });
  }

  return context.next();
} */

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;
  const publicPages = new Set([
    "/",               
    "/index.html",
    "/login",
    "/login.html",
    "/Mainpage.css",
    "/ai",
    "/ai.html",
    "/aiti",
    "/aiti.html",
    "/terms",
    "/terms.html"
  ]);
  
  if (
    publicPages.has(pathname) || 
    pathname === "/api/login" || 
    pathname === "/api/signup" ||  
    pathname.startsWith("/assets/")
  ) {
    return next(); 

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
}
