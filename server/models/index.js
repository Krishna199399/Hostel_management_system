const Student = require('./Student');
const Room = require('./Room');
const Admin = require('./Admin');
const Maintenance = require('./Maintenance');

// Note: With Mongoose, we don't need to explicitly define associations
// as they are handled through refs in the schema and virtual fields

module.exports = {
  Student,
  Room,
  Admin,
  Maintenance
};
