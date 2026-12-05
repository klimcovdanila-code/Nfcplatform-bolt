import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ACCOUNT_DOMAIN = "accounts.nfc-platform.invalid";
const DEFAULT_ALLOWED_ORIGINS = [
  "https://nfc-platform-ruddy.vercel.app",
  "https://nfc-platform-klimcovdanila-8224.vercel.app",
  "https://nfc-platform-git-main-klimcovdanila-8224.vercel.app",
  "http://localhost:5173",
  "http://localhost:4173",
];

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const configuredOrigins = (Deno.env.get("APP_ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const allowedOrigins = new Set([...DEFAULT_ALLOWED_ORIGINS, ...configuredOrigins]);
  const originAllowed = !origin || allowedOrigins.has(origin);

  const corsHeaders: Record<string, string> = origin && originAllowed ? {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  } : {};

  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

  if (origin && !originAllowed) return json({ error: "Origin is not allowed." }, 403);
  if (req.method === "OPTIONS") {
    if (!origin) return new Response("Forbidden", { status: 403 });
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const contentLength = Number(req.headers.get("Content-Length") ?? "0");
    if (contentLength > 8192) return json({ error: "Request is too large." }, 413);
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();
    if (!token) return json({ error: "Требуется авторизация." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) return json({ error: "На сервере не настроены ключи Supabase." }, 500);

    const authClient = createClient(url, anonKey, {
      global: { headers: { Authorization: "Bearer " + token } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) return json({ error: "Сессия недействительна." }, 401);

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: marker, error: markerError } = await admin
      .from("platform_admins")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (markerError || !marker) return json({ error: "Только главный администратор может создавать аккаунты." }, 403);

    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "Некорректное тело запроса." }, 400);
    }
    const input = body as Record<string, unknown>;
    const login = typeof input.login === "string" ? input.login.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";
    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
    const role = input.role === "partner" ? "partner" : input.role === "owner" ? "owner" : "";

    if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(login)) {
      return json({ error: "Логин: 3–24 символа, только латинские буквы, цифры, точка, дефис и подчёркивание." }, 400);
    }
    if (
      password.length < 12 ||
      password.length > 128 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      return json({ error: "Пароль должен содержать 12–128 символов: строчные и заглавные латинские буквы, цифры и спецсимвол." }, 400);
    }
    if (fullName.length > 100) return json({ error: "Имя не должно превышать 100 символов." }, 400);
    if (!role) return json({ error: "Выберите роль пользователя." }, 400);

    const internalEmail = login + "@" + ACCOUNT_DOMAIN;
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: internalEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, login, invited_role: role },
      app_metadata: { platform_role: role },
    });
    if (createError || !created.user) {
      const message = createError?.message ?? "";
      if (/already|registered|duplicate/i.test(message)) {
        return json({ error: "Этот логин уже занят. Выбери другой." }, 409);
      }
      return json({ error: "Не удалось создать аккаунт. Проверьте данные и повторите попытку." }, 400);
    }

    if (role === "partner") {
      const { error: partnerError } = await admin.from("partners").insert({
        user_id: created.user.id,
        display_name: fullName || login,
        created_by: userData.user.id,
        status: "active",
      });
      if (partnerError) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: "Не удалось создать профиль партнёра. Аккаунт отменён." }, 400);
      }
    }

    return json({
      success: true,
      login,
      role,
      message: "Аккаунт создан. Передай пользователю логин и пароль лично.",
    });
  } catch {
    return json({ error: "Внутренняя ошибка сервера." }, 500);
  }
});
