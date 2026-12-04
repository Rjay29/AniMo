// Home Page Initialization
// Future Integrations
document.addEventListener('DOMContentLoaded', async () => {
  await window.aniMoDataReady;
  if (window.aniMoCatalogLoadError) return;
  document.getElementById('product-listing-count').textContent = String(window.aniMoData.products.length);
  document.getElementById('farmer-listing-count').textContent = String(window.aniMoData.farmers.length);
  const featuredContainer = document.getElementById('featured-products');
  const recipeContainer = document.getElementById('recipe-cards');
  const packageContainer = document.getElementById('package-cards');
  const farmerContainer = document.getElementById('farmer-cards');
  const ui = window.aniMoUtilities;
  let featuredProducts = [];
  try {
    const response = await fetch('/api/featured');
    if (!response.ok) throw new Error(`Featured products request failed (${response.status}).`);
    const featured = await response.json();
    featuredProducts = featured.products;
    document.getElementById('featured-listing-count').textContent = String(featured.count);
    document.getElementById('featured-description').textContent = featured.count
      ? 'Fresh picks from local growers, selected for the week.'
      : 'New picks will appear here as more growers share their produce.';
    document.getElementById('seasonal-title').textContent = featured.count
      ? `Seasonal picks: Top ${featured.count} ingredients this week`
      : 'Seasonal picks from local growers';
  } catch (error) {
    document.getElementById('featured-listing-count').textContent = '0';
    document.getElementById('featured-description').textContent = 'This week’s picks could not be loaded. Please try again later.';
    document.getElementById('seasonal-title').textContent = 'Seasonal picks from local growers';
  }

  // Featured listings
  if (featuredContainer) {
    featuredContainer.innerHTML = featuredProducts.length
      ? featuredProducts.map((product) => ui.renderProductCard(product, { variant: 'minimal' })).join('')
      : '<div class="empty-state" role="status"><p class="empty-state-title">No featured products yet</p><p>Products will appear here when listings are available.</p></div>';
  }

  // Recipe Highlights
  if (recipeContainer) {
    recipeContainer.innerHTML = window.aniMoData.recipes.slice(0, 5).map((recipe) => ui.renderRecipeCard(recipe, { variant: 'minimal' })).join('');
  }

  // Featured Meal Kits
  if (packageContainer) {
    packageContainer.innerHTML = window.aniMoData.recipePackages.slice(0, 5).map((recipePackage) => ui.renderPackageCard(recipePackage, { variant: 'minimal' })).join('');
  }

  // Farmer Preview
  if (farmerContainer) {
    farmerContainer.innerHTML = window.aniMoData.farmers.slice(0, 3).map((farmer) => ui.renderFarmerCard(farmer, { variant: 'minimal' })).join('');
  }

});
