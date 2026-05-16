import mongoose, { Document, Schema } from "mongoose";

interface IOrganization extends Document {
  organizationName: string;
  admin: mongoose.Types.ObjectId;
}

const organizationSchema = new Schema<IOrganization>({
  organizationName: { type: String },
  admin: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const Organization = mongoose.model<IOrganization>(
  "Organization",
  organizationSchema,
); 

export default Organization;
