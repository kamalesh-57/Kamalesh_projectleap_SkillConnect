import mongoose from 'mongoose';

const providerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  skills: { type: [String], default: [] },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  experience: { type: Number, min: 0, max: 80, default: 0 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  serviceLocation: { type: String, required: true, trim: true, maxlength: 120 },
  pricing: { type: Number, min: 0, required: true },
  availability: { type: Boolean, default: true },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  averageRating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

providerProfileSchema.index({ category: 1, serviceLocation: 1, availability: 1 });
providerProfileSchema.index({ skills: 1 });

export default mongoose.model('ProviderProfile', providerProfileSchema);
