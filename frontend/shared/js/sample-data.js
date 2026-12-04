// Catalog Fallback
// Future Integrations
window.aniMoData = {
  products: [
    {
      id: 'okra',
      name: 'Okra',
      category: 'Vegetables',
      price: 49,
      unit: 'bundle',
      farm: 'Timpla Community Farm',
      location: 'Lucena, Quezon',
      description: 'Illustrative okra listing. Confirm product details with the seller.',
      tags: ['Vegetable'],
      stock: 18,
      deliveryAvailable: true,
      pickupAvailable: true
    },
    {
      id: 'coconut',
      name: 'Coconut Sugar',
      category: 'Pantry',
      price: 120,
      unit: 'jar',
      farm: 'Arawan Valley Growers',
      location: 'Bacolod, Negros',
      description: 'Illustrative coconut sugar listing. Confirm product details with the seller.',
      tags: ['Coconut', 'Pantry'],
      stock: 12,
      deliveryAvailable: true,
      pickupAvailable: true
    },
    {
      id: 'cassava',
      name: 'Cassava Chips',
      category: 'Snacks',
      price: 75,
      unit: 'pack',
      farm: 'Kusina ng Bukid',
      location: 'Cagayan de Oro',
      description: 'Seller listing for cassava chips. Confirm ingredients and product details with the seller.',
      tags: ['Crispy', 'Snack'],
      stock: 26,
      deliveryAvailable: true,
      pickupAvailable: false
    },
    {
      id: 'native-rice',
      name: 'Native Rice',
      category: 'Grains',
      price: 68,
      unit: 'sack',
      farm: 'Bayanihan Rice Collective',
      location: 'Nueva Ecija',
      description: 'Illustrative native rice listing. Confirm product details with the seller.',
      tags: ['Rice'],
      stock: 30,
      deliveryAvailable: false,
      pickupAvailable: true
    },
    {
      id: 'malunggay',
      name: 'Malunggay Leaves',
      category: 'Vegetables',
      price: 35,
      unit: 'bundle',
      farm: 'Sibol sa Hapon',
      location: 'Cebu',
      description: 'Illustrative malunggay leaves listing. Confirm product details with the seller.',
      tags: ['Leafy Green'],
      stock: 20,
      deliveryAvailable: true,
      pickupAvailable: true
    },
    {
      id: 'siling-labuyo',
      name: 'Siling Labuyo',
      category: 'Spices',
      price: 55,
      unit: 'pack',
      farm: 'Bicol Harvest Co-op',
      location: 'Legazpi, Albay',
      description: 'Illustrative chili pepper listing. Confirm origin and product details with the seller.',
      tags: ['Hot', 'Spicy'],
      stock: 14,
      deliveryAvailable: false,
      pickupAvailable: true
    }
  ],

  // Farmer Data
  farmers: [
    {
      id: 'timpla',
      name: 'Timpla Community Farm',
      type: 'Sample seller',
      location: 'Lucena, Quezon',
      specialty: 'Vegetables and herbs',
      story: 'Illustrative seller profile. Details are not independently verified.'
    },
    {
      id: 'arawan',
      name: 'Arawan Valley Growers',
      type: 'Sample seller',
      location: 'Bacolod, Negros',
      specialty: 'Sweeteners and pantry goods',
      story: 'Illustrative seller profile. Details are not independently verified.'
    },
    {
      id: 'kusina',
      name: 'Kusina ng Bukid',
      type: 'Sample seller',
      location: 'Cagayan de Oro',
      specialty: 'Root crops and snacks',
      story: 'Illustrative seller profile. Details are not independently verified.',
    }
  ],

  // Recipe Data
  recipes: [
    {
      id: 'ginataang-labong',
      name: 'Ginataang Labong',
      category: 'Comfort Meal',
      time: '35 min',
      difficulty: 'Easy',
      ingredients: ['bamboo shoots', 'coconut milk', 'chili', 'malunggay'],
      productIds: ['malunggay', 'siling-labuyo', 'coconut'],
      description: 'A rich and creamy Filipino dish with greens and coconut.',
      steps: [
        'Rinse and slice the bamboo shoots. Blanch them for 5 minutes, then drain.',
        'Simmer coconut milk in a pot over medium heat. Stir gently so it does not scorch.',
        'Add the bamboo shoots and chili. Simmer until tender, about 15 minutes.',
        'Fold in malunggay leaves and cook for 2 more minutes.',
        'Season to taste and serve warm with rice.'
      ]
    },
    {
      id: 'vegetable-adobo',
      name: 'Vegetable Adobo Bowl',
      category: 'Meal Bowl',
      time: '25 min',
      difficulty: 'Easy',
      ingredients: ['okra', 'eggplant', 'native rice', 'soy'],
      productIds: ['okra', 'native-rice'],
      description: 'An adobo-inspired bowl with vegetables and rice.',
      steps: [
        'Cook native rice according to its package directions.',
        'Mix soy sauce, vinegar, garlic, and pepper in a small bowl.',
        'Sear sliced okra and eggplant in a hot pan until lightly browned.',
        'Pour in the sauce and simmer until the vegetables are tender.',
        'Serve the vegetables and sauce over warm native rice.'
      ]
    },
    {
      id: 'banana-coco-smoothie',
      name: 'Banana Coconut Smoothie',
      category: 'Drink',
      time: '10 min',
      difficulty: 'Easy',
      ingredients: ['coconut sugar', 'banana', 'milk'],
      productIds: ['coconut'],
      description: 'A smoothie made with banana, milk, and coconut sugar.',
      steps: [
        'Peel and slice a ripe banana.',
        'Add banana, chilled milk, and coconut sugar to a blender.',
        'Blend until smooth, then taste and adjust sweetness.',
        'Pour into a glass and serve immediately.'
      ]
    },
    {
      id: 'spicy-cassava-bites',
      name: 'Spicy Cassava Bites',
      category: 'Snack',
      time: '20 min',
      difficulty: 'Easy',
      ingredients: ['cassava', 'chili', 'garlic'],
      productIds: ['cassava', 'siling-labuyo'],
      description: 'A snack made with cassava, chili, and garlic.',
      steps: [
        'Cut peeled cassava into bite-sized pieces and boil until just tender.',
        'Drain thoroughly and pat the pieces dry.',
        'Toss with minced garlic, chopped chili, and a pinch of salt.',
        'Pan-fry until golden and crisp on the outside.',
        'Cool briefly and serve as a snack or side.'
      ]
    },
    {
      id: 'malunggay-rice-soup',
      name: 'Malunggay Rice Soup',
      category: 'Comfort Meal',
      time: '30 min',
      difficulty: 'Easy',
      ingredients: ['malunggay', 'native rice', 'coconut milk'],
      productIds: ['malunggay', 'native-rice', 'coconut'],
      description: 'A rice soup finished with greens and coconut milk.',
      steps: [
        'Rinse the rice and simmer it in water until soft.',
        'Stir in coconut milk and simmer gently for 5 minutes.',
        'Add malunggay leaves and cook until just wilted.',
        'Season with salt and pepper, then serve warm.'
      ]
    }
  ],

  // Meal Package Data
  recipePackages: [
    {
      id: 'sinigang-kit',
      name: 'Sinigang Starter Kit',
      price: 420,
      productIds: ['okra', 'malunggay', 'siling-labuyo'],
      description: 'A recipe package listing with tamarind, greens, peppers, and vegetables.'
    },
    {
      id: 'adobo-kit',
      name: 'Adobo Essentials',
      price: 390,
      productIds: ['okra', 'native-rice', 'siling-labuyo'],
      description: 'A sample meal-kit listing with rice and vegetables. Confirm its contents with the seller.'
    },
    {
      id: 'vegetable-bowl-kit',
      name: 'Vegetable Bowl Kit',
      price: 280,
      productIds: ['okra', 'malunggay', 'native-rice'],
      description: 'A recipe package listing with vegetables and native rice.'
    },
    {
      id: 'merienda-kit',
      name: 'Merienda Kit',
      price: 195,
      productIds: ['cassava', 'siling-labuyo'],
      description: 'A sample meal-kit listing. Confirm included items and availability with the seller.'
    },
    {
      id: 'coconut-breakfast-kit',
      name: 'Coconut Breakfast Kit',
      price: 240,
      productIds: ['coconut', 'native-rice'],
      description: 'A sample meal-kit listing with coconut sugar and rice.'
    }
  ],

  // Ingredient Options
  ingredients: [
    'bamboo shoots', 'banana', 'cassava', 'chili', 'coconut milk',
    'coconut sugar', 'eggplant', 'garlic', 'malunggay', 'native rice',
    'okra', 'soy'
  ]
};

// Catalog Loading Skeletons
// Each placeholder uses the real card's classes (see renderCard in utilities.js) with invisible text,
// so it has the same size as the card that replaces it. One placeholder per grid column.
(function renderCatalogSkeletons() {
  const footerGrids = new Set(['productGrid', 'packageGrid', 'farmerProductGrid']);
  const bar = (width, extra = '') => `<span class="skeleton-line skeleton-text${extra}" style="width:${width}">&nbsp;</span>`;
  const skeletonCard = (withFooter) => `
    <article class="catalog-card catalog-card-skeleton${withFooter ? ' catalog-card-with-footer' : ''}" aria-hidden="true">
      <div class="catalog-card-media"><div class="skeleton-img"></div></div>
      <div class="catalog-card-body">
        <div class="catalog-card-meta"><span>${bar('70%')}</span><span class="catalog-card-rating">${bar('4.5em')}</span></div>
        <div class="catalog-card-title">${bar('90%')}${bar('60%')}</div>
        ${withFooter ? `<div class="catalog-card-footer">${bar('3.5em', ' price')}<span class="btn catalog-card-button skeleton-btn">&nbsp;</span></div>` : ''}
      </div>
    </article>`;
  document.querySelectorAll('#featured-products, #recipe-cards, #package-cards, #farmer-cards, #productGrid, #recipeGrid, #packageGrid, #farmerGrid, #farmerProductGrid').forEach((container) => {
    container.setAttribute('aria-busy', 'true');
    const columns = getComputedStyle(container).gridTemplateColumns.split(' ').filter(Boolean).length || 3;
    container.innerHTML = skeletonCard(footerGrids.has(container.id)).repeat(columns);
  });
})();

// Catalog Loading
(function initCatalog() {
  let settled = false;
  const fallbackData = {
    products: window.aniMoData.products.slice(),
    farmers: window.aniMoData.farmers.slice(),
    recipes: window.aniMoData.recipes.slice(),
    recipePackages: window.aniMoData.recipePackages.slice(),
    ingredients: window.aniMoData.ingredients.slice()
  };

  function useFallback(reason) {
    if (settled) return false;
    settled = true;
    window.aniMoCatalogFallback = true;
    if (reason) console.warn('Using embedded AniMo catalog fallback:', reason);
    ['products', 'farmers', 'recipes', 'recipePackages', 'ingredients'].forEach((key) => {
      if (!Array.isArray(window.aniMoData[key]) || !window.aniMoData[key].length) {
        window.aniMoData[key] = fallbackData[key].slice();
      }
    });
    return true;
  }

  const fetchCatalog = fetch('/api/catalog', { cache: 'no-store' }).then(async (response) => {
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    const catalog = await response.json();
    ['products', 'farmers', 'recipes', 'recipePackages'].forEach((collection) => {
      if (!Array.isArray(catalog[collection])) throw new Error(`Catalog collection "${collection}" is invalid.`);
    });
    if (settled) return;
    settled = true;
    ['products', 'farmers', 'recipes', 'recipePackages'].forEach((collection) => {
      window.aniMoData[collection] = catalog[collection];
    });
    window.aniMoData.ingredients = Array.isArray(catalog.ingredients) ? catalog.ingredients : fallbackData.ingredients.slice();
  }).catch((error) => {
    if (useFallback(error)) return;
  });

  const timeoutFallback = new Promise((resolve) => {
    window.setTimeout(() => { useFallback('timeout'); resolve();     }, 2000);
  });
  const minSkeletonDelay = new Promise((resolve) => window.setTimeout(resolve, 2000));

  window.aniMoDataReady = Promise.all([
    Promise.race([fetchCatalog.then(() => undefined), timeoutFallback]).catch(() => { useFallback('error'); }),
    minSkeletonDelay
  ]).then(() => undefined);

  window.aniMoDataReady.finally(() => {
    document.querySelectorAll('[aria-busy="true"]').forEach((container) => container.removeAttribute('aria-busy'));
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const img = (src, name, category, className = '') => {
      const renderer = window.aniMoUtilities && window.aniMoUtilities.renderCatalogImage;
      if (typeof renderer === 'function') return renderer(src, name, category, className);
      const validSource = typeof src === 'string'
        && (/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(src)
          || /^\/shared\/assets\/(?:marketplace|farmers|recipes|meal_kits)\/[A-Za-z0-9._-]+\.(?:webp|png|jpe?g)$/.test(src));
      const safeSource = validSource ? src : '/shared/assets/marketplace/stock-market-vegetables.jpg';
      return `<img class="catalog-card-image ${esc(className)}" src="${esc(safeSource)}" alt="${esc(name)}" loading="lazy" decoding="async" />`;
    };
    const fallbackHtml = (id) => {
      const d = window.aniMoData || {};
      const ui = window.aniMoUtilities || {};
      const homeGrids = new Set(['featured-products', 'recipe-cards', 'package-cards', 'farmer-cards']);
      const options = homeGrids.has(id) ? { variant: 'minimal' } : {};
      const cards = (items, render) => (items.length && typeof render === 'function' ? items.map((item) => render(item, options)).join('') : '');
      if (id === 'featured-products' || id === 'productGrid') return cards((d.products || []).slice(0, id === 'featured-products' ? 3 : 12), ui.renderProductCard);
      if (id === 'recipe-cards' || id === 'recipeGrid') return cards((d.recipes || []).slice(0, id === 'recipe-cards' ? 3 : 12), ui.renderRecipeCard);
      if (id === 'package-cards' || id === 'packageGrid') return cards((d.recipePackages || []).slice(0, id === 'package-cards' ? 3 : 12), ui.renderPackageCard);
      if (id === 'farmer-cards' || id === 'farmerGrid') return cards((d.farmers || []).slice(0, id === 'farmer-cards' ? 3 : 12), ui.renderFarmerCard);
      if (id === 'nearbyProducts') {
        const items = (d.farmers || []).slice(0, 12);
        return items.length ? items.map((f) => `<article class="nearby-item" role="listitem">${img(f.image, f.name, 'Seller profile', 'nearby-seller-avatar')}<div class="nearby-item-copy"><strong>${esc(f.name)}</strong><span>${esc(f.location || 'Location not listed')} · ${esc(f.specialty || 'Seller')}</span><a href="../farmer-profile/farmer-profile.html?id=${encodeURIComponent(f.id)}">View seller</a></div></article>`).join('') : '';
      }
      return '';
    };
    const catalogFallbackIds = new Set(['featured-products', 'productGrid', 'recipe-cards', 'recipeGrid', 'package-cards', 'packageGrid', 'farmer-cards', 'farmerGrid', 'nearbyProducts']);
    const clearStuckSkeletons = () => {
      document.querySelectorAll('.skeleton-card, .catalog-card-skeleton, .skeleton[aria-hidden="true"]').forEach((el) => {
        const container = el.parentElement;
        if (!container) return;
        const hasRealContent = Array.from(container.children).some((child) =>
          !child.classList.contains('skeleton-card') && !child.classList.contains('catalog-card-skeleton') && !child.classList.contains('skeleton') && child.nodeType === 1
        );
        if (hasRealContent) return;
        const html = !window.aniMoCatalogLoadError ? fallbackHtml(container.id) : '';
        if (html) { container.innerHTML = html; return; }
        if (!catalogFallbackIds.has(container.id)) return;
        container.innerHTML = window.aniMoCatalogLoadError
          ? '<div class="empty-state" role="status"><p class="empty-state-title">Listings could not load</p><p>Check that the local server is running, then refresh the page.</p></div>'
          : '<p class="card" role="status">Content is taking longer than expected. Please refresh.</p>';
      });
    };
    window.setTimeout(clearStuckSkeletons, 0);
    window.setTimeout(clearStuckSkeletons, 1500);
  });
})();

// Catalog Lookup
window.aniMoUtils = {
  getProductById(productId) {
    return window.aniMoData.products.find((product) => product.id === productId) || null;
  },
  getFarmerById(farmerId) {
    return window.aniMoData.farmers.find((farmer) => farmer.id === farmerId) || null;
  },
  getRecipeById(recipeId) {
    return window.aniMoData.recipes.find((recipe) => recipe.id === recipeId) || null;
  }
};
