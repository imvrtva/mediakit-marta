const tiktokData = {

  period: {

    days: 28,

    start: "Aug 17",

    end: "Sep 13"

  },

  account: {

    followers: 387912,

    netFollowers: -767

  },

  performance: {

    postViews: 851300,

    postViewsChange: -39.8,

    profileViews: 9900,

    likes: 60000,

    comments: 815,

    shares: 3400

  },

  viewers: {

    total: 465200,

    new: 138500

  },

  viewerGender: {

    Women: 80,

    Men: 17,

    Other: 3

  },

  followerGender: {

    Women: 76,

    Men: 24

  }

};

const ttFormatNumber = (number) => {

  return new Intl.NumberFormat(
    "en-US"
  ).format(number);

};

const ttFormatCompact = (number) => {

  if (number >= 1000000) {

    return (
      number / 1000000
    )
    .toFixed(1)
    .replace(".0", "") + "M";

  }

  if (number >= 1000) {

    return (
      number / 1000
    )
    .toFixed(1)
    .replace(".0", "") + "K";

  }

  return String(number);

};

const ttFormatPercent = (number) => {

  return `${Number(number).toFixed(1)}%`;

};

const ttFormatSigned = (number) => {

  if (number > 0) {

    return `+${ttFormatNumber(number)}`;

  }

  return ttFormatNumber(number);

};

document.getElementById(
  "ttPeriod"
).textContent =

  `Data based on the last ${tiktokData.period.days} days · ${tiktokData.period.start} – ${tiktokData.period.end}`;

document.getElementById(
  "ttViews"
).textContent =

  ttFormatCompact(
    tiktokData.performance.postViews
  );

const viewsChange =
  tiktokData.performance.postViewsChange;

document.getElementById(
  "ttViewsChange"
).textContent =

  `${viewsChange > 0 ? "+" : ""}${viewsChange}% compared with the previous period`;

document.getElementById(
  "ttViewers"
).textContent =

  ttFormatCompact(
    tiktokData.viewers.total
  );

document.getElementById(
  "ttNewViewers"
).textContent =

  ttFormatCompact(
    tiktokData.viewers.new
  );

document.getElementById(
  "ttFollowers"
).textContent =

  ttFormatNumber(
    tiktokData.account.followers
  );

document.getElementById(
  "ttNetFollowers"
).textContent =

  ttFormatSigned(
    tiktokData.account.netFollowers
  );

const engagementMetrics = {

  "Profile views":
    tiktokData.performance.profileViews,

  "Likes":
    tiktokData.performance.likes,

  "Comments":
    tiktokData.performance.comments,

  "Shares":
    tiktokData.performance.shares

};

const engagementContainer =

  document.getElementById(
    "ttEngagementMetrics"
  );

Object.entries(
  engagementMetrics
).forEach(
  ([label, value]) => {

    const item =
      document.createElement("div");

    item.className =
      "tt-clean-metric";

    item.innerHTML = `

      <span>
        ${label}
      </span>

      <strong>
        ${ttFormatCompact(value)}
      </strong>

    `;

    engagementContainer.appendChild(
      item
    );

  }
);

function ttCreatePercentageBars(
  elementId,
  data,
  highlight = null
) {

  const container =

    document.getElementById(
      elementId
    );

  container.innerHTML = "";

  Object.entries(
    data
  ).forEach(
    ([label, value]) => {

      const item =
        document.createElement("div");

      const barClass =

        label === highlight
          ? "blue"
          : "";

      item.innerHTML = `

        <p>

          <span>
            ${label}
          </span>

          <strong>
            ${ttFormatPercent(value)}
          </strong>

        </p>

        <div class="tt-track ${barClass}">

          <i
            style="width:${Math.min(
              value,
              100
            )}%"
          ></i>

        </div>

      `;

      container.appendChild(
        item
      );

    }
  );

}

ttCreatePercentageBars(

  "ttViewerGender",

  tiktokData.viewerGender,

  "Women"

);

document.getElementById(
  "ttFemaleViewers"
).textContent =

  ttFormatPercent(
    tiktokData.viewerGender.Women
  );

ttCreatePercentageBars(

  "ttFollowerGender",

  tiktokData.followerGender,

  "Women"

);

document.getElementById(
  "ttFemaleFollowers"
).textContent =

  ttFormatPercent(
    tiktokData.followerGender.Women
  );

document.getElementById(
  "ttViewersHighlight"
).textContent =

  ttFormatNumber(
    tiktokData.viewers.total
  );

document.getElementById(
  "ttNewViewersHighlight"
).textContent =

  ttFormatNumber(
    tiktokData.viewers.new
  );

const newViewerShare =

  (
    tiktokData.viewers.new /

    tiktokData.viewers.total

  ) * 100;

document.getElementById(
  "ttNewViewerShare"
).textContent =

  ttFormatPercent(
    newViewerShare
  );
