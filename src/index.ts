import express, { NextFunction, Request, Response } from "express"
import dotenv from "dotenv"
import cors from  "cors"
import globalErrorHandler from "./errorhandling/globalErrorHandler.js"
import connectDb from "./connectDb.js"
import router from "./router/route.js"


const app = express()
dotenv.config()

app.use(express.json())
connectDb()




app.use(cors())

app.use("/api",router)

app.get("/",(req,res) =>{
    res.send("server is running")
})

app.use((req: Request, res: Response, next: NextFunction) => {
  const error = new Error("Route not found");
  res.status(404); 
  next(error); 
});

app.use(globalErrorHandler)

app.listen(5000,() => {
    console.log("server is running on port : 5000")

})