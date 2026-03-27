const axios = require('axios');

async function testApi() {
  try {
    const email = `testuser${Date.now()}@example.com`;
    // 1. Register
    const regRes = await axios.post('http://localhost:5001/api/auth/register', {
      name: 'Test Donor',
      email: email,
      password: 'password123',
      role: 'donor'
    });
    const token = regRes.data.token;
    console.log("Registered successfully");

    // 2. Post Donation
    const donRes = await axios.post('http://localhost:5001/api/donations', {
      title: "10 Bags of Rice",
      quantity: "10",
      expiresIn: "Today 6PM",
      dietaryTags: ["Vegetarian"]
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log("Donation posted successfully:", donRes.data);
  } catch (err) {
    if (err.response) {
      console.error("API Error Response:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }
  }
}

testApi();
