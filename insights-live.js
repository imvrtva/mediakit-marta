(async () => {
  let snapshot;
  try {
    const response = await fetch("data/insights.json", { cache: "no-cache" });
    if (!response.ok) return;
    snapshot = await response.json();
  } catch {
    return;
  }

  const platform = document.body.dataset.insightsPlatform;
  const italian = document.documentElement.lang === "it";
  const number = new Intl.NumberFormat(italian ? "it-IT" : "en", { maximumFractionDigits: 1 });
  const date = new Intl.DateTimeFormat(platform ? "en" : italian ? "it-IT" : "en", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const valid = value => Number.isFinite(value) && value >= 0;
  const usable = data => data && valid(data.followers) && Number.isFinite(Date.parse(data.updatedAt));

  if (!platform) {
    for (const [key, data] of Object.entries(snapshot)) {
      const current = document.querySelector(`[data-current="${key === "instagram" ? "instagram" : "tiktok"}"]`);
      if (current && (key === "instagram" || key === "tiktok") && usable(data)) {
        current.querySelector("h3").textContent = number.format(data.followers);
        current.querySelector("time").dateTime = data.updatedAt;
        current.querySelector("time").textContent = date.format(new Date(data.updatedAt));
        current.querySelector("time").hidden = false;
        if (key === "tiktok") current.querySelector("[data-i18n]").dataset.i18n = "performance.tiktokLive";
      }
    }
    const label = document.querySelector("[data-insights-summary]");
    if (label && (usable(snapshot.instagram) || usable(snapshot.tiktok))) {
      label.dataset.i18n = "performance.mixed";
      // Apply the chosen language even if it changed while the fetch was pending.
      setLanguage(document.documentElement.lang);
    }
    return;
  }

  const data = snapshot[platform];
  if (!usable(data)) return;
  const panel = document.querySelector("[data-live-insights]");
  const labels = platform === "instagram"
    ? [
        ["followers", "Followers"],
        ["reach", "Accounts reached"],
        ["views", "Views"],
        ["interactions", "Content interactions"],
        ["femaleFollowersPercent", "Women among followers", "%"],
      ]
    : [
        ["followers", "Followers"],
        ["videoViews", "Video views"],
        ["videoLikes", "Video likes"],
        ["videoComments", "Video comments"],
        ["videoShares", "Video shares"],
      ];
  panel.querySelector("time").dateTime = data.updatedAt;
  panel.querySelector("time").textContent = date.format(new Date(data.updatedAt));

  const note = panel.querySelector("[data-live-period]");
  if (platform === "instagram" && Number.isFinite(Date.parse(data.periodStart)) && Number.isFinite(Date.parse(data.periodEnd))) {
    const lastDay = new Date(Date.parse(data.periodEnd) - 86400000);
    note.textContent = `${date.format(new Date(data.periodStart))} – ${date.format(lastDay)} for reach, views and interactions. Followers are measured on the update date.`;
  }
  if (platform === "tiktok" && valid(data.videos)) {
    note.textContent = `Lifetime totals for the ${data.videos} most recent public videos as of this update.`;
  }
  const metrics = panel.querySelector("dl");
  for (const [key, label, unit = ""] of labels) {
    if (!valid(data[key])) continue;
    const card = document.createElement("div");
    const title = document.createElement("dt");
    const value = document.createElement("dd");
    title.textContent = label;
    value.textContent = number.format(data[key]) + unit;
    card.append(title, value);
    metrics.append(card);
  }
  panel.hidden = false;
})();
