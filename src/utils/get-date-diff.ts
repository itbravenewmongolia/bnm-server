export const getDateDiff = (startDate: Date, endDate: Date, unit: "hour" | "day" = "day") => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const diffInMs = Math.abs(end.getTime() - start.getTime());

  if (unit === "hour") {
    return Math.floor(diffInMs / (1000 * 60 * 60));
  }
  
  return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
};