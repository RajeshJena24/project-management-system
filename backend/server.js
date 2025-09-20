import express from "express"
import {connectDB}  from './lib/db.js'
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authValidation from './routes/auth.route.js'
import projectRoute from './routes/project.route.js'
import taskRoute from './routes/task.route.js'
import cors from 'cors'

dotenv.config()
const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth',authValidation);
app.use('/api/projects', projectRoute);
app.use('/api/task', taskRoute)

app.listen(5000, (res)=> {
    connectDB()
    console.log("Server is started")
})