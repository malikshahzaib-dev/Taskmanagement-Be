import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITeam extends Document {
  teamName: string;
  organizationId: Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  expiresAt: Date;
}

const teamSchema = new Schema<ITeam>(
  {
    teamName: { type: String, required: true },
    expiresAt: { type: Date, required: true },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

teamSchema.index({teamName:1,organizationId:1},{unique:true})

const Team = mongoose.model<ITeam>("Team", teamSchema);

export default Team;