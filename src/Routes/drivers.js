import express from "express";
import { supabase } from "../supabaseClient.js";
import { supabaseAuthMiddleware } from "../Middleware/authMiddleware.js";

const router = express.Router();

// Update driver availability
router.post("/status", supabaseAuthMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["online", "offline"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const { error } = await supabase
      .from("drivers")
      .upsert({
        id: req.user.id,
        status,
        updated_at: new Date(),
      })
      .eq("id", req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ message: "Status updated successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/location", supabaseAuthMiddleware, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({ error: "Invalid latitude or longitude" });
    }

    const { error } = await supabase
      .from("driver_locations")
      .upsert({
        driver_id: req.user.id,
        latitude,
        longitude,
        updated_at: new Date(),
      })
      .eq("driver_id", req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ message: "Location updated successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;