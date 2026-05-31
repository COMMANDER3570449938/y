export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const { email, password } = await request.json();

    // 从 Cloudflare 环境变量中获取 Supabase 配置
    const supabaseUrl = env.SUPABASE_URL;
    const supabaseAnonKey = env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(JSON.stringify({ error: "Access Denied" }), { status: 500 });
    }

    // 调用 Supabase 原生密码登录接口
    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        "apikey": supabaseAnonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      return new Response(JSON.stringify({ error: data.error_description || data.error || "Access Denied" }), { status: 401 });
    }

    // 获取 Supabase 返回的 JWT Token
    const accessToken = data.access_token;
    const expiresIn = data.expires_in; // 秒

    // 将 Token 存入只读 Cookie (HttpOnly 在 Pages Function 中建议开启，这里为了前端方便演示退存为标准安全Cookie)
    // 生产环境建议加上 Secure; SameSite=Strict
    const cookieHeader = `sb-access-token=${accessToken}; Path=/; Max-Age=${expiresIn}; HttpOnly; Secure; SameSite=Strict`;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": cookieHeader
      }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
