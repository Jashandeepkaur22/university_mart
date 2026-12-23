import mongoose from "mongoose"
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

if(!process.env.JWT_SECRET){
    console.log("JWT_SECRET is missing. Copy .env.example to .env and set it.");
    process.exit(1);
}

mongoose.connect(process.env.DB_URL).then(()=>{
    console.log("database connect");
    app.listen(process.env.PORT,()=>{
        console.log("server is running:"+process.env.PORT);
    });
}).catch((e)=>{
    console.log("Database Not Connect");
})
