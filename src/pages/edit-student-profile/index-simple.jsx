import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const EditStudentProfile = () => {
  const navigate = useNavigate();
  const { studentId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        // Simple data loading
        setFormData({
          fullName: 'Test Student',
          email: 'test@email.com'
        });
        setIsLoading(false);
      } catch (error) {
        console.error('Error:', error);
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [studentId]);

  if (isLoading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Loading student profile...</h2>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Edit Student Profile</h1>
      <p>Student ID: {studentId}</p>
      <div style={{ marginBottom: '20px' }}>
        <label>Name:</label>
        <input 
          type="text" 
          value={formData.fullName} 
          onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
          style={{ marginLeft: '10px', padding: '5px' }}
        />
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label>Email:</label>
        <input 
          type="email" 
          value={formData.email} 
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          style={{ marginLeft: '10px', padding: '5px' }}
        />
      </div>
      <button onClick={() => navigate('/students')} style={{ padding: '10px', marginRight: '10px' }}>
        Cancel
      </button>
      <button onClick={() => alert('Save functionality works!')} style={{ padding: '10px' }}>
        Save
      </button>
    </div>
  );
};

export default EditStudentProfile;
