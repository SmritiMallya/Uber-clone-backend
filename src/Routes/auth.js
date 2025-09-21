import express from "express";
import { supabase } from "../supabaseClient.js";


const router = express.Router();


// NOTE: In many apps you let Supabase handle signup/login on frontend. These endpoints are helpers.


router.get("/me", supabaseAuthMiddleware, async (req, res) => {
// expects Authorization: Bearer <token>
const authHeader = req.headers["authorization"] || "";
if (!authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "No token" });
const token = authHeader.split(" ")[1];
const { data, error } = await supabase.auth.getUser(token);
if (error) return res.status(401).json({ error });
res.json(data.user);
});


export default router;