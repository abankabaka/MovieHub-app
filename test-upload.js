const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

async function testUpload() {
  try {
    console.log("1. Logging in...");
    const loginRes = await axios.post('http://127.0.0.1:3001/auth/login', {
      email: 'admin@moviehub.com',
      password: 'admin123'
    });
    const token = loginRes.data.token;
    console.log("Token obtained.");

    const api = axios.create({
      baseURL: 'http://127.0.0.1:3001',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    // Create a dummy video file
    fs.writeFileSync('dummy.mp4', 'dummy video content');

    console.log("2. Uploading video...");
    const formData = new FormData();
    formData.append('file', fs.createReadStream('dummy.mp4'));

    const uploadRes = await api.post('/upload/video', formData, {
      headers: formData.getHeaders()
    });

    console.log("Upload Success:", uploadRes.data);

    console.log("3. Creating movie...");
    const movieRes = await api.post('/movies', {
        title: "Test Movie",
        description: "Test description",
        year: 2024,
        rating: 8.5,
        duration: 120,
        categoryId: "1", // we might need a real category id
        genre: ["Action"],
        language: "English",
        country: "USA",
        isTrending: false,
        isFeatured: false,
        videoUrl: uploadRes.data.url,
        thumbnail: "http://example.com/thumb.jpg",
        backdrop: "http://example.com/back.jpg",
    });
    console.log("Movie Created:", movieRes.data);

  } catch (err) {
    if (err.response) {
      console.error("Error Status:", err.response.status);
      console.error("Error Data:", err.response.data);
    } else {
      console.error("Error:", err.message);
    }
  }
}

testUpload();
