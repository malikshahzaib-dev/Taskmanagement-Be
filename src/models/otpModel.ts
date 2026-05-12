import mongoose, { Schema } from "mongoose"

export interface IOtp extends Document {
    email:string,
    otp:string,
    expiresAt:Date
}
const otpSchema = new Schema <IOtp>({
    email:{type:String},
    otp:{type:String},
    expiresAt:{type:Date}
})

const Otp = mongoose.model("Otp",otpSchema)

export default Otp