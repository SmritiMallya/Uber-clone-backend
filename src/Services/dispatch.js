import { supabase } from "../supabaseClient.js";

export const findNearestDriver = async (latitude, longitude, maxKm = 10) => {
  // First, get drivers who are online
  const { data: onlineDrivers, error: driversError } = await supabase
    .from("drivers")
    .select("id")
    .eq("status", "online");

  if (driversError) {
    throw new Error(driversError.message);
  }

  const onlineDriverIds = onlineDrivers.map((d) => d.id);

  // Then, find driver locations for those drivers updated in last 30 seconds
  const { data, error } = await supabase
    .from("driver_locations")
    .select(
      `driver_id, latitude, longitude, updated_at,
      distance:earth_distance(ll_to_earth(${latitude}, ${longitude}), ll_to_earth(latitude, longitude))`
    )
    .in("driver_id", onlineDriverIds)
    .gt("updated_at", new Date(Date.now() - 30 * 1000).toISOString())
    .lte("distance", maxKm * 1000)
    .order("distance", { ascending: true })
    .limit(1);

  if (error) {
    throw new Error(error.message);
  }

  return data?.[0] || null;
};
