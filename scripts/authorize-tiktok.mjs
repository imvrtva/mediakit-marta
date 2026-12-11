import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import { spawnSync } from "node:child_process";

const repo = "imvrtva/mediakit-marta";
const redirect = "http://127.0.0.1:3455/callback/";
const scopes = ["user.info.basic", "user.info.profile", "user.info.stats", "video.list"];
const clientKey = process.env.TIKTOK_CLIENT_KEY;
const clientSecret = process.env.TIKTOK_CLIENT_SECRET;

function save(name, value) {
  const result = spawnSync("gh", ["secret", "set", name, "--repo", repo], {
    input: value,
    stdio: ["pipe", "ignore", "ignore"],
    timeout: 20000,
  });
  if (result.status !== 0) throw new Error(`Impossibile salvare ${name} in GitHub Actions.`);
}

async function authorize() {
  if (!clientKey || !clientSecret) throw new Error("Imposta TIKTOK_CLIENT_KEY e TIKTOK_CLIENT_SECRET.");
  if (!process.stdin.isTTY) throw new Error("Esegui lo script nel tuo Terminale.");
  const access = spawnSync("gh", ["secret", "list", "--repo", repo], { stdio: "ignore" });
  if (access.status !== 0) throw new Error("Esegui gh auth login con l’account proprietario del repository.");

  const state = randomBytes(32).toString("hex");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("hex");
  const login = new URL("https://www.tiktok.com/v2/auth/authorize/");
  login.search = new URLSearchParams({
    client_key: clientKey,
    response_type: "code",
    scope: scopes.join(","),
    redirect_uri: redirect,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });

  const server = createServer();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
  try {
    server.listen(3455, "127.0.0.1");
    await once(server, "listening");
    const code = new Promise((resolve, reject) => {
      controller.signal.addEventListener("abort", () => reject(new Error("Tempo per autorizzare scaduto.")), { once: true });
      server.on("request", (req, res) => {
        const callback = new URL(req.url, redirect);
        if (req.method !== "GET" || callback.pathname !== "/callback/" || callback.searchParams.get("state") !== state) {
          res.writeHead(400).end("Richiesta non valida.");
          return;
        }
        res.writeHead(200, {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
        }).end("Torna al Terminale per l'esito della connessione.");
        const value = callback.searchParams.get("code");
        if (value) resolve(value);
        else reject(new Error("TikTok non ha concesso l’autorizzazione."));
      });
    });
    console.log(`Apri questo link e autorizza @cazzinmarta:\n${login}`);

    const tokenResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code: await code,
        redirect_uri: redirect,
        code_verifier: verifier,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.refresh_token || !tokens.access_token) {
      throw new Error("TikTok non ha emesso i token. Controlla app, redirect e permessi.");
    }
    const granted = new Set((tokens.scope || "").split(","));
    if (!scopes.every(scope => granted.has(scope))) throw new Error("Mancano alcuni permessi TikTok richiesti.");

    const profile = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=username", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    const payload = await profile.json();
    if (!profile.ok || payload.data?.user?.username?.toLowerCase() !== "cazzinmarta") {
      throw new Error("Accedi a TikTok con @cazzinmarta e riprova.");
    }
    save("TIKTOK_CLIENT_KEY", clientKey);
    save("TIKTOK_CLIENT_SECRET", clientSecret);
    save("TIKTOK_REFRESH_TOKEN", tokens.refresh_token);
    console.log("TikTok autorizzato. Credenziali salvate in GitHub Actions.");
  } finally {
    clearTimeout(timeout);
    server.close();
  }
}

try {
  await authorize();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
