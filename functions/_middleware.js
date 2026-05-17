export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  
  const clientIP = request.headers.get("cf-connecting-ip") || "未知 IP";

  const decodedSearchParams = decodeURIComponent(url.search);
  const decodedPathname = decodeURIComponent(url.pathname);

  const sqlInjectionPattern = /(union\s+.*select|select\s+.*\s+from|insert\s+into|delete\s+from|update\s+.*set|(--|\/\*|\*\/)|'|"\s+or\s+|"\s+and\s+|'\s+or\s+|'\s+and\s+|exec\s+\(|concat\s*\()/i;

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
        <p>Your IP:${clientIP}</p>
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
}
