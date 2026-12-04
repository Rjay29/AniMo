const { resolve } = require('node:path');

try {
  process.loadEnvFile(resolve(__dirname, '..', '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const { closeDatabases, createDatabase, isRemote } = require('./database');

const demoReviews = [
  {
    id: 'demo-review-ph-pandan-05-01',
    listingId: 'ph-pandan-05',
    displayName: 'AniMo Demo Reviewer 1',
    rating: 5
  },
  {
    id: 'demo-review-ph-pandan-05-02',
    listingId: 'ph-pandan-05',
    displayName: 'AniMo Demo Reviewer 2',
    rating: 4
  },
  {
    id: 'demo-review-ph-tanglad-05-01',
    listingId: 'ph-tanglad-05',
    displayName: 'AniMo Demo Reviewer 3',
    rating: 4
  },
  {
    id: 'demo-review-ph-farmer-01-01',
    listingId: 'ph-farmer-01',
    displayName: 'AniMo Demo Reviewer 4',
    rating: 5
  },
  {
    id: 'demo-review-ph-recipe-20-01',
    listingId: 'ph-recipe-20',
    displayName: 'AniMo Demo Reviewer 5',
    rating: 5
  },
  {
    id: 'demo-review-ph-kit-15-01',
    listingId: 'ph-kit-15',
    displayName: 'AniMo Demo Reviewer 6',
    rating: 4
  }
].map((review) => ({
  ...review,
  comment: 'Sample content demonstrating AniMo ratings. This is not customer feedback.'
}));

async function seedDemoReviews() {
  if (!isRemote) {
    throw new Error('Shared Turso is not configured; refusing to seed a local database.');
  }
  const usersDb = createDatabase('users');
  const listingsDb = createDatabase('listings');

  for (const review of demoReviews) {
    const listing = await listingsDb.prepare(
      "SELECT id FROM listings WHERE id = ? AND review_status = 'approved'"
    ).get(review.listingId);
    if (!listing) throw new Error(`Approved listing ${review.listingId} was not found; no demo reviews were added.`);
  }

  await usersDb.exec(`
    CREATE TABLE IF NOT EXISTS demo_reviews (
      id TEXT PRIMARY KEY,
      listing_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS demo_reviews_listing_idx ON demo_reviews(listing_id, created_at DESC);
  `);

  let inserted = 0;
  for (const review of demoReviews) {
    const result = await usersDb.prepare(`
      INSERT OR IGNORE INTO demo_reviews (id, listing_id, display_name, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `).run(review.id, review.listingId, review.displayName, review.rating, review.comment);
    inserted += result.changes;
  }
  console.log(`Added ${inserted} clearly labeled demo reviews to shared Turso; ${demoReviews.length - inserted} already existed.`);
}

seedDemoReviews()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(closeDatabases);
