import mongoose from "mongoose";

const invitationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },

    token: {
      type: String,
      required: true,
    },

    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
    },

    role: {
      type: String,
      default: "Member",
    },

    used: {
      type: Boolean,
      default: false,
    },

    expiresAt: {
      type: Date,
      default: () => Date.now() + 1000 * 60 * 60 * 24, // 24h expiry
    },
  },
  { timestamps: true }
);

const Invitation = mongoose.model("Invitation", invitationSchema);

export default Invitation;