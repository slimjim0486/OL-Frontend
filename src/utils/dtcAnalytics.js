/**
 * DTC Store — GA4 Ecommerce Tracking
 *
 * Fires standard GA4 recommended ecommerce events via window.gtag().
 * Safe no-op when gtag is not loaded.
 */

function gtag(...args) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag(...args);
  }
}

/** Build a GA4 item object from a store product */
function buildItem(product) {
  return {
    item_id: product.tier || product.packageTier || product.id,
    item_name: product.name || product.packageName || product.tier,
    item_category: product.category || product.packageCategory || 'CORE',
    price: (product.priceCents ?? 0) / 100,
    currency: 'USD',
    quantity: 1,
  };
}

/**
 * view_item_list — fired when the store catalog loads
 */
export function trackViewItemList(products) {
  if (!products?.length) return;
  gtag('event', 'view_item_list', {
    item_list_id: 'dtc_store',
    item_list_name: 'DTC Store',
    items: products.map(buildItem),
  });
}

/**
 * view_item — fired when a product detail page loads
 */
export function trackViewItem(product) {
  if (!product) return;
  gtag('event', 'view_item', {
    currency: 'USD',
    value: (product.priceCents ?? 0) / 100,
    items: [buildItem(product)],
  });
}

/**
 * begin_checkout — fired when the teacher initiates checkout
 */
export function trackBeginCheckout(product) {
  if (!product) return;
  gtag('event', 'begin_checkout', {
    currency: 'USD',
    value: (product.priceCents ?? 0) / 100,
    items: [buildItem(product)],
  });
}

/**
 * purchase — fired on the success page when the package is confirmed
 */
export function trackPurchase(pkg) {
  if (!pkg) return;
  gtag('event', 'purchase', {
    transaction_id: pkg.stripeSessionId || pkg.id,
    value: (pkg.priceCents ?? 0) / 100,
    currency: 'USD',
    items: [buildItem(pkg)],
  });
}
