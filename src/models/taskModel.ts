import mongoose, { Schema, Document } from "mongoose";

export interface ITask extends Document {
  name: string;
  status: "Todo" | "In-Progress" | "Completed";
  teamId: mongoose.Types.ObjectId;
  assignTo: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  deadLine: Date;
}

const taskSchema = new Schema<ITask>(
  {
    name: {
      type: String,
      required: true,
    },

    deadLine: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Todo", "In-Progress", "Completed"],
      default: "Todo",
    },

    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    assignTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

taskSchema.index({name:1,team:1},{unique:true})

export default mongoose.model<ITask>("Task", taskSchema);