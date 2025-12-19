export function formatTime12Hour(time24: string): string {
  if (!time24) return "";
  
  const [hoursStr, minutesStr] = time24.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr || "00";
  
  if (isNaN(hours)) return time24;
  
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  
  return `${hours}:${minutes} ${period}`;
}
