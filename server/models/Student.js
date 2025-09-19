const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const StudentSchema = new Schema({
  student_id: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: true,
    trim: true,
    match: [/^[0-9+\-\s]+$/, 'Please enter a valid phone number']
  },
  date_of_birth: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  address: {
    type: String
  },
  emergency_contact_name: {
    type: String
  },
  emergency_contact_phone: {
    type: String
  },
  course: {
    type: String
  },
  roll_number: {
    type: String,
    trim: true
  },
  year_of_study: {
    type: Number,
    min: 1,
    max: 6
  },
  room: {
    type: Schema.Types.ObjectId,
    ref: 'Room'
  },
  room_number: {
    type: String
  },
  bed_number: {
    type: String
  },
  block: {
    type: String
  },
  check_in_date: {
    type: Date
  },
  check_out_date: {
    type: Date
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'graduated', 'suspended', 'draft'],
    default: 'active'
  },
  active: {
    type: Boolean,
    default: true
  },
  profile_image: {
    type: String
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

// Create indexes
// Not creating duplicate indexes for fields with unique: true
// StudentSchema.index({ student_id: 1 }); // Already indexed by unique: true
// StudentSchema.index({ email: 1 }); // Already indexed by unique: true
StudentSchema.index({ status: 1 });
StudentSchema.index({ room: 1 });

module.exports = mongoose.model('Student', StudentSchema);
