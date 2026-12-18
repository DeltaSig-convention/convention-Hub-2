import { createClient } from "@supabase/supabase-js";

/* These come from Netlify environment variables (Site settings → Environment
   variables). The URL and anon key are PUBLIC by design — data is protected
   by Row Level Security + each person's sign-in, not by hiding the key. */
const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const SHARED_EMAIL = import.meta.env.VITE_SHARED_EMAIL;

export const supabase = createClient(url, anon, { auth: { persistSession: true, autoRefreshToken: true } });

/* ---------------- key/value storage backed by the `kv` table ----------------
   Every row carries a `version` number. Reads remember it; saves only go
   through if nobody else saved that key in the meantime (see ksave). */
export async function sget(key){
  const { data, error } = await supabase.from("kv").select("value").eq("key", key).maybeSingle();
  if(error || !data) return null;
  return data.value;
}
export async function sset(key, val){
  const { error } = await supabase.from("kv").upsert({ key, value: val, updated_at: new Date().toISOString() });
  return !error;
}
/* Read several keys at once → { key: {value, version, updated_by, updated_at} } */
export async function kload(keys){
  const { data, error } = await supabase.from("kv").select("key,value,version,updated_by,updated_at").in("key", keys);
  if(error) return { error };
  const out = {}; (data||[]).forEach(r=>{ out[r.key]=r; });
  return { rows: out };
}
/* Version-checked save. Returns {ok:true, version} or {conflict:true, row} or {error}. */
export async function ksave(key, value, version, editor){
  const now = new Date().toISOString();
  if(version === null || version === undefined){
    const { data, error } = await supabase.from("kv").insert({ key, value, version:1, updated_by:editor, updated_at:now }).select("version").maybeSingle();
    if(!error && data) return { ok:true, version:data.version };
    const latest = await krow(key);
    return latest ? { conflict:true, row:latest } : { error: error || new Error("Save failed") };
  }
  const { data, error } = await supabase.from("kv")
    .update({ value, version: version+1, updated_by: editor, updated_at: now })
    .eq("key", key).eq("version", version).select("version");
  if(error) return { error };
  if(data && data.length) return { ok:true, version:data[0].version };
  const latest = await krow(key);
  return { conflict:true, row:latest };
}
export async function krow(key){
  const { data } = await supabase.from("kv").select("key,value,version,updated_by,updated_at").eq("key", key).maybeSingle();
  return data || null;
}
/* Live updates: calls onRow(row) whenever any kv row this person can read changes. */
export function subscribeKV(onRow){
  const ch = supabase.channel("kv-live")
    .on("postgres_changes", { event:"*", schema:"public", table:"kv" }, (p)=>{ if(p.new && p.new.key) onRow(p.new); })
    .subscribe();
  return ()=>{ try{ supabase.removeChannel(ch); }catch(e){} };
}

/* ---------------- sign-in ----------------
   Staff sign in with their email: Supabase emails a 6-digit code (and a link).
   Only people on the Access list (hub_users table) can see anything. */
export async function getSession(){ const { data } = await supabase.auth.getSession(); return data.session; }
export async function sendCode(email){
  return supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options:{ shouldCreateUser:true, emailRedirectTo: window.location.origin } });
}
export async function verifyCode(email, token){
  return supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: token.trim(), type:"email" });
}
/* Fallback for the old shared admin login (hub@deltasig.org + password). */
export async function signInWithPassword(password, email){ return supabase.auth.signInWithPassword({ email: email || SHARED_EMAIL, password }); }
export async function signOut(){ clearOffline(); return supabase.auth.signOut(); }

/* ---------------- access list ---------------- */
export async function getMe(email){
  const { data, error } = await supabase.from("hub_users").select("email,name,role,active").eq("email", String(email||"").toLowerCase()).maybeSingle();
  if(error) return { error };
  return { me: data && data.active!==false ? data : null };
}
export async function listUsers(){
  const { data, error } = await supabase.from("hub_users").select("email,name,role,active,created_at").order("name");
  return { users: data||[], error };
}
export async function saveUser(u){
  const { error } = await supabase.from("hub_users").upsert({ email:u.email.trim().toLowerCase(), name:u.name||"", role:u.role||"staff", active:u.active!==false });
  return { error };
}
export async function deleteUser(email){
  const { error } = await supabase.from("hub_users").delete().eq("email", email);
  return { error };
}

/* ---- hotel map image upload, backed by Supabase Storage (bucket: "hub-media") ---- */
export async function uploadMapImage(file){
  try {
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const path = `hotel-map/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("hub-media").upload(path, file, { upsert: true });
    if (upErr) { console.error(upErr); return null; }
    const { data } = supabase.storage.from("hub-media").getPublicUrl(path);
    return data?.publicUrl || null;
  } catch (e) {
    console.error(e);
    return null;
  }
}

/* Security self-check: can someone WITHOUT a sign-in read this key? Uses a throwaway
   client with no session. Returns true if the data is exposed (row-level security not live). */
export async function anonCanRead(key){
  try {
    const anonClient = createClient(url, anon, { auth: { persistSession:false, autoRefreshToken:false, storageKey:"hub-anon-check" } });
    const { data, error } = await anonClient.from("kv").select("key").eq("key", key).limit(1);
    if(error) return false;
    return (data||[]).length > 0;
  } catch(e){ return false; }
}

/* ---------------- issue log (hub_issues table) ---------------- */
export async function listIssues(){
  const { data, error } = await supabase.from("hub_issues").select("*").order("created_at", { ascending:false }).limit(500);
  return { issues: data||[], error };
}
export async function addIssue(issue){
  const { data, error } = await supabase.from("hub_issues").insert(issue).select("*").maybeSingle();
  return { issue: data, error };
}
export async function updateIssue(id, fields){
  const { data, error } = await supabase.from("hub_issues").update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id).select("*").maybeSingle();
  return { issue: data, error };
}
export function subscribeIssues(onChange){
  const ch = supabase.channel("issues-live")
    .on("postgres_changes", { event:"*", schema:"public", table:"hub_issues" }, (p)=>onChange(p))
    .subscribe();
  return ()=>{ try{ supabase.removeChannel(ch); }catch(e){} };
}

/* ---------------- offline copy ----------------
   The last data this phone loaded is kept on the phone (never budget data), so the
   schedule, map, contacts, run of show etc. still open if the hotel wifi drops. */
const CACHE_KEY = "hub_offline_v1";
export function cacheSave(email, rows){
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ email, at: Date.now(), rows })); } catch(e) {}
}
export function cacheLoad(email){
  try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); return c && c.email === email ? c : null; } catch(e){ return null; }
}
export function meCacheSave(me){ try { localStorage.setItem("hub_me_v1", JSON.stringify(me)); } catch(e) {} }
export function meCacheLoad(email){ try { const m = JSON.parse(localStorage.getItem("hub_me_v1") || "null"); return m && m.email && m.email.toLowerCase() === String(email||"").toLowerCase() ? m : null; } catch(e){ return null; } }
export function clearOffline(){ try { localStorage.removeItem(CACHE_KEY); localStorage.removeItem("hub_me_v1"); } catch(e) {} }

/* ---- receipts, backed by a PRIVATE Supabase Storage bucket ("hub-receipts", admin only).
        Run supabase/04_finance_receipts.sql once. Files are opened with short-lived links. ---- */
export async function uploadReceipt(file){
  try {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
    const path = `${new Date().toISOString().slice(0,7)}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    const { error } = await supabase.storage.from("hub-receipts").upload(path, file, { upsert: false, contentType: file.type || undefined });
    if (error) { console.error(error); return { error: error.message || "Upload failed" }; }
    return { path };
  } catch (e) { console.error(e); return { error: String(e.message || e) }; }
}
export async function receiptLink(path){
  const { data, error } = await supabase.storage.from("hub-receipts").createSignedUrl(path, 60 * 10);
  if (error) { console.error(error); return null; }
  return data?.signedUrl || null;
}
