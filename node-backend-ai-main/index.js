import express from "express";
import cors from "cors"; // cors
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectDB from "./db/mongoose.js";
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRouth.js';
import patientRouter from './routes/patientRoutes.js';

const app = express();
const port = process.env.PORT || 9000;
const allowOrgin = ["http://localhost:5173"]
connectDB()

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: allowOrgin, credentials: true }));


// API Endpoint 
app.get('/', (req, res) => res.send("API working!"));
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/patient', patientRouter);

app.listen(port, () => console.log(`Server start on PORT ${port}`))