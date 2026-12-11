const tiktokData = {
  period: "10 Nov – 7 Dec 2026 · 28 days",
  views: "≈1.1M",
  viewsChange: "+53.8%",
  viewers: "≈232.5K",
  newViewers: "≈151.2K",
  newViewerShare: 151.2 / 232.5 * 100,
  engagement: { "Profile views": "≈15.5K", Likes: "≈97.9K", Comments: "≈1.4K", Shares: "≈4.3K" },
  viewerGender: { Women: 81, Men: 17, Other: 2 },
};

function setTikTokValue(id, value) {
  document.getElementById(id).textContent = value;
}

function renderTikTokBars(id, data) {
  const container = document.getElementById(id);
  for (const [label, percentage] of Object.entries(data)) {
    const item = document.createElement("div");
    item.innerHTML = `
      <p><span>${label}</span><strong>${percentage}%</strong></p>
      <div class="tt-track" aria-hidden="true"><i style="width:${percentage}%"></i></div>
    `;
    container.appendChild(item);
  }
}

setTikTokValue("ttPeriod", tiktokData.period);
setTikTokValue("ttViews", tiktokData.views);
setTikTokValue("ttViewsChange", `${tiktokData.viewsChange} over the previous period`);
setTikTokValue("ttViewers", tiktokData.viewers);
setTikTokValue("ttNewViewersSummary", `${tiktokData.newViewers} new viewers`);
setTikTokValue("ttViewersHighlight", tiktokData.viewers);
setTikTokValue("ttNewViewersHighlight", tiktokData.newViewers);
setTikTokValue("ttNewViewerShare", `≈${tiktokData.newViewerShare.toFixed(1)}%`);
setTikTokValue("ttFemaleViewers", `${tiktokData.viewerGender.Women}%`);
renderTikTokBars("ttViewerGender", tiktokData.viewerGender);

for (const [label, value] of Object.entries(tiktokData.engagement)) {
  const card = document.createElement("div");
  card.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
  document.getElementById("ttEngagementMetrics").appendChild(card);
}
