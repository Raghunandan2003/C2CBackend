const http = require('http');

const postData = JSON.stringify({
  name: 'Test Student MongoDB Atlas',
  phone: '7975841161',
  email: 'atlas.test@c2cnexora.com',
  course: 'Java Full Stack Development',
  message: 'Automated verification test pushing live data to cloud database cluster.'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/enroll',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Sending test POST request to Express backend...');
const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log(`Status Code: ${res.statusCode}`);
    console.log('Response Body:');
    try {
      const parsed = JSON.parse(body);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (res.statusCode === 201 && parsed.success) {
        console.log('\n✓ VERIFICATION SUCCESSFUL: Form data successfully saved to MongoDB!');
        process.exit(0);
      } else {
        console.error('\n❌ VERIFICATION FAILED: Unexpected response status or payload.');
        process.exit(1);
      }
    } catch (e) {
      console.error('Failed to parse response body:', e.message);
      process.exit(1);
    }
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
  process.exit(1);
});

req.write(postData);
req.end();
