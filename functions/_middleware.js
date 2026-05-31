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

  // 1. 定义未登录也可以访问的【白名单】
  const publicPages = new Set([
    "/",               // 根路径，通常对应 index.html
    "/index.html",
    "/login",
    "/login.html",
    "/ai",
    "/ai.html",
    "/aiti",
    "/aiti.html",
    "/terms",
    "/terms.html"
  ]);

  // 检查是否属于白名单页面、登录 API 或者是静态资源资源
  if (
    publicPages.has(pathname) || 
    pathname === "/api/login" || 
    pathname === "/api/signup" ||
    pathname.startsWith("/assets/")
  ) {
    return next(); // 直接放行
  }

  // 2. 解析 Cookie 里的 Token
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(/sb-access-token=([^;]+)/);
  const token = match ? match[1] : null;

  // 3. 如果没有 Token，直接重定向到登录页
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ error: "Access Denied" }), { status: 401 });
    }
    return Response.redirect(`${url.origin}/login`, 302);
  }

  // 4. 拿着 Token 去 Supabase 验证用户身份是否合法
  try {
    const supabaseUrl = env.SUPABASE_URL;
    const supabaseAnonKey = env.SUPABASE_ANON_KEY;

    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        "apikey": supabaseAnonKey,
        "Authorization": `Bearer ${token}`
      }
    });

    // 如果 Supabase 认为 Token 伪造或过期
    if (!userRes.ok) {
      if (pathname.startsWith("/api/")) {
        return new Response(JSON.stringify({ error: "Access Denied" }), { status: 401 });
      }
      return Response.redirect(`${url.origin}/login`, 302);
    }

    // 将用户信息挂载到 context，后续的 API 可以直接用
    const userData = await userRes.json();
    context.data.user = userData;

    return next();
  } catch (err) {
    return Response.redirect(`${url.origin}/login`, 302);
  }
}
