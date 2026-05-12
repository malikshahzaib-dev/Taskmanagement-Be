import Otp from "../models/otpModel"

export const generateOtp = async(email:string): Promise<number> => {
    const otp = Math.floor(100000 + Math.random() * 900000)
    const expiresAt = new Date(Date.now() + 5 * 6 * 1000)
    await Otp.create({otp:otp.toString(),email,expiresAt})
    return otp
}


export const verifyOtp = async(
  email:string,
  otp:string,
  shouldDelete:boolean
):Promise<boolean> =>{
  const savedOtp = await Otp.findOne({email,otp})
  if(!savedOtp){
    return false
  }
  if(shouldDelete){
    await Otp.deleteOne({email,otp})
  }
  return true
}

//
