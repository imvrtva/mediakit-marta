const instagramData = {

  period: "Last 30 days",

  overview: {

    views: 894585,

    accountsReached: 327986,

    interactions: 75811,

    followers: 48848,

    followerGrowth: 1.2,

    netFollowers: 583

  },

  viewsByContent: {

    Reels: 583732,

    Stories: 182193,

    Posts: 125050

  },

  viewsByAudience: {

    Followers: 33.3,

    "Non-followers": 66.7

  },

  interactionsByContent: {

    Reels: 68183,

    Posts: 3990,

    Stories: 3635

  },

  countries: {

    Italy: 97.4,

    Switzerland: 0.6,

    Germany: 0.2,

    Morocco: 0.1,

    Romania: 0.1

  },

  gender: {

    Women: 73.3,

    Men: 26.7

  },

  age: {

    "13–17": 12.6,

    "18–24": 38.4,

    "25–34": 30.4,

    "35–44": 8.0,

    "45–54": 6.0,

    "55–64": 2.6,

    "65+": 2.1

  }

};

const formatNumber = (number) => {

  return new Intl.NumberFormat("en-US").format(number);

};

const formatPercent = (number) => {

  return `${Number(number).toFixed(1)}%`;

};

document.getElementById("period").textContent =
  `Data based on the ${instagramData.period.toLowerCase()}`;

document.getElementById("totalViews").textContent =
  formatNumber(instagramData.overview.views);

document.getElementById("accountsReached").textContent =
  formatNumber(instagramData.overview.accountsReached);

document.getElementById("totalInteractions").textContent =
  formatNumber(instagramData.overview.interactions);

document.getElementById("followers").textContent =
  formatNumber(instagramData.overview.followers);

document.getElementById("followerGrowth").textContent =
  `+${instagramData.overview.followerGrowth}% in the last 30 days`;

document.getElementById("netFollowers").textContent =
  `+${formatNumber(instagramData.overview.netFollowers)}`;

document.getElementById("reachHighlight").textContent =
  formatNumber(instagramData.overview.accountsReached);

function createPercentageBars(
  elementId,
  data,
  highlight = null
) {

  const container =
    document.getElementById(elementId);

  container.innerHTML = "";

  Object.entries(data).forEach(
    ([label, value]) => {

      const item =
        document.createElement("div");

      const isHighlighted =
        label === highlight;

      item.innerHTML = `

        <p>

          <span>${label}</span>

          <strong>
            ${formatPercent(value)}
          </strong>

        </p>

        <div class="ig-track-clean ${isHighlighted ? "purple" : ""}">

          <i style="width:${Math.min(value, 100)}%"></i>

        </div>

      `;

      container.appendChild(item);

    }
  );

}

function createNumberBars(
  elementId,
  data,
  total,
  label
) {

  const container =
    document.getElementById(elementId);

  container.innerHTML = "";

  Object.entries(data).forEach(
    ([name, value]) => {

      /*
       Percentage of total.

       Example:

       Reels:
       583732 / 894585 = 65.25%
      */

      const percentage =
        total > 0
          ? (value / total) * 100
          : 0;

      const item =
        document.createElement("div");

      item.innerHTML = `

        <p>

          <span>${name}</span>

          <strong>

            ${formatPercent(percentage)}
            ·
            ${formatNumber(value)}
            ${label}

          </strong>

        </p>

        <div class="ig-track-clean">

          <i
            style="width:${Math.min(
              percentage,
              100
            )}%"
          ></i>

        </div>

      `;

      container.appendChild(item);

    }
  );

}

createNumberBars(

  "viewsByContent",

  instagramData.viewsByContent,

  instagramData.overview.views,

  "views"

);

createPercentageBars(

  "viewsByAudience",

  instagramData.viewsByAudience,

  "Non-followers"

);

createNumberBars(

  "interactionsByContent",

  instagramData.interactionsByContent,

  instagramData.overview.interactions,

  "interactions"

);

createPercentageBars(

  "countries",

  instagramData.countries,

  "Italy"

);

createPercentageBars(

  "gender",

  instagramData.gender,

  "Women"

);

createPercentageBars(

  "age",

  instagramData.age,

  "18–24"

);

const nonFollowerPercentage =
  instagramData.viewsByAudience["Non-followers"];

const nonFollowerViews =
  Math.round(

    instagramData.overview.views *

    nonFollowerPercentage /

    100

  );

document.getElementById(
  "nonFollowerHighlight"
).textContent =

  `${formatPercent(nonFollowerPercentage)}
   · ${formatNumber(nonFollowerViews)} views`;
