import express, { NextFunction, Request, Response } from "express";
import User from "../models/userModel";
import jwt from "jsonwebtoken";
import { generateOtp, verifyOtp } from "../utils/otpService";
import catchasync from "../utils/catchAsync";
import bcrypt from "bcrypt"
import AppError from "../utils/appError";
import Organization from "../models/organizationModel";
import { authQueue } from "../queues/auth-queue";
import Team from "../models/teamModel";
import invitationRouter from "./invitationRouter";
import Invitation from "../models/invitationModel";

const authRouter = express.Router();

/* =============================================== */
/* Log-In */
/* =============================================== */

authRouter.post(
  "/log-in",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    const foundUserByEmail = await User.findOne({ email });
    if (!foundUserByEmail) {
      return next(new AppError("User not found", 404));
    }

    const matchPassword = await bcrypt.compare(
      password,
      foundUserByEmail?.password,
    );
    if (!matchPassword) {
      return next(new AppError("Invalid Password", 401));
    }

    const token = jwt.sign(
      { id: foundUserByEmail?._id, email: foundUserByEmail.email },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" },
    );
    res.status(200).json({
      message: "Login successfull",
      token: token,
      user: foundUserByEmail,
      status: "success",
    });
  }),
);

/* =============================================== */
/* Sign-Up */
/* =============================================== */

authRouter.post(
  "/sign-up",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { fullName, confirmPassword, email, password, organizationName } =
      req.body;

    console.log(req.body, "body");

    if (password !== confirmPassword) {
      return next(
        new AppError("Password and Confirm Password do not Match", 401)
      );
    }

    const foundUserByEmail = await User.findOne({ email })

    if (foundUserByEmail) {
      return next(new AppError("User already Exists", 409));
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const createdUser = await User.create({
      fullName,
      email:email.toLowerCase().trim(),
      password: hashPassword,
      role: "Organization Admin",
    });

    let organization;

   if (createdUser.role === "Organization Admin") {
   organization = await Organization.create({
    organizationName,
    admin: createdUser._id
  });

  createdUser.organizationId = organization._id;
  await createdUser.save();
}


    const userWithOrg = await User.findById(createdUser.id).populate({
       path: "organizationId",
      select: "organizationName",
    })
    console.log(userWithOrg,"userWithOrganizaion")

    const token = jwt.sign(
      { id: createdUser._id, email: createdUser.email ,role:createdUser.role},
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );


    await authQueue.add("SEND-SIGNUP-EMAIL",{
      name:createdUser.fullName,
      email:createdUser.email,
      organizationName:organization?.organizationName,
      userId:createdUser._id ,
      role:createdUser.role,

      type:"SEND-SIGNUP-EMAIL"
    })

    
    res.json({
      message: "Signup Successfully",
      status: "success",
      token: token,
      user: userWithOrg,
    });
  })
);





/* =============================================== */
/* Forgot-password */
/* =============================================== */



authRouter.post(
  "/forgot-password",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    const foundUserByEmail = await User.findOne({ email });
    if (!foundUserByEmail) {
      return next(new AppError("User not found ", 404));
    }
    const otp = await generateOtp(email);

    await authQueue.add("SEND-OTP", { type:"SEND-OTP",email: email, subject: "opt for reset password", message: `otp for reset password is ${otp}` });
    res.send({
      message: "otp  sent successfully",
      success: true,
    });
  }),
);

/* =============================================== */
/* Verify-Otp */
/* =============================================== */

authRouter.post(
  "/verify-otp",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { otp, email } = req.body;
    const foundUser = await User.findOne({ email });
    console.log("founduser", foundUser);
    if (!foundUser) {
      return next(new AppError("user not found", 404));
    }
    const isOtpValid = await verifyOtp(email, otp,false);
    if (!isOtpValid) {
      return next(new AppError("invalid or expire Otp", 400));
    }
    res.send({ message: "otp verified successfully" });
  })
);

/* =============================================== */
/* Reset-password */
/* =============================================== */

authRouter.patch(
  "/reset-password",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { otp, email, newPassword } = req.body;
    console.log("req.body", req.body);
    const foundUser = await User.findOne({ email });
    console.log("founduser", foundUser);
    if (!foundUser) {
      return next(new AppError("user not found", 404));
    }
    const isOtpValid = await verifyOtp(email, otp,true);
    console.log("isOtpValid", isOtpValid);

    if (!isOtpValid) {
      return next(new AppError("invalid or expireOtp", 400));
    }
    const hashPassword = await bcrypt.hash(newPassword,10);
    foundUser.set("password", hashPassword);
    foundUser.set("resetOtp", null);
    foundUser.set("otpExpires", null);
    await foundUser.save();
    res.send({ message: "password reset successful", success: true });
  })
);




/* =============================================== */
/* Member Sign-Up (via Invitation) */
/* =============================================== */

authRouter.post(
  "/member-signup",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { fullName, email, password, token } = req.body;

    console.log(req.body, "member-signup body");

    // 1️⃣ Validation
    if (!fullName || !email || !password || !token) {
      return next(new AppError("Please provide all required fields", 400));
    }



    // 2️⃣ Find and validate invitation
    const invitation = await Invitation.findOne({ token, used: false });

    if (!invitation) {
      return next(new AppError("Invalid or expired invitation", 400));
    }

    if (invitation.expiresAt < new Date()) {
      return next(new AppError("Invitation has expired", 400));
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (invitation.email.toLowerCase().trim() !== normalizedEmail) {
      return next(new AppError("Email does not match invitation", 400));
    }

    // 3️⃣ Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
   if (existingUser && existingUser.role === "Member") {
  return res.status(200).json({
    message: "User already exists",
    status: "exists",
  });
}
if (existingUser && existingUser.role !== "Member") {
  return  res.status(200).json({
    message: "User already exists as",
    status: "exists",
  });
}

    // 4️⃣ Create User
    const hashPassword = await bcrypt.hash(password, 10);
    const createdUser = await User.create({
        fullName,
      email: normalizedEmail,
      password: hashPassword,
      role: "Member",
      // organizationId: invitation.organizationId
    });

    // 5️⃣ Add user to Team
    const team = await Team.findById(invitation.teamId);
    if (team) {
      const isAlreadyMember = team.members.some(
        (memberId) => memberId.toString() === createdUser._id.toString()
      );

      if (!isAlreadyMember) {
        team.members.push(createdUser._id as any);
        await team.save();
      }
    }

    // 6️⃣ Mark invitation as used
    invitation.used = true;
    await invitation.save();

    // 7️⃣ Populate user details
    const userWithOrg = await User.findById(createdUser._id).populate({
      path: "organizationId",
      select: "organizationName",
    });

    // 8️⃣ Generate JWT
    const tokenJwt = jwt.sign(
      {
        id: createdUser._id,
        email: createdUser.email,
        role: createdUser.role,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "1h" }
    );

    // 9️⃣ Response
    res.status(201).json({
      status: "success",
      message: "Welcome! Your account has been created and you've joined the team.",
      token: tokenJwt,
      user: userWithOrg,
      teamId: invitation.teamId,
    });
  })
);
export default authRouter;
