import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: String,
    body: String,
    riskScore: { type: Number, required: true },
    threatLevel: { type: String, required: true },
    isPhishing: { type: Boolean, required: true },
    suspiciousKeywords: [String],
    urls: [String],
    domainWarnings: [String],
    urgencyFlags: [String]
  },
  { timestamps: true }
);

export default mongoose.model('Analysis', analysisSchema);
