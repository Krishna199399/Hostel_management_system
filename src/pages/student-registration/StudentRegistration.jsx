import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import Header from '../../components/ui/Header';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

const StudentRegistration = () => {
  const navigate = useNavigate();
  const { apiRequest } = useContext(AuthContext);

  // Room management data
  const [rooms, setRooms] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [availableBeds, setAvailableBeds] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  const [formData, setFormData] = useState({
    // Personal Information
    name: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    id_number: '',
    photo: null,
    photoPreview: null,
    
    // Academic Information
    roll_number: '',
    course: '',
    department: '',
    year: '',
    institution: '',

    // Contact Information
    mobile: '',
    email: '',
    permanent_address: '',
    correspondence_address: '',

    // Guardian/Emergency Contact
    guardian_name: '',
    guardian_relationship: '',
    guardian_phone: '',
    guardian_email: '',
    guardian_address: '',

    // Hostel Details
    block: '',
    room_number: '',
    bed_number: '',
    check_in_date: '',
    check_out_date: '',

    // Health & Safety
    medical_conditions: '',
    allergies: '',
    medications: '',
    doctor_contact: '',

    // Declaration checkboxes
    declaration_student: false,
    declaration_guardian: false,
    declaration_warden: false
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [roomsLoading, setRoomsLoading] = useState(false);

  // Handle form input changes
  const handleInputChange = e => {
    const { name, value, type, checked, files } = e.target;

    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'file') {
      const file = files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
          setErrors(prev => ({ ...prev, photo: 'Image size must be less than 5MB' }));
          return;
        }
        const reader = new FileReader();
        reader.onload = e => {
          setFormData(prev => ({ ...prev, photo: e.target.result, photoPreview: e.target.result }));
          setErrors(prev => ({ ...prev, photo: null }));
        };
        reader.readAsDataURL(file);
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Fetch available rooms
  const fetchRooms = async () => {
    try {
      setRoomsLoading(true);
      const result = await apiRequest(`${import.meta.env.VITE_API_URL || ''}/api/rooms?status=available`);
      setRooms(result.data.rooms || []);
      
      // Filter rooms that have available capacity
      const roomsWithSpace = (result.data.rooms || []).filter(room => 
        room.current_occupancy < room.capacity
      );
      setAvailableRooms(roomsWithSpace);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setRoomsLoading(false);
    }
  };

  // Generate bed options based on selected room
  const generateBedOptions = (roomData) => {
    if (!roomData) return [];
    
    const bedOptions = [];
    for (let i = 1; i <= roomData.capacity; i++) {
      // In a real application, you'd check which beds are occupied
      // For now, we'll assume all beds up to current_occupancy are taken
      const isOccupied = i <= (roomData.current_occupancy || 0);
      if (!isOccupied) {
        bedOptions.push({
          value: i.toString(),
          label: `Bed ${i}`
        });
      }
    }
    return bedOptions;
  };

  // Handle select changes
  const handleSelectChange = (name, value) => {
    if (name === 'room_number') {
      const room = availableRooms.find(r => r.room_number === value);
      setSelectedRoom(room);
      
      // Generate available beds for this room
      const bedOptions = generateBedOptions(room);
      setAvailableBeds(bedOptions);
      
      // Auto-fill some fields based on room selection
      if (room) {
        setFormData(prev => ({
          ...prev,
          [name]: value,
          block: room.floor ? `Floor ${room.floor}` : prev.block,
          bed_number: '' // Reset bed selection when room changes
        }));
      } else {
        setFormData(prev => ({ ...prev, [name]: value, bed_number: '' }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    setErrors(prev => ({ ...prev, [name]: null }));
  };

  // Load rooms on component mount
  useEffect(() => {
    fetchRooms();
  }, []);

  const validateForm = () => {
    let newErrors = {};

    // Personal Information
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.date_of_birth) newErrors.date_of_birth = 'Date of Birth is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.blood_group) newErrors.blood_group = 'Blood group is required';
    if (!formData.id_number.trim()) newErrors.id_number = 'ID Number is required';

    // Academic Information
    if (!formData.roll_number.trim()) newErrors.roll_number = 'Roll number is required';
    if (!formData.course.trim()) newErrors.course = 'Course is required';
    if (!formData.department.trim()) newErrors.department = 'Department is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.institution.trim()) newErrors.institution = 'Institution is required';

    // Contact Information
    if (!formData.mobile.trim()) newErrors.mobile = 'Mobile number is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email format is invalid';
    }
    if (!formData.permanent_address.trim()) newErrors.permanent_address = 'Permanent address is required';
    if (!formData.correspondence_address.trim()) newErrors.correspondence_address = 'Correspondence address is required';

    // Guardian/Emergency Contact
    if (!formData.guardian_name.trim()) newErrors.guardian_name = 'Guardian name is required';
    if (!formData.guardian_relationship.trim()) newErrors.guardian_relationship = 'Relationship is required';
    if (!formData.guardian_phone.trim()) newErrors.guardian_phone = 'Guardian phone is required';
    if (!formData.guardian_email.trim()) {
      newErrors.guardian_email = 'Guardian email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.guardian_email)) {
      newErrors.guardian_email = 'Guardian email format is invalid';
    }
    if (!formData.guardian_address.trim()) newErrors.guardian_address = 'Guardian address is required';

    // Hostel Details
    if (!formData.block.trim()) newErrors.block = 'Block is required';
    if (!formData.room_number.trim()) newErrors.room_number = 'Room number is required';
    if (!formData.bed_number.trim()) newErrors.bed_number = 'Bed number is required';
    if (!formData.check_in_date) newErrors.check_in_date = 'Check-in date is required';
    if (!formData.check_out_date) newErrors.check_out_date = 'Check-out date is required';

    // Declaration & Signatures
    if (!formData.declaration_student) newErrors.declaration_student = 'Student declaration is required';
    if (!formData.declaration_guardian) newErrors.declaration_guardian = 'Guardian declaration is required';
    if (!formData.declaration_warden) newErrors.declaration_warden = 'Warden declaration is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const submitData = { ...formData };
      // Remove photoPreview to reduce redundancy
      delete submitData.photoPreview;
      
      // Map frontend field names to backend expected field names
      submitData.student_id = submitData.id_number; // Backend expects student_id
      submitData.phone = submitData.mobile; // Backend expects phone
      submitData.address = submitData.permanent_address; // Map permanent address
      submitData.year_of_study = parseInt(submitData.year); // Backend expects number
      submitData.profile_image = submitData.photo; // Map photo field
      
      // Map emergency contact fields
      submitData.emergency_contact_name = submitData.guardian_name;
      submitData.emergency_contact_phone = submitData.guardian_phone;
      
      // Set room assignment fields - keep existing room assignment logic
      if (selectedRoom) {
        submitData.room = selectedRoom._id; // Set room ObjectId
        submitData.room_number = selectedRoom.room_number; // Keep room number
      }
      
      // Set status as active for backend compatibility
      submitData.status = 'active';
      
      // Clean up fields that aren't needed in backend (fields not in Student schema)
      delete submitData.id_number;
      delete submitData.mobile;
      delete submitData.permanent_address;
      delete submitData.correspondence_address; // Not in backend model
      delete submitData.year;
      delete submitData.photo;
      delete submitData.guardian_name;
      delete submitData.guardian_phone;
      delete submitData.guardian_email; // Not in backend model
      delete submitData.guardian_address; // Not in backend model
      delete submitData.guardian_relationship; // Not in backend model
      delete submitData.institution; // Not in backend model
      delete submitData.medical_conditions; // Not in backend model
      delete submitData.allergies; // Not in backend model
      delete submitData.medications; // Not in backend model
      delete submitData.doctor_contact; // Not in backend model
      delete submitData.declaration_student; // Not in backend model
      delete submitData.declaration_guardian; // Not in backend model
      delete submitData.declaration_warden; // Not in backend model
      
      // Fields we keep (these exist in the Student model):
      // - student_id (mapped from id_number)
      // - name
      // - email
      // - phone (mapped from mobile)
      // - date_of_birth
      // - gender
      // - address (mapped from permanent_address)
      // - emergency_contact_name (mapped from guardian_name)
      // - emergency_contact_phone (mapped from guardian_phone)
      // - course
      // - roll_number
      // - year_of_study (mapped and parsed from year)
      // - room (ObjectId reference)
      // - room_number
      // - bed_number
      // - block
      // - check_in_date
      // - check_out_date
      // - status
      // - profile_image (mapped from photo)
      
      // Create student with room assignment

      // Create student record - backend handles room occupancy update automatically
      const responseData = await apiRequest('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });
      
      console.log('Backend response after creating student:', responseData);
      
      // The backend automatically handles room occupancy updates,
      // so no need to manually update room occupancy here

      alert('Student registered successfully!');
      navigate('/students');
    } catch (error) {
      alert(`Registration failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Options for dropdowns - converted to proper format for Select component
  const genderOptions = [
    { value: '', label: 'Select gender' },
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];
  
  const bloodGroupOptions = [
    { value: '', label: 'Select blood group' },
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' }
  ];
  
  const yearOptions = [
    { value: '', label: 'Select year' },
    { value: '1', label: '1st Year' },
    { value: '2', label: '2nd Year' },
    { value: '3', label: '3rd Year' },
    { value: '4', label: '4th Year' },
    { value: '5', label: '5th Year' },
    { value: '6', label: '6th Year' }
  ];
  
  const roomTypeOptions = [
    { value: '', label: 'Select room type' },
    { value: 'single', label: 'Single' },
    { value: 'double', label: 'Double' },
    { value: 'triple', label: 'Triple' },
    { value: 'quad', label: 'Quad' }
  ];

  // Generate room number options from available rooms
  const roomNumberOptions = [
    { value: '', label: roomsLoading ? 'Loading rooms...' : 'Select room number' },
    ...availableRooms.map(room => ({
      value: room.room_number,
      label: `Room ${room.room_number} (${room.room_type}, Floor ${room.floor}) - ${room.capacity - room.current_occupancy} beds available`
    }))
  ];

  // Bed number options based on selected room
  const bedNumberOptions = [
    { value: '', label: selectedRoom ? 'Select bed number' : 'Select room first' },
    ...availableBeds
  ];

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/admin-dashboard' },
    { label: 'Students', path: '/students' },
    { label: 'Add New Student', path: '/add-new-student' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Breadcrumb items={breadcrumbItems} />
          
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Add New Student</h1>
              <p className="text-muted-foreground">Fill in the student details below</p>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Personal Information */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Full Name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    required
                    error={errors.name}
                  />
                  <Input
                    label="Date of Birth"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    required
                    error={errors.date_of_birth}
                  />
                  <Select
                    label="Gender"
                    name="gender"
                    options={genderOptions}
                    value={formData.gender}
                    onChange={(value) => handleSelectChange('gender', value)}
                    placeholder="Select gender"
                    required
                    error={errors.gender}
                  />
                  <Select
                    label="Blood Group"
                    name="blood_group"
                    options={bloodGroupOptions}
                    value={formData.blood_group}
                    onChange={(value) => handleSelectChange('blood_group', value)}
                    placeholder="Select blood group"
                    required
                    error={errors.blood_group}
                  />
                  <Input
                    label="ID Number"
                    name="id_number"
                    type="text"
                    value={formData.id_number}
                    onChange={handleInputChange}
                    placeholder="Enter ID number"
                    required
                    error={errors.id_number}
                  />
                  <div className="col-span-1 md:col-span-1">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">Photo Upload</label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById('photo').click()}
                        type="button"
                        className="w-32"
                      >
                        Choose File
                      </Button>
                      <input
                        id="photo"
                        name="photo"
                        type="file"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      {formData.photoPreview && (
                        <img src={formData.photoPreview} alt="Preview" className="h-16 w-16 rounded-md border object-cover" />
                      )}
                    </div>
                    {errors.photo && <p className="text-sm text-destructive mt-1">{errors.photo}</p>}
                  </div>
                </div>
              </section>

              {/* Academic Information */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Academic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Roll Number"
                    name="roll_number"
                    type="text"
                    value={formData.roll_number}
                    onChange={handleInputChange}
                    placeholder="Enter roll number"
                    required
                    error={errors.roll_number}
                  />
                  <Input
                    label="Course"
                    name="course"
                    type="text"
                    value={formData.course}
                    onChange={handleInputChange}
                    placeholder="Enter course"
                    required
                    error={errors.course}
                  />
                  <Input
                    label="Department"
                    name="department"
                    type="text"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="Enter department"
                    required
                    error={errors.department}
                  />
                  <Select
                    label="Year"
                    name="year"
                    options={yearOptions}
                    value={formData.year}
                    onChange={(value) => handleSelectChange('year', value)}
                    placeholder="Select year"
                    required
                    error={errors.year}
                  />
                  <div className="md:col-span-2">
                    <Input
                      label="Institution"
                      name="institution"
                      type="text"
                      value={formData.institution}
                      onChange={handleInputChange}
                      placeholder="Enter institution"
                      required
                      error={errors.institution}
                    />
                  </div>
                </div>
              </section>

              {/* Contact Information */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Mobile Number"
                    name="mobile"
                    type="tel"
                    value={formData.mobile}
                    onChange={handleInputChange}
                    placeholder="Enter mobile number"
                    required
                    error={errors.mobile}
                  />
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email"
                    required
                    error={errors.email}
                  />
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">
                      Permanent Address <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      name="permanent_address"
                      rows={3}
                      value={formData.permanent_address}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="Enter permanent address"
                    />
                    {errors.permanent_address && <p className="text-sm text-destructive mt-1">{errors.permanent_address}</p>}
                  </div>
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">
                      Correspondence Address <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      name="correspondence_address"
                      rows={3}
                      value={formData.correspondence_address}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="Enter correspondence address"
                    />
                    {errors.correspondence_address && <p className="text-sm text-destructive mt-1">{errors.correspondence_address}</p>}
                  </div>
                </div>
              </section>

              {/* Guardian/Emergency Contact */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Guardian / Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Guardian Name"
                    name="guardian_name"
                    type="text"
                    value={formData.guardian_name}
                    onChange={handleInputChange}
                    placeholder="Enter guardian name"
                    required
                    error={errors.guardian_name}
                  />
                  <Input
                    label="Relationship"
                    name="guardian_relationship"
                    type="text"
                    value={formData.guardian_relationship}
                    onChange={handleInputChange}
                    placeholder="Enter relationship"
                    required
                    error={errors.guardian_relationship}
                  />
                  <Input
                    label="Guardian Phone"
                    name="guardian_phone"
                    type="tel"
                    value={formData.guardian_phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    required
                    error={errors.guardian_phone}
                  />
                  <Input
                    label="Guardian Email"
                    name="guardian_email"
                    type="email"
                    value={formData.guardian_email}
                    onChange={handleInputChange}
                    placeholder="Enter email"
                    required
                    error={errors.guardian_email}
                  />
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">
                      Guardian Address <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      name="guardian_address"
                      rows={3}
                      value={formData.guardian_address}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="Enter guardian address"
                    />
                    {errors.guardian_address && <p className="text-sm text-destructive mt-1">{errors.guardian_address}</p>}
                  </div>
                </div>
              </section>

              {/* Hostel Details */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Hostel Details</h3>
                <div className="space-y-4">
                  {/* First row: Block, Room Number, Bed Number */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Block"
                      name="block"
                      type="text"
                      value={formData.block}
                      onChange={handleInputChange}
                      placeholder="Enter block"
                      required
                      error={errors.block}
                    />
                    <Select
                      label="Room Number"
                      name="room_number"
                      options={roomNumberOptions}
                      value={formData.room_number}
                      onChange={(value) => handleSelectChange('room_number', value)}
                      placeholder="Select room number"
                      required
                      error={errors.room_number}
                      disabled={roomsLoading}
                    />
                    <Select
                      label="Bed Number"
                      name="bed_number"
                      options={bedNumberOptions}
                      value={formData.bed_number}
                      onChange={(value) => handleSelectChange('bed_number', value)}
                      placeholder="Select bed number"
                      required
                      error={errors.bed_number}
                      disabled={!selectedRoom}
                    />
                  </div>
                  
                  {/* Second row: Check-in Date, Check-out Date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Check-in Date"
                      name="check_in_date"
                      type="date"
                      value={formData.check_in_date}
                      onChange={handleInputChange}
                      required
                      error={errors.check_in_date}
                    />
                    <Input
                      label="Check-out Date"
                      name="check_out_date"
                      type="date"
                      value={formData.check_out_date}
                      onChange={handleInputChange}
                      required
                      error={errors.check_out_date}
                    />
                  </div>
                </div>
              </section>

              {/* Health & Safety Information */}
              <section className="pb-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Health & Safety Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">Medical Conditions</label>
                    <textarea
                      name="medical_conditions"
                      rows={3}
                      value={formData.medical_conditions}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="List any medical conditions"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">Allergies</label>
                    <textarea
                      name="allergies"
                      rows={3}
                      value={formData.allergies}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="List any allergies"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block text-foreground">Medications</label>
                    <textarea
                      name="medications"
                      rows={3}
                      value={formData.medications}
                      onChange={handleInputChange}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      placeholder="List any medications"
                    />
                  </div>
                  <Input
                    label="Doctor Contact"
                    name="doctor_contact"
                    type="text"
                    value={formData.doctor_contact}
                    onChange={handleInputChange}
                    placeholder="Enter doctor's contact"
                  />
                </div>
              </section>

              {/* Declaration & Signatures */}
              <section>
                <h3 className="text-lg font-semibold mb-4 text-foreground">Declaration & Signatures</h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="declaration_student"
                      name="declaration_student"
                      checked={formData.declaration_student}
                      onChange={handleInputChange}
                      className="h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    />
                    <label
                      htmlFor="declaration_student"
                      className={`text-sm leading-5 ${errors.declaration_student ? 'text-destructive' : 'text-foreground'}`}
                    >
                      I, the student, hereby declare that all information provided above is true and correct.
                    </label>
                  </div>
                  {errors.declaration_student && <p className="text-sm text-destructive">{errors.declaration_student}</p>}

                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="declaration_guardian"
                      name="declaration_guardian"
                      checked={formData.declaration_guardian}
                      onChange={handleInputChange}
                      className="h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    />
                    <label
                      htmlFor="declaration_guardian"
                      className={`text-sm leading-5 ${errors.declaration_guardian ? 'text-destructive' : 'text-foreground'}`}
                    >
                      I, the guardian, hereby declare that I take responsibility for the student during their stay.
                    </label>
                  </div>
                  {errors.declaration_guardian && <p className="text-sm text-destructive">{errors.declaration_guardian}</p>}

                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="declaration_warden"
                      name="declaration_warden"
                      checked={formData.declaration_warden}
                      onChange={handleInputChange}
                      className="h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    />
                    <label
                      htmlFor="declaration_warden"
                      className={`text-sm leading-5 ${errors.declaration_warden ? 'text-destructive' : 'text-foreground'}`}
                    >
                      I, the warden, hereby acknowledge and approve this student registration.
                    </label>
                  </div>
                  {errors.declaration_warden && <p className="text-sm text-destructive">{errors.declaration_warden}</p>}
                </div>
              </section>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/students')}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  iconName={loading ? "Loader2" : "UserPlus"}
                  iconPosition="left"
                  className={loading ? "animate-spin" : ""}
                >
                  {loading ? 'Registering...' : 'Register Student'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentRegistration;
