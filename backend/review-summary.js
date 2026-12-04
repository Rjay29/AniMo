function combineReviewStats(realStats, demoStats) {
  const realCount = Number(realStats?.count) || 0;
  const demoCount = Number(demoStats?.count) || 0;
  const count = realCount + demoCount;
  if (!count) return { rating: null, count: 0, realCount: 0, demoCount: 0 };

  const average = ((Number(realStats?.average) || 0) * realCount
    + (Number(demoStats?.average) || 0) * demoCount) / count;
  return {
    rating: Math.round(average * 10) / 10,
    count,
    realCount,
    demoCount
  };
}

module.exports = { combineReviewStats };
