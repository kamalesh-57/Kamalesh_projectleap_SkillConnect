import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  role: { type: String, enum: ['customer', 'provider', 'admin'], required: true },
  location: { type: String, trim: true, maxlength: 120, default: '' },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
