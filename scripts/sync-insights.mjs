import { readFile, writeFile, rename } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const target = new URL("../data/insights.json", import.meta.url);
const env = process.env;
const now = new Date();
const isoDay = date => date.toISOString().slice(0, 10);
const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
const start = new Date(end.getTime() - 30 * 86400000);
const numeric = value => Number.isSafeInteger(value) && value >= 0;
const oauth = "https://open.tiktokapis.com/v2/oauth/token/";

function url(base, params) {
  const result = new URL(base);
  result.search = new URLSearchParams(params);
  return result;
}

async function request(endpoint, operation, options) {
  try {
    const response = await fetch(endpoint, { ...options, signal: AbortSignal.timeout(20000), redirect: "error" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (body.error && body.error.code !== "ok") throw new Error("risposta API con errore");
    return body;
  } catch (error) {
    // Never log a request URL, response body or exception cause.
    const status = /^HTTP \d{3}$/.test(error.message) ? ` (${error.message})` : "";
    throw new Error(`${operation}${status}`);
  }
}

function secret(name, value) {
  const result = spawnSync("gh", ["secret", "set", name, "--repo", env.GITHUB_REPOSITORY], {
    input: value,
    stdio: ["pipe", "ignore", "ignore"],
    timeout: 20000,
  });
  return result.status === 0;
}

async function rotate(name, value) {
  if (typeof value !== "string" || !value) throw new Error("token rinnovato assente");
  for (let attempt = 0; attempt < 3; attempt++) {
    if (secret(name, value)) return;
    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }
  throw new Error(`impossibile salvare ${name}. Verificare il token GitHub e, se necessario, ricollegare l’account`);
}

async function instagram() {
  const version = env.INSTAGRAM_API_VERSION || "v27.0";
  if (!/^v\d+\.\d+$/.test(version)) throw new Error("versione API Instagram non valida");
  let token = env.INSTAGRAM_ACCESS_TOKEN;
  if (env.INSTAGRAM_SKIP_REFRESH !== "true") {
    const refreshed = await request(url("https://graph.instagram.com/refresh_access_token", {
      grant_type: "ig_refresh_token",
      access_token: token,
    }), "rinnovo Instagram fallito");
    if (refreshed.access_token !== token) await rotate("INSTAGRAM_ACCESS_TOKEN", refreshed.access_token);
    token = refreshed.access_token;
  }
  const headers = { Authorization: `Bearer ${token}` };
  const graph = `https://graph.instagram.com/${version}`;
  const account = await request(url(`${graph}/me`, {
    fields: "user_id,username,followers_count",
  }), "profilo Instagram non disponibile", { headers });
  if (account.username?.toLowerCase() !== "mvrtva" || !numeric(account.followers_count) || !/^\d+$/.test(account.user_id)) {
    throw new Error("profilo Instagram diverso da @mvrtva o dati profilo incompleti");
  }
  const metrics = ["reach", "views", "total_interactions"];
  const values = await Promise.all(metrics.map(async metric => {
    const payload = await request(url(`${graph}/${account.user_id}/insights`, {
      metric,
      period: "day",
      metric_type: "total_value",
      since: start.getTime() / 1000,
      until: end.getTime() / 1000,
    }), `metrica Instagram ${metric} non disponibile`, { headers });
    const value = payload.data?.find(entry => entry.name === metric)?.total_value?.value;
    return numeric(value) ? value : null;
  }));
  const gender = await request(url(`${graph}/${account.user_id}/insights`, {
    metric: "follower_demographics",
    period: "lifetime",
    metric_type: "total_value",
    timeframe: "this_month",
    breakdown: "gender",
  }), "dati di genere Instagram non disponibili", { headers }).catch(error => {
    console.warn(error.message);
    return null;
  });
  const genders = gender?.data?.[0]?.total_value?.breakdowns?.[0]?.results ?? [];
  const female = genders.find(entry => entry.dimension_values?.[0] === "F")?.value;
  const total = genders.reduce((sum, entry) => sum + (numeric(entry.value) ? entry.value : 0), 0);
  return {
    updatedAt: now.toISOString(),
    periodStart: isoDay(start),
    periodEnd: isoDay(end),
    followers: account.followers_count,
    reach: values[0],
    views: values[1],
    interactions: values[2],
    femaleFollowersPercent: numeric(female) && total > 0 ? Math.round(female / total * 100) : null,
  };
}

async function tiktok() {
  const refreshed = await request(oauth, "rinnovo TikTok fallito", {
    method: "POST",
    body: new URLSearchParams({
      client_key: env.TIKTOK_CLIENT_KEY,
      client_secret: env.TIKTOK_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: env.TIKTOK_REFRESH_TOKEN,
    }),
  });
  await rotate("TIKTOK_REFRESH_TOKEN", refreshed.refresh_token);
  if (!refreshed.access_token) throw new Error("access token TikTok assente");
  const headers = { Authorization: `Bearer ${refreshed.access_token}` };
  const [profile, videos] = await Promise.all([
    request(url("https://open.tiktokapis.com/v2/user/info/", {
      fields: "username,follower_count",
    }), "profilo TikTok non disponibile", { headers }),
    request(url("https://open.tiktokapis.com/v2/video/list/", {
      fields: "id,view_count,like_count,comment_count,share_count",
    }), "video TikTok non disponibili", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ max_count: 20 }),
    }),
  ]);
  if (profile.data?.user?.username?.toLowerCase() !== "cazzinmarta" || !numeric(profile.data.user.follower_count)) {
    throw new Error("profilo TikTok diverso da @cazzinmarta o dati profilo incompleti");
  }
  const list = videos.data?.videos;
  const fields = ["view_count", "like_count", "comment_count", "share_count"];
  if (!Array.isArray(list) || !list.every(video => fields.every(key => numeric(video[key])))) {
    throw new Error("conteggi video TikTok incompleti");
  }
  const totals = fields.map(key => list.reduce((sum, video) => sum + video[key], 0));
  return {
    updatedAt: now.toISOString(),
    followers: profile.data.user.follower_count,
    videos: list.length,
    videoViews: totals[0],
    videoLikes: totals[1],
    videoComments: totals[2],
    videoShares: totals[3],
  };
}

const platforms = [
  ["instagram", instagram, ["INSTAGRAM_ACCESS_TOKEN"]],
  ["tiktok", tiktok, ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET", "TIKTOK_REFRESH_TOKEN"]],
];
const snapshot = JSON.parse(await readFile(target, "utf8"));
let changed = false;
let failed = false;

for (const [platform, sync, keys] of platforms) {
  if (!keys.some(key => env[key])) continue;
  try {
    if (!keys.every(key => env[key]) || !env.GH_TOKEN || !env.GITHUB_REPOSITORY) {
      throw new Error("configurazione incompleta");
    }
    // Verify secret storage before calling an API that can invalidate its old token.
    const tokenKey = platform === "tiktok" ? "TIKTOK_REFRESH_TOKEN" : "INSTAGRAM_ACCESS_TOKEN";
    await rotate(tokenKey, env[tokenKey]);
    snapshot[platform] = await sync();
    changed = true;
    console.log(`${platform}: rilevazione aggiornata.`);
  } catch (error) {
    console.error(`${platform}: ${error.message}. Resta disponibile l'ultima rilevazione.`);
    failed = true;
  }
}

if (changed) {
  const temporary = new URL("../data/insights.json.tmp", import.meta.url);
  await writeFile(temporary, JSON.stringify(snapshot, null, 2) + "\n");
  await rename(temporary, target);
}
if (failed) process.exitCode = 1;
