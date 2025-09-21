import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import { supabase } from "../supabaseClient.js";
import { supabaseAuthMiddleware } from "../Middleware/authMiddleware.js";


dotenv.config();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const router = express.Router();


// Create Payment Intent for a completed ride
router.post("/create-payment-intent", supabaseAuthMiddleware, async (req, res) => {
  try {
    const { ride } = req.body;

    if (!ride || typeof ride.fare !== "number" || ride.fare <= 0) {
      return res.status(400).json({ error: "Invalid ride fare" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(ride.fare * 100), // convert to smallest currency unit
      currency: "inr", // Consider making this configurable
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error("Stripe error:", err);
    return res.status(500).json({ error: "Payment processing error" });
  }
});

export default router;