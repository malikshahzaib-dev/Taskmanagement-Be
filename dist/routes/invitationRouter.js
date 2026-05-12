"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const catchAsync_1 = __importDefault(require("../utils/catchAsync"));
const teamModel_1 = __importDefault(require("../models/teamModel"));
const appError_1 = __importDefault(require("../utils/appError"));
const emailService_1 = require("../utils/emailService");
const authMiddleware_1 = __importDefault(require("../middleware/authMiddleware"));
const invitationRouter = express_1.default.Router();
/**
 * SEND INVITATION
 */
invitationRouter.post("/", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { email, teamId } = req.body;
    const foundTeam = await teamModel_1.default.findById(teamId);
    if (!foundTeam)
        return next(new appError_1.default("Team not Found", 404));
    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    // Check if already invited
    if (foundTeam.pendingInvites?.some((inv) => inv.email === normalizedEmail)) {
        return next(new appError_1.default("User already invited", 400));
    }
    const inviteToken = Math.random().toString(36).substring(2, 15);
    const invitationLink = `${process.env.FRONTEND_URL}/accept-invite/${inviteToken}`;
    const subject = `You're invited to join the team "${foundTeam.teamName}"`;
    const message = `You have been invited to join the team "${foundTeam.teamName}". Click this link to accept the invitation: ${invitationLink} Thanks!`;
    await (0, emailService_1.sendMail)(normalizedEmail, subject, message);
    // Initialize pendingInvites if undefined
    foundTeam.pendingInvites = foundTeam.pendingInvites || [];
    foundTeam.pendingInvites.push({
        email: normalizedEmail,
        token: inviteToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now 
    });
    await foundTeam.save();
    res.status(200).json({ message: "Invitation sent successfully" });
}));
/**
 * VERIFY INVITATION
 */
invitationRouter.get("/verify/:token", (0, catchAsync_1.default)(async (req, res, next) => {
    const { token } = req.params;
    const team = await teamModel_1.default.findOne({ "pendingInvites.token": token });
    if (!team)
        return next(new appError_1.default("Invalid invitation", 404));
    const invite = team.pendingInvites.find((inv) => inv.token === token);
    if (!invite)
        return next(new appError_1.default("Invitation not found", 404));
    res.status(200).json({
        teamName: team.teamName,
        email: invite.email,
    });
}));
/**
 * ACCEPT INVITATION
 */
invitationRouter.post("/accept", authMiddleware_1.default, (0, catchAsync_1.default)(async (req, res, next) => {
    const { token } = req.body;
    const team = await teamModel_1.default.findOne({ "pendingInvites.token": token });
    if (!team) {
        return next(new appError_1.default("Invalid invitation", 404));
    }
    const invite = team.pendingInvites?.find((inv) => inv.token === token);
    if (!invite) {
        return next(new appError_1.default("Invitation not found", 404));
    }
    // ✅ expiry check
    if (invite.expiresAt && invite.expiresAt < new Date()) {
        team.pendingInvites = team.pendingInvites.filter((inv) => inv.token !== token);
        await team.save();
        return next(new appError_1.default("Invitation expired. Please ask admin to resend.", 400));
    }
    const user = req.user;
    if (!user) {
        return next(new appError_1.default("User not authenticated. Please log in first to accept the invitation.", 401));
    }
    team.members = team.members || [];
    const alreadyMember = team.members.some((member) => member.toString() === user._id.toString());
    if (!alreadyMember) {
        team.members.push(user._id);
    }
    // remove invite
    team.pendingInvites = team.pendingInvites.filter((inv) => inv.token !== token);
    await team.save();
    res.status(200).json({
        status: "success",
        message: "User added to team successfully",
    });
}));
exports.default = invitationRouter;
