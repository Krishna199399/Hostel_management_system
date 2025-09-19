const axios = require('axios');

async function testAvailableRooms() {
  try {
    // Test the /api/rooms/available endpoint
    console.log('Testing /api/rooms/available endpoint...');
    
    const response = await axios.get('http://localhost:5002/api/rooms/available', {
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3OWY1MDkxNDY1NGJkNjBhZGY2YmY4ZSIsImVtYWlsIjoiYWRtaW5AaG9zdGVsbWFuYWdlci5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3MzgyNzEzNjksImV4cCI6MTczODM1Nzc2OX0.Vxb4v3J2KHyc5X3_4XYvEGpx1fk_LkJGt8pM3qXz2qw',
        'Content-Type': 'application/json'
      }
    });

    console.log('Response Status:', response.status);
    console.log('Available Rooms Data:');
    console.log(JSON.stringify(response.data, null, 2));

  } catch (error) {
    console.error('Error testing available rooms:', error.response?.data || error.message);
  }

  try {
    // Test the general /api/rooms endpoint with status=available filter
    console.log('\n\nTesting /api/rooms?status=available endpoint...');
    
    const response2 = await axios.get('http://localhost:5002/api/rooms?status=available', {
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY3OWY1MDkxNDY1NGJkNjBhZGY2YmY4ZSIsImVtYWlsIjoiYWRtaW5AaG9zdGVsbWFuYWdlci5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3MzgyNzEzNjksImV4cCI6MTczODM1Nzc2OX0.Vxb4v3J2KHyc5X3_4XYvEGpx1fk_LkJGt8pM3qXz2qw',
        'Content-Type': 'application/json'
      }
    });

    console.log('Response Status:', response2.status);
    console.log('General Rooms Data:');
    console.log(JSON.stringify(response2.data, null, 2));

  } catch (error) {
    console.error('Error testing general rooms:', error.response?.data || error.message);
  }
}

testAvailableRooms();
