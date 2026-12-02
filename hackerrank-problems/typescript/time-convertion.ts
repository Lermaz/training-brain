function timeConversion(s: string): string {
  const period = s.slice(-2); // "AM" | "PM"
  const [hh, mm, ss] = s.slice(0, -2).split(":");

  const hours = (Number(hh) % 12) + (period === "PM" ? 12 : 0);

  return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
}

console.log(timeConversion("12:45:54PM")); // "12:45:54"
console.log(timeConversion("12:00:00AM")); // "00:00:00"
console.log(timeConversion("07:05:45PM")); // "19:05:45"