import express, { NextFunction, Request, Response } from "express";
import catchasync from "../utils/catchAsync";
import Team from "../models/teamModel";
import AppError from "../utils/appError";
import { sendMail } from "../utils/emailService";
import authMiddleware from "../middleware/authMiddleware";
import User from "../models/userModel";
import { inviteQueue } from "../queues/invite-queue";
import Invitation from "../models/invitationModel";

const invitationRouter = express.Router();

/**
 * SEND INVITATION
 */
invitationRouter.post(
  "/",
  authMiddleware,
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, teamId } = req.body;

    const foundTeam = await Team.findById(teamId);
    if (!foundTeam) return next(new AppError("Team not Found", 404));

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check if already invited (in Invitation collection)
    const existingInvitation = await Invitation.findOne({
      email: normalizedEmail,
      teamId: teamId,
      used: false,
      expiresAt: { $gt: new Date() }
    });

    if (existingInvitation) {
      return next(new AppError("User already has a pending invitation for this team", 400));
    }

    const inviteToken = Math.random().toString(36).substring(2, 15);
    const invitationLink = `${process.env.FRONTEND_URL}/accept-invite/${inviteToken}`;
    const subject = `You're invited to join the team "${foundTeam.teamName}"`;
    const message = `You have been invited to join the team "${foundTeam.teamName}". Click this link to accept the invitation: ${invitationLink} Thanks!`;

    // Create Invitation document
    await Invitation.create({
      email: normalizedEmail,
      token: inviteToken,
      teamId: foundTeam._id,
      organizationId: foundTeam.organizationId,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });

    await inviteQueue.add("invite-job ", { 
      email: normalizedEmail, 
      subject: subject, 
      message: message, 
      teamId: foundTeam._id 
    });

    res.status(200).json({ message: "Invitation sent successfully" });
  }),
);

/**
 * VERIFY INVITATION
 */
invitationRouter.get(
  "/verify/:token",
  catchasync(async (req: Request, res: Response, next: NextFunction) => {
    const { token } = req.params;

    const invitation = await Invitation.findOne({ token, used: false }).populate("teamId", "teamName");
    
    if (!invitation) return next(new AppError("Invalid or expired invitation", 404));

    if (invitation.expiresAt < new Date()) {
      return next(new AppError("Invitation has expired", 400));
    }

    res.status(200).json({
      teamName: (invitation.teamId as any).teamName,
      email: invitation.email,
      teamId:invitation.teamId,
    });
  }),
);

/**
 * ACCEPT INVITATION
 */
invitationRouter.post(
  "/accept",
  authMiddleware,
  catchasync(async (req: any, res: Response, next: NextFunction) => {
    const { token } = req.body;

    const invitation = await Invitation.findOne({ token, used: false });

    if (!invitation) {
      return next(new AppError("Invalid or already used invitation", 404));
    }

    // ✅ expiry check
    if (invitation.expiresAt < new Date()) {
      return next(
        new AppError("Invitation expired. Please ask admin to resend.", 400)
      );
    }

    const user = req.user;

    if (!user) {
      return next(
        new AppError(
          "User not authenticated. Please log in first to accept the invitation.",
          401
        )
      );
    }

    if (user.email.toLowerCase().trim() !== invitation.email.toLowerCase().trim()) {
      return next(new AppError("This invitation was sent to a different email address", 403));
    }
    console.log(user.email,"user email <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");
    console.log(invitation.email,"invitation email <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");
    const team = await Team.findById(invitation.teamId);
    if (!team) {
      return next(new AppError("Team no longer exists", 404));
    }

    

    team.members = team.members || [];

    const alreadyMember = team.members.some(
      (member) => member.toString() === user._id.toString()
    );

    if (!alreadyMember) {
      team.members.push(user._id);
      await team.save();
    }
    invitation.used = true;
    await invitation.save();

    res.status(200).json({
      status: "success",
      message: "User added to team successfully",
      teamId: team._id,
      organizationId: team.organizationId,
      createdUser:team.createdBy,
      teamName:team.teamName,
      
      
    });
  })
);
export default invitationRouter;
