import "dotenv/config";
import express from "express";
import cors from "cors";
import weatherRoutes from "./routes/weatherRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app=express(), PORT=process.env.PORT||5000;
const allowed=(process.env.FRONTEND_URL||"http://localhost:5173").split(",").map(x=>x.trim()).filter(Boolean);
app.use(cors({origin(origin,cb){if(!origin||allowed.includes(origin))return cb(null,true);return cb(new Error("Origin not allowed"));}}));
app.use(express.json({limit:"30kb"}));
app.get("/api/health",(_req,res)=>res.json({status:"ok",service:"weather-app-ai-api"}));
app.use("/api/weather",weatherRoutes);
app.use("/api/ai",aiRoutes);
app.use((err,_req,res,_next)=>{console.error(err.message);res.status(500).json({error:"Server error. Please try again."});});
app.listen(PORT,()=>console.log(`Weather AI backend running on port ${PORT}`));