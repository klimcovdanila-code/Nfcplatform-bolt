import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const ACCOUNT_DOMAIN = "accounts.nfc-platform.invalid";
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : authHeader.trim();
    if (!token) return json({ error: "Требуется авторизация." }, 401);
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) return json({ error: "На сервере не настроены ключи Supabase." }, 500);
    const authClient = createClient(url, anonKey, { global: { headers: { Authorization: "Bearer " + token } } });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) return json({ error: "Сессия недействительна." }, 401);
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: marker, error: markerError } = await admin.from("platform_admins").select("user_id").eq("user_id", userData.user.id).maybeSingle();
    if (markerError || !marker) return json({ error: "Только главный администратор может создавать аккаунты." }, 403);
    const body = await req.json();
    const login = String(body.login ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const fullName = String(body.fullName ?? "").trim();
    const role = body.role === "partner" ? "partner" : body.role === "owner" ? "owner" : "";
    if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(login)) return json({ error: "Логин: 3–24 символа, только латинские буквы, цифры, точка, дефис и подчёркивание." }, 400);
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return json({ error: "Пароль должен содержать минимум 8 символов, включая хотя бы одну латинскую букву и одну цифру. Например: Coffee2026." }, 400);
    if (!role) return json({ error: "Выберите роль пользователя." }, 400);
    const internalEmail = login + "@" + ACCOUNT_DOMAIN;
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: internalEmail, password, email_confirm: true,
      user_metadata: { full_name: fullName, login, invited_role: role },
      app_metadata: { platform_role: role }
    });
    if (createError || !created.user) {
      const message = createError?.message ?? "Не удалось создать аккаунт.";
      if (/already|registered|duplicate/i.test(message)) return json({ error: "Этот логин уже занят. Выбери другой." }, 409);
      return json({ error: message }, 400);
    }
    if (role === "partner") {
      const { error: partnerError } = await admin.from("partners").insert({
        user_id: created.user.id, display_name: fullName || login, created_by: userData.user.id, status: "active"
      });
      if (partnerError) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: partnerError.message }, 400);
      }
    }
    return json({ success: true, login, role, message: "Аккаунт создан. Передай пользователю логин и пароль лично." });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Внутренняя ошибка сервера." }, 500);
  }
});