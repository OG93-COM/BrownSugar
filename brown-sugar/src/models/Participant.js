import mongoose from "mongoose";

const ParticipantSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 60,
    },
    // 8 digits, without +216 (e.g. "22123456")
    phone: {
      type: String,
      required: true,
      unique: true, // one participation per phone number
      match: /^[2-9]\d{7}$/,
    },
    // "YYYY-MM-DD" (Tunisia date, no timezone problems)
    guessDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
  },
  { timestamps: true } // adds createdAt / updatedAt
);

// Reuse the model if it already exists (hot reload in dev).
export default mongoose.models.Participant || mongoose.model("Participant", ParticipantSchema);