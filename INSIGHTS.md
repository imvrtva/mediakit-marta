# Attivare gli insight automatici

Il workflow aggiorna i dati il giorno 3 del mese alle 06:17 UTC e può essere avviato anche a mano. Instagram pubblica follower, copertura, visualizzazioni e interazioni nei 30 giorni che precedono l'inizio del mese corrente, con la quota di donne tra i follower se Meta la restituisce. Il totale dei follower si riferisce alla data di rilevazione. TikTok pubblica i follower e i conteggi cumulativi dei 20 video pubblici più recenti, o di tutti quelli disponibili se sono meno di 20.

## GitHub

1. Pubblica i file del media kit sulla branch predefinita di `imvrtva/mediakit-marta` e imposta **Settings → Pages → Build and deployment → Source → GitHub Actions**. Il workflow pubblica il sito da quella branch e salva le rilevazioni in `data/insights.json`. Le credenziali servono al processo di sincronizzazione. Pages riceve solo i file pubblici.
2. Crea un [fine-grained token GitHub](https://github.com/settings/personal-access-tokens/new), limitato al solo repository `mediakit-marta`, con **Repository permissions → Secrets → Read and write**. Serve a salvare i token rinnovati dalle piattaforme. Mettilo in [Settings → Secrets and variables → Actions](https://github.com/imvrtva/mediakit-marta/settings/secrets/actions) come `INSIGHTS_SECRETS_TOKEN`. Annota la scadenza per sostituirlo in tempo.
3. Il token automatico di GitHub Actions deve poter scrivere `data/insights.json` sulla branch predefinita. Se una regola della branch impedisce il push, il workflow lo segnala e la rilevazione live precedente resta disponibile.

## Instagram

1. Usa il profilo professionale **@mvrtva**. In [Meta for Developers](https://developers.facebook.com/apps/) crea o apri un'app e aggiungi **Instagram API with Instagram Login**.
2. Collega l'account e autorizza `instagram_business_basic` e `instagram_business_manage_insights` in [Instagram Login](https://developers.facebook.com/docs/instagram-platform/insights/). Se l'app è in test, aggiungi il profilo ai ruoli di test e accetta l'invito su Instagram. Per profili privi di ruolo nell'app, Meta può richiedere Advanced Access.
3. Genera un token Instagram **a lunga durata** dal flusso di Instagram Login. Se hai un token breve, esegui lo [scambio ufficiale di Meta](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login). Salva il token a lunga durata in GitHub Actions come `INSTAGRAM_ACCESS_TOKEN`.
4. Se lanci il primo aggiornamento entro 24 ore da quando l'hai creato, in **Run workflow** seleziona **Token Instagram creato da meno di 24 ore**. Le esecuzioni mensili lo rinnovano normalmente. All'occorrenza puoi impostare la variabile Actions `INSTAGRAM_API_VERSION`, che ha come valore predefinito `v27.0`.

## TikTok

1. In [TikTok for Developers](https://developers.tiktok.com/apps/) crea o apri un'app. Configura **Login Kit per Desktop** e **Display API**. In modalità Sandbox aggiungi **@cazzinmarta** come *target user*, oppure usa un'app approvata con gli stessi permessi. Verifica che il portale renda disponibili `user.info.basic`, `user.info.profile`, `user.info.stats` e `video.list`.
2. Registra esattamente il redirect `http://127.0.0.1:3455/callback/` secondo la [guida Login Kit Desktop](https://developers.tiktok.com/docs/en/login-kit-desktop).
3. Sul Mac serve Node 20 o superiore e la [GitHub CLI](https://cli.github.com/). Dal Terminale, apri la cartella del repository. Se usi Homebrew, puoi installare la CLI con `brew install gh`. Poi esegui `gh auth login` con l'account GitHub proprietario del repository.
4. Esegui questi comandi in Terminale con zsh. Le credenziali del portale TikTok vanno digitate quando richiesto. Il Client Secret resta nascosto.

   ```zsh
   read 'TIKTOK_CLIENT_KEY?TikTok Client Key: '
   read -s 'TIKTOK_CLIENT_SECRET?TikTok Client Secret: '
   printf '\n'
   export TIKTOK_CLIENT_KEY TIKTOK_CLIENT_SECRET
   node scripts/authorize-tiktok.mjs
   unset TIKTOK_CLIENT_KEY TIKTOK_CLIENT_SECRET
   ```

5. Apri il link mostrato dal Terminale e autorizza **@cazzinmarta**. Lo script salva `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` e `TIKTOK_REFRESH_TOKEN` nei secret di GitHub Actions. Il refresh token ruota dopo ogni rinnovo e il workflow lo sostituisce automaticamente.

## Prima verifica

Lancia **Actions → Media kit · Insights e pubblicazione → Run workflow** sulla branch predefinita. Le due piattaforme possono essere collegate in momenti diversi. Controlla la data dell'ultima rilevazione e i valori sulle pagine Instagram e TikTok. Nella home vedrai una data accanto ai follower aggiornati. I numeri storici restano nelle sezioni dedicate come riferimento. Se una connessione scade o viene revocata, ripeti l'autorizzazione di quella piattaforma e avvia il workflow.

I token vanno inseriti solo nei secret di GitHub o nel Terminale durante la procedura di autorizzazione. I dati aggregati del file JSON saranno visibili ai visitatori del sito.
