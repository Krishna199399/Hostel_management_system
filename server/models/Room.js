const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RoomSchema = new Schema({
  room_number: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  floor: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  room_type: {
    type: String,
    enum: ['single', 'double', 'triple', 'quad'],
    required: true,
    default: 'double'
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  current_occupancy: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  amenities: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'reserved'],
    default: 'available'
  },
  description: {
    type: String
  },
  images: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

// Create indexes
// Not creating duplicate indexes for fields with unique: true
// RoomSchema.index({ room_number: 1 }); // Already indexed by unique: true
RoomSchema.index({ status: 1 });
RoomSchema.index({ room_type: 1 });
RoomSchema.index({ floor: 1 });

// Virtual for students in this room
RoomSchema.virtual('students', {
  ref: 'Student',
  localField: '_id',
  foreignField: 'room'
});

// Set to include virtuals when converting to JSON
RoomSchema.set('toJSON', { virtuals: true });
RoomSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Room', RoomSchema);
