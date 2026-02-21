import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { 
    type: String, 
    enum: ['patient', 'doctor', 'health_worker', 'admin'], 
    required: true 
  },
  phone: { type: String, trim: true },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  address: { type: String },
  specialization: { type: String }, // For doctors
  licenseNumber: { type: String }, // For doctors
  chronicConditions: [{ type: String }], // For patients
  riskScore: { type: Number, default: 0 }, // 0-100, AI risk prediction
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  avatar: { type: String },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date }
}, { timestamps: true });

// email index is created by unique: true
userSchema.index({ role: 1 });
userSchema.index({ riskLevel: 1 });
userSchema.index({ chronicConditions: 1 });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
