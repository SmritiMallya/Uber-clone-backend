export function calculateFare(distanceKm, durationMin) {
const base = 30; // base fare in units (e.g., INR)
const perKm = 10; // per km
const perMin = 1; // per minute
const fare = base + distanceKm * perKm + durationMin * perMin;
return Math.max(Math.round(fare), baseFare);
}