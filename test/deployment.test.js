const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdtemp, rm } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { after, before, test } = require('node:test');

let server;
let baseUrl;
let dataDirectory;
let output = '';

before(async () => {
  dataDirectory = await mkdtemp(path.join(os.tmpdir(), 'animo-deployment-test-'));
  const port = 18000 + Math.floor(Math.random() * 20000);
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['-r', path.resolve(__dirname, '..', 'test-support', 'mock-firebase.js'), 'backend/server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: {
      ...process.env,
      ANIMO_DATA_DIR: dataDirectory,
      ANIMO_ADMIN_USERNAME: 'testadmin',
      ANIMO_ADMIN_PASSWORD: 'local-only-test-password-123',
      FIREBASE_API_KEY: 'test-firebase-api-key',
      FIREBASE_AUTH_DOMAIN: 'test-firebase-project.firebaseapp.com',
      FIREBASE_PROJECT_ID: 'test-firebase-project',
      FIREBASE_APP_ID: '1:1234567890:web:test',
      NODE_ENV: 'test',
      TURSO_DATABASE_URL: '',
      TURSO_AUTH_TOKEN: '',
      VERCEL: '',
      HOST: '127.0.0.1',
      PORT: String(port)
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  server.stdout.on('data', (chunk) => { output += chunk; });
  server.stderr.on('data', (chunk) => { output += chunk; });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Test server exited unexpectedly:\n${output}`);
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Test server did not start:\n${output}`);
});

after(async () => {
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  if (dataDirectory) await rm(dataDirectory, { recursive: true, force: true });
});

async function request(url, method = 'GET', body, cookie) {
  const headers = { origin: baseUrl };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  const response = await fetch(`${baseUrl}${url}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'manual'
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  let data;
  try {
    data = JSON.parse(bytes.toString());
  } catch {
    data = bytes;
  }
  return { response, data };
}

async function verifyContact(contact) {
  const sent = await request('/api/auth/otp/send', 'POST', {
    contact,
    privacyNoticeAccepted: true,
    privacyNoticeVersion: '2026-12-04'
  });
  assert.equal(sent.response.status, 200);
  const verified = await request('/api/auth/otp/verify', 'POST', {
    challengeId: sent.data.challengeId,
    firebaseIdToken: createFirebaseIdToken(sent.data.contact)
  });
  assert.equal(verified.response.status, 200);
  return sent.data.challengeId;
}

function createFirebaseIdToken(contact, { emailVerified = true, provider = 'password' } = {}) {
  const claims = {
    aud: 'test-firebase-project',
    iss: 'https://securetoken.google.com/test-firebase-project',
    sub: `test-user-${Buffer.from(contact).toString('hex').slice(0, 20)}`,
    auth_time: Math.floor(Date.now() / 1000),
    firebase: { sign_in_provider: provider }
  };
  if (contact.includes('@')) {
    claims.email = contact.toLowerCase();
    claims.email_verified = emailVerified;
  } else {
    const compact = contact.replace(/[\s()-]/g, '');
    claims.phone_number = compact.startsWith('09') ? `+63${compact.slice(1)}` : compact;
  }
  return `test.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`;
}

async function loginAsAdmin() {
  const result = await request('/api/auth/login', 'POST', {
    username: 'testadmin',
    password: 'local-only-test-password-123',
    accountType: 'admin'
  });
  assert.equal(result.response.status, 200);
  return result.response.headers.get('set-cookie').split(';')[0];
}

test('public site, buyer account, uploads, orders, reviews, and admin catalog', async () => {
  const root = await request('/');
  assert.equal(root.response.status, 302);
  assert.equal(root.response.headers.get('location'), '/pages/home/home.html');
  const home = await request('/pages/home/home.html');
  assert.equal(home.response.status, 200);
  for (const pathname of [
    '/pages/cart/cart.html',
    '/pages/checkout/checkout.html',
    '/pages/profile/profile.html',
    '/pages/chat/chat.html',
    '/pages/farmer-dashboard/farmer-dashboard.html'
  ]) {
    const protectedPage = await request(pathname);
    assert.equal(protectedPage.response.status, 302, `${pathname} should require a session`);
    assert.match(protectedPage.response.headers.get('location'), /^\/pages\/login\/login\.html\?next=/);
  }

  const catalog = await request('/api/catalog');
  assert.equal(catalog.response.status, 200);
  assert.ok(catalog.data.products.length >= 100);

  const firebaseConfig = await request('/api/auth/firebase-config');
  assert.equal(firebaseConfig.response.status, 200);
  assert.equal(firebaseConfig.data.firebaseConfig.projectId, 'test-firebase-project');

  const contact = `buyer-${Date.now()}@example.test`;
  const challengeId = await verifyContact(contact);
  const registered = await request('/api/auth/register', 'POST', {
    accountType: 'customer',
    username: `buyer${Date.now()}`,
    displayName: 'Test Buyer',
    contact,
    password: 'test-password-123',
    termsAccepted: true,
    termsVersion: '2026-12-04',
    privacyNoticeAccepted: true,
    privacyNoticeVersion: '2026-12-04',
    otpChallengeId: challengeId,
    profilePicture: ''
  });
  assert.equal(registered.response.status, 201);
  const buyerCookie = registered.response.headers.get('set-cookie').split(';')[0];

  const profile = await request('/api/profile', 'PATCH', {
    displayName: 'Updated Buyer',
    profilePicture: 'data:image/webp;base64,AA=='
  }, buyerCookie);
  assert.equal(profile.response.status, 200);
  const profileOrders = await request('/api/profile/orders', 'GET', undefined, buyerCookie);
  assert.equal(profileOrders.response.status, 200);
  assert.equal(profileOrders.data.orders.length, 0);
  const image = await request(profile.data.user.profilePicture, 'GET', undefined, buyerCookie);
  assert.equal(image.response.status, 200);
  assert.equal(image.response.headers.get('content-type'), 'image/webp');
  const privateImage = await request(profile.data.user.profilePicture);
  assert.equal(privateImage.response.status, 404);

  const order = await request('/api/orders', 'POST', {
    items: [{ id: 'okra', quantity: 1 }],
    fulfillment: 'delivery',
    paymentMethod: 'cod',
    contactName: 'Test Buyer',
    address: 'Test address',
    privacyConsent: true
  }, buyerCookie);
  assert.equal(order.response.status, 201);

  const adminCookie = await loginAsAdmin();
  const adminOrders = await request('/api/admin/orders', 'GET', undefined, adminCookie);
  assert.equal(adminOrders.response.status, 200);
  assert.ok(adminOrders.data.orders.some((item) => item.id === order.data.order.id));
  const completed = await request(`/api/admin/orders/${order.data.order.id}`, 'PATCH', { status: 'completed' }, adminCookie);
  assert.equal(completed.response.status, 200);
  const review = await request('/api/reviews', 'POST', {
    listingId: 'okra',
    rating: 5,
    comment: 'Test review'
  }, buyerCookie);
  assert.equal(review.response.status, 201);
  const reviews = await request('/api/reviews?listingId=okra', 'GET', undefined, buyerCookie);
  assert.ok(reviews.data.count >= 1);
  assert.equal(reviews.data.realCount, 1);
  assert.equal(reviews.data.demoCount, 0);
  assert.equal(reviews.data.reviews[0].isDemo, false);
  assert.equal(reviews.data.canReview, true);

  const reviewedCatalog = await request('/api/catalog');
  const reviewedProduct = reviewedCatalog.data.products.find((product) => product.id === 'okra');
  assert.equal(reviewedProduct.realReviewCount, 1);
  assert.equal(reviewedProduct.demoReviewCount, 0);

  const listing = await request('/api/admin/listings', 'POST', {
    type: 'products',
    entry: {
      id: 'test-product',
      name: 'Test Product',
      category: 'Test',
      price: 5,
      unit: 'piece',
      farm: 'Test Farm',
      location: 'Lucena, Quezon',
      stock: 10,
      deliveryAvailable: true,
      pickupAvailable: true,
      description: 'Test product'
    }
  }, adminCookie);
  assert.equal(listing.response.status, 201);
  const deleted = await request('/api/admin/listings/test-product', 'DELETE', undefined, adminCookie);
  assert.equal(deleted.response.status, 200, `${JSON.stringify(deleted.data)}\n${output}`);
});

test('farmer applications store profile details without collecting verification documents', async () => {
  const contact = `farmer-${Date.now()}@example.test`;
  const challengeId = await verifyContact(contact);
  const username = `farmer${Date.now()}`;
  const farmer = await request('/api/auth/register', 'POST', {
    accountType: 'farmer',
    username,
    displayName: 'Test Farmer',
    contact,
    password: 'test-password-123',
    termsAccepted: true,
    termsVersion: '2026-12-04',
    privacyNoticeAccepted: true,
    privacyNoticeVersion: '2026-12-04',
    otpChallengeId: challengeId,
    profilePicture: '',
    applicantType: 'individual',
    farmerProfile: {
      name: 'Test Farm',
      location: 'Lucena, Quezon',
      specialty: 'Vegetables',
      story: 'A test farm.'
    }
  });

  test('email challenges require a fresh, verified Firebase email identity', async () => {
    const contact = `email-link-${Date.now()}@example.test`;
    const sent = await request('/api/auth/otp/send', 'POST', {
      contact,
      privacyNoticeAccepted: true,
      privacyNoticeVersion: '2026-12-04'
    });
    assert.equal(sent.response.status, 200);
    assert.equal(sent.data.channel, 'email');
    assert.equal(sent.data.firebaseConfig.projectId, 'test-firebase-project');

    const unverified = await request('/api/auth/otp/verify', 'POST', {
      challengeId: sent.data.challengeId,
      firebaseIdToken: createFirebaseIdToken(contact, { emailVerified: false })
    });
    assert.equal(unverified.response.status, 400);

    const wrongEmail = await request('/api/auth/otp/verify', 'POST', {
      challengeId: sent.data.challengeId,
      firebaseIdToken: createFirebaseIdToken(`other-${contact}`)
    });
    assert.equal(wrongEmail.response.status, 400);

    const verified = await request('/api/auth/otp/verify', 'POST', {
      challengeId: sent.data.challengeId,
      firebaseIdToken: createFirebaseIdToken(contact)
    });
    assert.equal(verified.response.status, 200);
    assert.equal(verified.data.contact, contact);
  });

  test('phone challenges still require a Firebase-verified phone identity', async () => {
    const sent = await request('/api/auth/otp/send', 'POST', {
      contact: '09171234567',
      privacyNoticeAccepted: true,
      privacyNoticeVersion: '2026-12-04'
    });
    assert.equal(sent.response.status, 200);
    assert.equal(sent.data.channel, 'phone');
    const verified = await request('/api/auth/otp/verify', 'POST', {
      challengeId: sent.data.challengeId,
      firebaseIdToken: createFirebaseIdToken(sent.data.contact, { provider: 'phone' })
    });
    assert.equal(verified.response.status, 200);
    assert.equal(verified.data.contact, '+639171234567');
  });
  assert.equal(farmer.response.status, 202);

  const anonymousAccess = await request('/api/admin/farmer-applications');
  assert.equal(anonymousAccess.response.status, 401);
  const adminCookie = await loginAsAdmin();
  const applications = await request('/api/admin/farmer-applications', 'GET', undefined, adminCookie);
  assert.equal(applications.response.status, 200, `${JSON.stringify(applications.data)}\n${output}`);
  const application = applications.data.applications.find((item) => item.username.startsWith('farmer'));
  assert.ok(application);
  const document = await request(
    `/api/admin/farmer-documents/${application.userId}/governmentId`,
    'GET',
    undefined,
    adminCookie
  );
  assert.equal(document.response.status, 404);
  assert.deepEqual(application.documents, {
    profile: {
      name: 'Test Farm',
      location: 'Lucena, Quezon',
      specialty: 'Vegetables',
      story: 'A test farm.'
    }
  });

  const approved = await request(`/api/admin/farmer-applications/${application.userId}`, 'PATCH', { status: 'approved' }, adminCookie);
  assert.equal(approved.response.status, 200);
  const farmerLogin = await request('/api/auth/login', 'POST', {
    username,
    password: 'test-password-123',
    accountType: 'farmer'
  });
  assert.equal(farmerLogin.response.status, 200);
  const farmerCookie = farmerLogin.response.headers.get('set-cookie').split(';')[0];
  const farmerListings = await request('/api/farmer/listings', 'GET', undefined, farmerCookie);
  assert.equal(farmerListings.response.status, 200);
  assert.equal(farmerListings.data.entries.length, 0);
  const approvedCatalog = await request('/api/catalog');
  assert.ok(approvedCatalog.data.farmers.some((entry) => entry.id === `farmer-user-${application.userId}`));
});
