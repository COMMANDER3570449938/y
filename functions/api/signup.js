export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const { email, password } = await request.json();
    const SUPABASE_URL = env.SUPABASE_URL;
    const SUPABASE_ANON_KEY = env.SUPABASE_ANON_KEY;

    // 严密校验环境变量是否成功注入
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return new Response(JSON.stringify({ error: "Access Denied" }), { status: 500 });
    }

    // 1. 请求 Supabase 注册接口
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      // 精准抓取 Supabase 返回的各种策略错误
      const friendlyError = data.error_description || data.msg || data.message || "Access Denied";
      return new Response(JSON.stringify({ error: friendlyError }), { status: 400 });
    }

    // 2. 自动分发标准安全 HttpOnly Cookie
    if (data.access_token) {
      const accessToken = data.access_token;
      const expiresIn = data.expires_in;

      const cookieHeader = `sb-access-token=${accessToken}; Path=/; Max-Age=${expiresIn}; HttpOnly; Secure; SameSite=Strict`;

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": cookieHeader
        }
      });
    }

    return new Response(JSON.stringify({ success: true }), { status: 200 });

  } catch (err) {
    return new Response(JSON.stringify({ error: "Access Denied" }), { status: 500 });
  }
}
