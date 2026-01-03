import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  formData: {
    type: Object,
    default: {}
  },
  fileData: {
    type: Object,
    default: {}
  },
  paymentInfo: {
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    amount: Number,
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending'
    },
    paidAt: Date
  },
  registeredAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const formFieldSchema = new mongoose.Schema({
  fieldName: { type: String, required: true },
  fieldLabel: { type: String, required: true },
  fieldType: {
    type: String,
    required: true,
    enum: ['text', 'date', 'phone', 'select', 'file', 'email', 'number']
  },
  isRequired: { type: Boolean, default: true },
  options: [{ type: String }],
  placeholder: { type: String, default: '' },
  hasRegistrationLink: { type: Boolean, default: false }
}, { _id: false });

const timeSlotSchema = new mongoose.Schema({
  startTime: { type: String },
  endTime: { type: String },
  startPeriod: { type: String, enum: ['AM', 'PM'] },
  endPeriod: { type: String, enum: ['AM', 'PM'] }
}, { _id: false });

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  
  time: {
    type: timeSlotSchema,
    required: function() { return this.category !== 'Academy'; }
  },
  
  academyTimes: {
    beginner: {
      enabled: { type: Boolean, default: false },
      time: timeSlotSchema
    },
    intermediate: {
      enabled: { type: Boolean, default: false },
      time: timeSlotSchema
    },
    advanced: {
      enabled: { type: Boolean, default: false },
      time: timeSlotSchema
    }
  },
  
  location: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Open', 'Junior', 'Rapid', 'Blitz', 'Classical', 'Team', 'Academy', 'State Level']
  },
  registrationDeadline: { type: Date, required: true },
  maxParticipants: { type: Number, required: true, min: 1 },
  entryFee: { type: String, required: true },
  entryFeeAmount: { type: Number, default: 0 },
  prizes: { type: String, required: true },
  
  // ✅ NEW: Payment QR Code for manual payments
  paymentQRCode: {
    url: { type: String },
    filename: { type: String },
    uploadedAt: { type: Date }
  },
  
  registrationFormFields: [formFieldSchema],
  currentParticipants: { type: Number, default: 0 },
  registrations: [registrationSchema],
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  }
}, { timestamps: true });

tournamentSchema.index({ date: 1, status: 1 });
tournamentSchema.index({ category: 1 });

tournamentSchema.virtual('isRegistrationOpen').get(function() {
  const now = new Date();
  return now <= this.registrationDeadline && 
         this.currentParticipants < this.maxParticipants &&
         this.status === 'upcoming';
});

tournamentSchema.methods.isFull = function() {
  return this.currentParticipants >= this.maxParticipants;
};

tournamentSchema.methods.updateParticipantCount = function() {
  this.currentParticipants = this.registrations.filter(
    reg => reg.paymentInfo?.status === 'completed'
  ).length;
  return this.save();
};

tournamentSchema.methods.getFormattedTime = function(timeSlot) {
  if (!timeSlot || !timeSlot.startTime) return 'Time TBD';
  return `${timeSlot.startTime} ${timeSlot.startPeriod} - ${timeSlot.endTime} ${timeSlot.endPeriod}`;
};

tournamentSchema.methods.getEnabledAcademyLevels = function() {
  const levels = [];
  if (this.academyTimes?.beginner?.enabled) levels.push('beginner');
  if (this.academyTimes?.intermediate?.enabled) levels.push('intermediate');
  if (this.academyTimes?.advanced?.enabled) levels.push('advanced');
  return levels;
};

const Tournament = mongoose.model('Tournament', tournamentSchema);

export default Tournament;