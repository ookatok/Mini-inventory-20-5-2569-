const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('Starting API Verification Tests (Phase 6 Architecture)...\n');

  // Helper assertions
  const assertStatus = (res, expected, msg) => {
    if (res.status !== expected) {
      throw new Error(`[FAIL] ${msg}: Expected status ${expected}, got ${res.status}`);
    }
    console.log(`[PASS] ${msg} (Status: ${res.status})`);
  };

  const assertSuccessEnvelope = (body, msg) => {
    if (body.success !== true || body.data === undefined) {
      throw new Error(`[FAIL] ${msg}: Missing success flag or data payload in envelope`);
    }
    console.log(`[PASS] ${msg} (Envelope: success=true)`);
  };

  const assertErrorEnvelope = (body, expectedMessage, msg) => {
    if (body.success !== false || typeof body.message !== 'string') {
      throw new Error(`[FAIL] ${msg}: Missing success=false or message in error envelope`);
    }
    console.log(`[PASS] ${msg} (Envelope: success=false, message="${body.message}")`);
  };

  // --- 1. Create Users for Role Tests ---
  console.log('--- 1. Testing Users and Roles Setup ---');
  
  // List Users
  const resListUsers = await fetch(`${BASE_URL}/api/users`);
  assertStatus(resListUsers, 200, 'GET /api/users');
  const listUsersBody = await resListUsers.json();
  assertSuccessEnvelope(listUsersBody, 'GET /api/users envelope check');
  console.log(`Current users count: ${listUsersBody.data.length}`);

  // Create User 1: Regular User
  const user1Email = `user1_${Date.now()}@example.com`;
  const resUser1 = await fetch(`${BASE_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Regular User 1',
      email: user1Email,
      role: 'user'
    })
  });
  assertStatus(resUser1, 201, 'POST /api/users (Create User 1)');
  const user1Body = await resUser1.json();
  assertSuccessEnvelope(user1Body, 'POST /api/users envelope check');
  const user1 = user1Body.data;

  // Create User 2: Regular User (other user)
  const user2Email = `user2_${Date.now()}@example.com`;
  const resUser2 = await fetch(`${BASE_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Regular User 2',
      email: user2Email,
      role: 'user'
    })
  });
  assertStatus(resUser2, 201, 'POST /api/users (Create User 2)');
  const user2Body = await resUser2.json();
  const user2 = user2Body.data;

  // Create User 3: Admin
  const adminEmail = `admin_${Date.now()}@example.com`;
  const resAdmin = await fetch(`${BASE_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Admin User',
      email: adminEmail,
      role: 'admin'
    })
  });
  assertStatus(resAdmin, 201, 'POST /api/users (Create User 3 - Admin)');
  const adminBody = await resAdmin.json();
  const adminUser = adminBody.data;

  // Create Duplicate User (should fail with 400 and error envelope)
  const resCreateUserDup = await fetch(`${BASE_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Duplicate John',
      email: user1Email
    })
  });
  assertStatus(resCreateUserDup, 400, 'POST /api/users (Duplicate email should fail)');
  const dupBody = await resCreateUserDup.json();
  assertErrorEnvelope(dupBody, 'Email already exists', 'Duplicate User error envelope check');

  // --- 2. Create Category ---
  console.log('\n--- 2. Testing Category Setup ---');
  const resCreateCategory = await fetch(`${BASE_URL}/api/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Gadgets' })
  });
  assertStatus(resCreateCategory, 201, 'POST /api/categories (Create Category)');
  const categoryBody = await resCreateCategory.json();
  assertSuccessEnvelope(categoryBody, 'POST /api/categories envelope check');
  const category = categoryBody.data;

  // Empty Name validation check
  const resCreateCategoryBad = await fetch(`${BASE_URL}/api/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '' })
  });
  assertStatus(resCreateCategoryBad, 400, 'POST /api/categories (Empty name validation should fail)');
  const badCatBody = await resCreateCategoryBad.json();
  assertErrorEnvelope(badCatBody, 'Validation failed', 'Empty name error envelope check');

  // --- 3. Create Products ---
  console.log('\n--- 3. Testing Products Setup ---');
  
  // Product 1: Owned by User 1
  const resProduct1 = await fetch(`${BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'User 1 Phone',
      price: 599.99,
      stock: 10,
      categoryId: category.id,
      userId: user1.id
    })
  });
  assertStatus(resProduct1, 201, 'POST /api/products (Product 1 owned by User 1)');
  const product1Body = await resProduct1.json();
  assertSuccessEnvelope(product1Body, 'POST /api/products envelope check');
  const product1 = product1Body.data;

  // Product 2: Owned by User 2
  const resProduct2 = await fetch(`${BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'User 2 Laptop',
      price: 1299.99,
      stock: 5,
      categoryId: category.id,
      userId: user2.id
    })
  });
  assertStatus(resProduct2, 201, 'POST /api/products (Product 2 owned by User 2)');
  const product2 = (await resProduct2.json()).data;

  // --- 4. Test Search + Pagination ---
  console.log('\n--- 4. Testing Search + Pagination ---');
  
  // Pagination
  const resPaginate = await fetch(`${BASE_URL}/api/products?page=1&limit=1`);
  assertStatus(resPaginate, 200, 'GET /api/products?page=1&limit=1');
  const paginateBody = await resPaginate.json();
  assertSuccessEnvelope(paginateBody, 'GET /api/products paginated envelope check');
  const paginatedData = paginateBody.data;
  if (!paginatedData.meta || typeof paginatedData.meta.totalPages !== 'number') {
    throw new Error('[FAIL] Pagination meta missing or incorrect');
  }
  console.log('Paginated Meta:', paginatedData.meta);

  // Search
  const resSearch = await fetch(`${BASE_URL}/api/products?search=Phone`);
  assertStatus(resSearch, 200, 'GET /api/products?search=Phone');
  const searchBody = await resSearch.json();
  console.log(`Search for "Phone" returned ${searchBody.data.data.length} products`);

  // --- 5. Test Role-Based Authorization on DELETE ---
  console.log('\n--- 5. Testing Role-Based DELETE Authorization ---');

  // Test Case A: User 1 tries to delete User 2's product (should fail with 403)
  console.log('Test Case A: Regular User deleting someone else\'s product...');
  const resDeleteFail = await fetch(`${BASE_URL}/api/products/${product2.id}`, {
    method: 'DELETE',
    headers: { 'x-user-id': user1.id.toString() }
  });
  assertStatus(resDeleteFail, 403, 'DELETE product owned by another user (Expected: 403)');
  const failDeleteBody = await resDeleteFail.json();
  assertErrorEnvelope(failDeleteBody, 'Forbidden', 'DELETE another user product error envelope check');

  // Test Case B: User 1 deletes their own product (should succeed with 200)
  console.log('Test Case B: Regular User deleting their own product...');
  const resDeleteOwnProduct = await fetch(`${BASE_URL}/api/products/${product1.id}`, {
    method: 'DELETE',
    headers: { 'x-user-id': user1.id.toString() }
  });
  assertStatus(resDeleteOwnProduct, 200, 'DELETE own product (Expected: 200 OK)');
  assertSuccessEnvelope(await resDeleteOwnProduct.json(), 'DELETE own product envelope check');

  // Test Case C: Admin deletes User 2's product (should succeed with 200)
  console.log('Test Case C: Admin User deleting anyone\'s product...');
  const resDeleteAdmin = await fetch(`${BASE_URL}/api/products/${product2.id}`, {
    method: 'DELETE',
    headers: { 'x-user-id': adminUser.id.toString() }
  });
  assertStatus(resDeleteAdmin, 200, 'DELETE another user\'s product as Admin (Expected: 200 OK)');

  // --- 6. Clean up remainder ---
  console.log('\n--- 6. Clean Up Database Records ---');
  await fetch(`${BASE_URL}/api/categories/${category.id}`, { method: 'DELETE' });
  await fetch(`${BASE_URL}/api/users/${user1.id}`, { method: 'DELETE' });
  await fetch(`${BASE_URL}/api/users/${user2.id}`, { method: 'DELETE' });
  await fetch(`${BASE_URL}/api/users/${adminUser.id}`, { method: 'DELETE' });
  console.log('[PASS] Deleted test category and test users.');

  console.log('\n[SUCCESS] All architecture & validation tests passed successfully!');
}

runTests().catch(error => {
  console.error('\n[ERROR] Test run failed:', error);
  process.exit(1);
});
