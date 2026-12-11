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
  const set = (id, value) => {
    const element = document.getElementById(id);
    element.textContent = value;
    element.hidden = false;
  };
  const updated = date.format(new Date(data.updatedAt));

  if (platform === "instagram") {
    set("followers", number.format(data.followers));
    set("followerGrowth", `Updated ${updated}`);
    const start = Date.parse(data.periodStart);
    const end = Date.parse(data.periodEnd);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return;
    const period = `${date.format(new Date(start))} – ${date.format(new Date(end - 86400000))}`;
    if (valid(data.views)) {
      set("totalViews", number.format(data.views));
      set("igViewsPeriod", period);
      document.getElementById("accountsReached").parentElement.hidden = !valid(data.reach);
      if (valid(data.reach)) set("accountsReached", number.format(data.reach));
    }
    if (valid(data.interactions)) {
      set("totalInteractions", number.format(data.interactions));
      set("igInteractionsPeriod", period);
    }
    return;
  }

  set("ttFollowers", number.format(data.followers));
  set("ttFollowersNote", `Updated ${updated}`);
  const metrics = [
    ["videoLikes", "Likes"],
    ["videoComments", "Comments"],
    ["videoShares", "Shares"],
  ];
  if (!valid(data.videos) || !valid(data.videoViews) || !metrics.every(([key]) => valid(data[key]))) return;

  const videos = `${data.videos} most recent public videos · ${updated}`;
  set("ttViews", number.format(data.videoViews));
  set("ttViewsChange", `Lifetime views · ${videos}`);
  set("ttEngagementNote", `Lifetime counts · ${videos}`);
  const grid = document.getElementById("ttEngagementMetrics");
  grid.replaceChildren();
  for (const [key, label] of metrics) {
    const card = document.createElement("div");
    const title = document.createElement("span");
    const value = document.createElement("strong");
    title.textContent = label;
    value.textContent = number.format(data[key]);
    card.append(title, value);
    grid.append(card);
  }
})();
