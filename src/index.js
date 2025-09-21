import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./Routes/auth.js";
import driverRoutes from "./Routes/drivers.js";
import rideRoutes from "./Routes/rides.js";
import paymentRoutes from "./Routes/payments.js";


dotenv.config();


const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json());


app.use('/api/auth', authRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/payments', paymentRoutes);


app.get('/', (req, res) => res.send('Uber backend starter running'));


// HTTP + Socket.IO
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' } });


io.on('connection', (socket) => {
console.log('socket connected', socket.id);


// driver join their room
socket.on('join_driver', (driverId) => {
socket.join(`driver_${driverId}`);
});


// rider join trip room
socket.on('join_trip', (tripId) => {
socket.join(`trip_${tripId}`);
});


// driver sends live location
socket.on('driver_location', ({ driverId, lat, lon }) => {
// broadcast to interested riders or trip rooms
io.to(`trip_driver_${driverId}`).emit('driver_location', { driverId, lat, lon });
});


socket.on('disconnect', () => {
console.log('socket disconnected', socket.id);
});
});


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));