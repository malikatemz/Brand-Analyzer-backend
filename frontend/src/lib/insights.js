// Builds short text insights from a list of competitors ({ username, score }).
export function generateInsights(competitors) {
  const list = (competitors || []).filter((c) => typeof c?.score === "number");

  if (list.length === 0) {
    return ["Not enough data to generate insights."];
  }

  const sorted = [...list].sort((a, b) => b.score - a.score);
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];
  const avg = list.reduce((sum, c) => sum + c.score, 0) / list.length;

  const insights = [
    `Top competitor @${top.username} scores ${top.score}.`,
    `The average competitor score is ${Math.round(avg * 10) / 10}.`,
  ];

  if (list.length > 1) {
    insights.push(
      `@${bottom.username} scores lowest at ${bottom.score}, a gap of ${
        top.score - bottom.score
      } points from the top.`
    );
  }

  return insights;
}
