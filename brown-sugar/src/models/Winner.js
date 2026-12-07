import mongoose from "mongoose";

export const CAMPAIGN = "boumhel-opening";

const WinnerSchema = new mongoose.Schema(
  {
    // unique: MongoDB itself refuses a second winner for the same campaign
    campaign: { type: String, required: true, unique: true, default: CAMPAIGN },
    participant: { type: mongoose.Schema.Types.ObjectId, ref: "Participant", required: true },
    // copy of the winner's data at draw time
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    guessDate: { type: String, required: true },
    openingDate: { type: String, required: true }, // real opening date used for the draw
    distance: { type: Number, required: true }, // 0 = exact guess, otherwise days away
    eligibleCount: { type: Number, required: true },
  },
  { timestamps: true } // createdAt = draw time
);

export default mongoose.models.Winner || mongoose.model("Winner", WinnerSchema);