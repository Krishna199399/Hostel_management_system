const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MaintenanceSchema = new Schema({
  request_id: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  category: {
    type: String,
    enum: ['plumbing', 'electrical', 'hvac', 'general_repairs', 'cleaning', 'security'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  room: {
    type: Schema.Types.ObjectId,
    ref: 'Room'
  },
  room_number: {
    type: String
  },
  floor: {
    type: Number
  },
  requested_by: {
    type: Schema.Types.ObjectId,
    ref: 'Student'
  },
  requested_by_name: {
    type: String,
    required: true
  },
  assigned_to: {
    type: String // Could be technician name or admin
  },
  request_date: {
    type: Date,
    default: Date.now
  },
  scheduled_date: {
    type: Date
  },
  completion_date: {
    type: Date
  },
  estimated_cost: {
    type: Number,
    min: 0
  },
  actual_cost: {
    type: Number,
    min: 0
  },
  notes: {
    type: String
  },
  images: {
    type: [String],
    default: []
  },
  resolution_notes: {
    type: String
  },
  satisfaction_rating: {
    type: Number,
    min: 1,
    max: 5
  }
}, {
  timestamps: true
});

// Auto-generate request_id
MaintenanceSchema.pre('save', async function(next) {
  if (this.isNew && !this.request_id) {
    const count = await mongoose.model('Maintenance').countDocuments();
    this.request_id = `MNT-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

// Indexes
MaintenanceSchema.index({ status: 1 });
MaintenanceSchema.index({ category: 1 });
MaintenanceSchema.index({ priority: 1 });
MaintenanceSchema.index({ room: 1 });
MaintenanceSchema.index({ request_date: 1 });

module.exports = mongoose.model('Maintenance', MaintenanceSchema);
