import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();
const supabaseService = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Middleware to verify Supabase JWT sent from frontend
export async function supabaseAuthMiddleware(req, res, next) {
    try {
    const authHeader = req.headers["authorization"] || "";
    if (!authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "No token" });

    const token = authHeader.split(" ")[1];
    // Verify token by calling Supabase auth.getUser
    const { data, error } = await supabaseService.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ error: "Invalid token" });

    req.user = data.user; // user object with id
    next();
    } catch (err) {
    console.error(err);
    return res.status(401).json({ error: "Authentication failed" });
    }
}