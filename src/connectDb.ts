import mongoose from "mongoose"


const connectDb = () => {
    try {
        mongoose.connect("mongodb://localhost:27017/taskmanagement-db")
        console.log("mongodb is connect ")
    }
    catch (err) {
        console.error("error to connect mongodb")
    }


}  
export default connectDb