import express from "express";
import { supabaseAuthMiddleware } from "./authMiddleware.js";
import { supabase } from "./supabaseClient.js";

const router = express.Router();

// Example: Request a ride
router.post("/request", supabaseAuthMiddleware, async (req, res) => {
  try {
    const { pickup_latitude, pickup_longitude, dropoff_latitude, dropoff_longitude } = req.body;

    if (
      typeof pickup_latitude !== "number" ||
      typeof pickup_longitude !== "number" ||
      typeof dropoff_latitude !== "number" ||
      typeof dropoff_longitude !== "number"
    ) {
      return res.status(400).json({ error: "Invalid coordinates" });
    }

    const { data, error } = await supabase.from("rides").insert([
      {
        rider_id: req.user.id,
        pickup_latitude,
        pickup_longitude,
        dropoff_latitude,
        dropoff_longitude,
        status: "requested",
        requested_at: new Date(),
      },
    ]);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ ride: data[0] });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Additional ride endpoints (accept, start, complete) should be added here

export default router;
