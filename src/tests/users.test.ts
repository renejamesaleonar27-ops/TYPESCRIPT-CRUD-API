import http from 'http';

const BASE_URL = 'http://localhost:4000';

function makeRequest(method: string, path: string, body?: any): Promise<{ statusCode: number; data: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options: http.RequestOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = data ? JSON.parse(data) : null;
          resolve({
            statusCode: res.statusCode || 500,
            data: parsedData,
          });
        } catch (e) {
          reject(new Error(`Failed to parse response: ${data}`));
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function runTests() {
  console.log('🧪 Running API Tests...\n');

  try {
    // Test 1: Create a User
    console.log('Test 1: Create a User (POST /users)');
    const createResult = await makeRequest('POST', '/users', {
      title: 'Mr',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      password: 'secret123',
      confirmPassword: 'secret123',
      role: 'User',
    });
    console.log(`Status: ${createResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(createResult.data, null, 2)}\n`);

    // Get the user ID from the created user
    const usersResult = await makeRequest('GET', '/users');
    const userId = usersResult.data[0]?.id;
    if (!userId) {
      console.error('❌ No user found to test with');
      return;
    }

    // Test 2: Get All Users
    console.log('Test 2: Get All Users (GET /users)');
    const getAllResult = await makeRequest('GET', '/users');
    console.log(`Status: ${getAllResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(getAllResult.data, null, 2)}\n`);

    // Test 3: Get User by ID
    console.log(`Test 3: Get User by ID (GET /users/${userId})`);
    const getByIdResult = await makeRequest('GET', `/users/${userId}`);
    console.log(`Status: ${getByIdResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(getByIdResult.data, null, 2)}\n`);

    // Test 4: Update User
    console.log(`Test 4: Update User (PUT /users/${userId})`);
    const updateResult = await makeRequest('PUT', `/users/${userId}`, {
      firstName: 'Janet',
      password: 'newsecret456',
      confirmPassword: 'newsecret456',
    });
    console.log(`Status: ${updateResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(updateResult.data, null, 2)}\n`);

    // Test 5: Delete User
    console.log(`Test 5: Delete User (DELETE /users/${userId})`);
    const deleteResult = await makeRequest('DELETE', `/users/${userId}`);
    console.log(`Status: ${deleteResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(deleteResult.data, null, 2)}\n`);

    // Test 6: Validation Error
    console.log('Test 6: Validation Error (POST /users with missing fields)');
    const validationResult = await makeRequest('POST', '/users', {
      firstName: 'Bob',
    });
    console.log(`Status: ${validationResult.statusCode}`);
    console.log(`Response: ${JSON.stringify(validationResult.data, null, 2)}\n`);

    console.log('✅ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

runTests();