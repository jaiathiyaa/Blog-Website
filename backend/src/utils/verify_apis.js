import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';
const uniqueId = Date.now();

const authorData = {
  name: 'Test Author',
  email: `author-${uniqueId}@test.com`,
  password: 'password123',
  role: 'Author'
};

const readerData = {
  name: 'Test Reader',
  email: `reader-${uniqueId}@test.com`,
  password: 'password123',
  role: 'Reader'
};

const blogPayload = {
  title: `Highly Scalable MERN Stack Blog Architecture ${uniqueId}`,
  content: 'This blog post describes the MVC-Service-Repository pattern with caching layers like Redis to handle 200+ concurrent requests.',
  category: 'Software Engineering',
  tags: ['MERN', 'Node', 'Redis', 'Scale'],
  status: 'Published'
};

async function run() {
  console.log('🚀 Starting end-to-end MERN Blog API verification tests...\n');

  try {
    // 1. Register Author
    console.log('➡️ Registering Author...');
    const registerAuthorRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authorData)
    });
    const registerAuthorJson = await registerAuthorRes.json();
    assert.strictEqual(registerAuthorRes.status, 201, `Failed to register author: ${JSON.stringify(registerAuthorJson)}`);
    console.log('✅ Author registered successfully.');

    // 2. Register Reader
    console.log('➡️ Registering Reader...');
    const registerReaderRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(readerData)
    });
    const registerReaderJson = await registerReaderRes.json();
    assert.strictEqual(registerReaderRes.status, 201, `Failed to register reader: ${JSON.stringify(registerReaderJson)}`);
    console.log('✅ Reader registered successfully.');

    // 3. Login Author
    console.log('➡️ Logging in Author...');
    const loginAuthorRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: authorData.email, password: authorData.password })
    });
    const loginAuthorJson = await loginAuthorRes.json();
    assert.strictEqual(loginAuthorRes.status, 200, `Failed to log in author: ${JSON.stringify(loginAuthorJson)}`);
    const authorToken = loginAuthorJson.data.accessToken;
    const authorId = loginAuthorJson.data.user.id;
    assert.ok(authorToken, 'Author access token is missing');
    console.log('✅ Author logged in successfully. Token received.');

    // 4. Login Reader
    console.log('➡️ Logging in Reader...');
    const loginReaderRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: readerData.email, password: readerData.password })
    });
    const loginReaderJson = await loginReaderRes.json();
    assert.strictEqual(loginReaderRes.status, 200, `Failed to log in reader: ${JSON.stringify(loginReaderJson)}`);
    const readerToken = loginReaderJson.data.accessToken;
    const readerId = loginReaderJson.data.user.id;
    assert.ok(readerToken, 'Reader access token is missing');
    console.log('✅ Reader logged in successfully. Token received.');

    // 5. Create Blog Post
    console.log('➡️ Creating Blog Post as Author...');
    const createBlogRes = await fetch(`${BASE_URL}/blogs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authorToken}`
      },
      body: JSON.stringify(blogPayload)
    });
    const createBlogJson = await createBlogRes.json();
    assert.strictEqual(createBlogRes.status, 201, `Failed to create blog: ${JSON.stringify(createBlogJson)}`);
    const blog = createBlogJson.data;
    assert.ok(blog.slug, 'Blog slug is missing');
    const blogId = blog._id;
    console.log(`✅ Blog post created successfully. Slug: ${blog.slug}`);

    // 6. Reader follows Author
    console.log('➡️ Reader follows Author...');
    const followRes = await fetch(`${BASE_URL}/blogs/author/${authorId}/follow`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${readerToken}` }
    });
    const followJson = await followRes.json();
    assert.strictEqual(followRes.status, 200, `Follow failed: ${JSON.stringify(followJson)}`);
    assert.strictEqual(followJson.action, 'followed');
    console.log('✅ Reader followed Author successfully.');

    // 7. Get Blog by Slug (Cache Miss + Setup Cache)
    console.log('➡️ Getting Blog by Slug (First retrieval - Expecting Cache Miss)...');
    const t0 = performance.now();
    const getBlogMissRes = await fetch(`${BASE_URL}/blogs/${blog.slug}`);
    const getBlogMissJson = await getBlogMissRes.json();
    const t1 = performance.now();
    assert.strictEqual(getBlogMissRes.status, 200, `Failed to get blog: ${JSON.stringify(getBlogMissJson)}`);
    const missTime = t1 - t0;
    console.log(`✅ Blog retrieved (Cache Miss) in ${missTime.toFixed(2)}ms.`);

    // Wait a brief moment to ensure cache is set in Redis
    await new Promise(resolve => setTimeout(resolve, 100));

    // 8. Get Blog by Slug (Second retrieval - Expecting Cache Hit)
    console.log('➡️ Getting Blog by Slug again (Expecting Cache Hit)...');
    const t2 = performance.now();
    const getBlogHitRes = await fetch(`${BASE_URL}/blogs/${blog.slug}`);
    const getBlogHitJson = await getBlogHitRes.json();
    const t3 = performance.now();
    assert.strictEqual(getBlogHitRes.status, 200, `Failed to get blog again: ${JSON.stringify(getBlogHitJson)}`);
    const hitTime = t3 - t2;
    console.log(`✅ Blog retrieved (Cache Hit) in ${hitTime.toFixed(2)}ms.`);
    assert.ok(hitTime <= missTime, 'Cache hit should be faster than cache miss');

    // 9. Reader Likes Blog
    console.log('➡️ Reader likes Blog...');
    const likeRes = await fetch(`${BASE_URL}/blogs/${blogId}/like`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${readerToken}` }
    });
    const likeJson = await likeRes.json();
    assert.strictEqual(likeRes.status, 200, `Like failed: ${JSON.stringify(likeJson)}`);
    assert.strictEqual(likeJson.action, 'liked');
    console.log('✅ Blog liked successfully.');

    // 10. Reader Bookmarks Blog
    console.log('➡️ Reader bookmarks Blog...');
    const bookmarkRes = await fetch(`${BASE_URL}/blogs/${blogId}/bookmark`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${readerToken}` }
    });
    const bookmarkJson = await bookmarkRes.json();
    assert.strictEqual(bookmarkRes.status, 200, `Bookmark failed: ${JSON.stringify(bookmarkJson)}`);
    assert.strictEqual(bookmarkJson.action, 'bookmarked');
    console.log('✅ Blog bookmarked successfully.');

    // 11. Add Comment
    console.log('➡️ Reader adds Comment to Blog...');
    const commentPayload = { blogId, content: 'Excellent explanation of the service-repository pattern!' };
    const commentRes = await fetch(`${BASE_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${readerToken}`
      },
      body: JSON.stringify(commentPayload)
    });
    const commentJson = await commentRes.json();
    assert.strictEqual(commentRes.status, 201, `Add comment failed: ${JSON.stringify(commentJson)}`);
    const commentId = commentJson.data._id;
    console.log('✅ Comment added successfully.');

    // 12. Get Comments
    console.log('➡️ Fetching Comments...');
    const getCommentsRes = await fetch(`${BASE_URL}/comments/${blogId}`);
    const getCommentsJson = await getCommentsRes.json();
    assert.strictEqual(getCommentsRes.status, 200, `Get comments failed: ${JSON.stringify(getCommentsJson)}`);
    assert.ok(getCommentsJson.data.length > 0, 'No comments found');
    console.log(`✅ Comments fetched: ${getCommentsJson.data.length} comment(s) found.`);

    // 13. Fetch Notifications for Author (should have follow, like, and comment notifications)
    console.log('➡️ Fetching notifications for Author...');
    const notificationRes = await fetch(`${BASE_URL}/notifications`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${authorToken}` }
    });
    const notificationJson = await notificationRes.json();
    assert.strictEqual(notificationRes.status, 200, `Get notifications failed: ${JSON.stringify(notificationJson)}`);
    console.log(`✅ Notifications count: ${notificationJson.data.length}. Unread: ${notificationJson.unreadCount}`);

    // 14. Fetch Analytics for Author
    console.log('➡️ Fetching Analytics as Author...');
    const analyticsRes = await fetch(`${BASE_URL}/analytics/dashboard`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${authorToken}` }
    });
    const analyticsJson = await analyticsRes.json();
    assert.strictEqual(analyticsRes.status, 200, `Get analytics failed: ${JSON.stringify(analyticsJson)}`);
    assert.ok(analyticsJson.data.engagementMetrics, 'Engagement metrics missing in analytics');
    console.log('✅ Author analytics successfully retrieved.');

    console.log('\n🌟 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🌟');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ INTEGRATION TEST FAILED:', err);
    process.exit(1);
  }
}

run();
