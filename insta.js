const instagramData = {
  period: "9 Nov – 8 Dec 2026 · 30 days",
  views: 956587,
  accountsReached: 252565,
  followers: 49197,
  followerGrowth: "+1.2%",
  netFollowers: "+555",
  grossFollows: "1,472",
  viewsByContent: { Reels: 621000, Stories: 272000, Posts: 63000 },
  interactionsByContent: { Reels: 44000, Stories: 5500, Posts: 2400 },
  profileActivity: { "Profile visits": "≈13K", "Bio link taps": "121" },
  countries: { Italy: 97.3, Switzerland: 0.7, Germany: 0.3, Spain: 0.2, France: 0.1 },
  gender: { Women: 73.4, Men: 26.6 },
  age: { "13–17": 11.3, "18–24": 38.4, "25–34": 31.2, "35–44": 8.2, "45–54": 6, "55–64": 2.7, "65+": 2.1 },
};

const igNumber = new Intl.NumberFormat("en-US");
const igCompact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const igTotal = breakdown => Object.values(breakdown).reduce((sum, value) => sum + value, 0);

function setInstagramValue(id, value) {
  document.getElementById(id).textContent = value;
}

function renderInstagramBars(id, data, total) {
  const container = document.getElementById(id);
  for (const [label, value] of Object.entries(data)) {
    const item = document.createElement("div");
    const width = total ? value / total * 100 : value;
    const caption = total ? `≈${igCompact.format(value)}` : `${value.toFixed(1)}%`;
    item.innerHTML = `
      <p><span>${label}</span><strong>${caption}</strong></p>
      <div class="ig-track-clean" aria-hidden="true"><i style="width:${width}%"></i></div>
    `;
    container.appendChild(item);
  }
}

setInstagramValue("period", instagramData.period);
setInstagramValue("totalViews", igNumber.format(instagramData.views));
setInstagramValue("accountsReached", igNumber.format(instagramData.accountsReached));
setInstagramValue("totalInteractions", `≈${igCompact.format(igTotal(instagramData.interactionsByContent))}`);
setInstagramValue("followers", igNumber.format(instagramData.followers));
setInstagramValue("followerGrowth", `${instagramData.followerGrowth} over the previous period`);
setInstagramValue("netFollowers", instagramData.netFollowers);
setInstagramValue("grossFollows", instagramData.grossFollows);
setInstagramValue("reachHighlight", igNumber.format(instagramData.accountsReached));
renderInstagramBars("viewsByContent", instagramData.viewsByContent, instagramData.views);
renderInstagramBars("interactionsByContent", instagramData.interactionsByContent, igTotal(instagramData.interactionsByContent));
renderInstagramBars("countries", instagramData.countries);
renderInstagramBars("gender", instagramData.gender);
renderInstagramBars("age", instagramData.age);

for (const [label, value] of Object.entries(instagramData.profileActivity)) {
  const row = document.createElement("div");
  row.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
  document.getElementById("profileActivity").appendChild(row);
}
