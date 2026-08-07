import http from 'http';

function postJson(url, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const parsedUrl = new URL(url);

    const req = http.request({
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || 80,
      path: parsedUrl.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', err => reject(err));
    req.write(postData);
    req.end();
  });
}

async function runTest() {
  console.log("Testing /api/recommend with India coordinates...");

  const payload = {
    userProfile: {
      name: "Foodie",
      lat: 28.6315, // New Delhi, India
      lng: 77.2167,
      locationName: "Connaught Place, New Delhi, India"
    },
    quizAnswers: [
      { questionNumber: 1, category: "Mood", selectedLabel: "Comfort & Indulgent Meals", selectedVal: "comfort_food" },
      { questionNumber: 2, category: "Cuisine", selectedLabel: "North Indian Curries & Biryani", selectedVal: "indian_spiced" }
    ]
  };

  try {
    const res = await postJson('http://localhost:5000/api/recommend', payload);
    console.log("API Status Code:", res.status);
    console.log("Success:", !!res.data?.matchedRestaurants);
    console.log("Total Real Places Found Live:", res.data?.matchedRestaurants?.length || 0);
    console.log("AI Reasoning Summary:", res.data?.aiReasoning);
    console.log("Top Matches:", JSON.stringify(res.data?.matchedRestaurants?.slice(0, 2), null, 2));
  } catch (err) {
    console.error("Test failed:", err.message);
  }
}

runTest();
