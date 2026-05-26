type CancellationPolicy = {
  rules: { days: number; percent: number }[];
};

export const calculateRefundAmount = (policy: CancellationPolicy, totalAmount: number, startDate: Date): number => {
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil((startDate.getTime() - new Date().getTime()) / msPerDay);

  const sortedRules = [...policy.rules].sort((a, b) => b.days - a.days);

  for (const rule of sortedRules) {
    if (daysRemaining >= rule.days) {
      return Math.floor(totalAmount * (rule.percent / 100));
    }
  }

  return 0;
};
