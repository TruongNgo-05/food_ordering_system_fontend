export function getTimeGreeting(hour = new Date().getHours()) {
  if (hour < 5 || hour >= 18) return "Chào buổi tối";
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 13) return "Chào buổi trưa";
  return "Chào buổi chiều";
}
