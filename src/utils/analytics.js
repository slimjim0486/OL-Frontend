/**
 * Cross-platform purchase event tracking.
 * Fires to: GA4 / Google Ads (via dataLayer), Facebook Pixel, TikTok Pixel.
 */

const DOWNLOAD_PRICES = {
  pdf: 1.99,
  bundle: 2.99,
};

const SUBSCRIPTION_PRICES = {
  // Teacher
  teacher_monthly: 14.99,
  teacher_annual: 119.88,
  // Family
  FAMILY_monthly: 7.99,
  FAMILY_annual: 57.99,
  FAMILY_PLUS_monthly: 14.99,
  FAMILY_PLUS_annual: 107.99,
};

/**
 * Look up the dollar value for a download product type.
 * @param {string} productType - 'pdf' | 'bundle'
 */
export function getDownloadPrice(productType) {
  return DOWNLOAD_PRICES[productType] || DOWNLOAD_PRICES.pdf;
}

/**
 * Look up the dollar value for a subscription.
 * @param {'FAMILY'|'FAMILY_PLUS'|'teacher'} tier
 * @param {boolean} isAnnual
 */
export function getSubscriptionPrice(tier, isAnnual) {
  const key = `${tier}_${isAnnual ? 'annual' : 'monthly'}`;
  return SUBSCRIPTION_PRICES[key] || 0;
}

/**
 * Fire a purchase event across all analytics platforms.
 *
 * @param {Object} opts
 * @param {string}  opts.transactionId  - Stripe session ID or generated unique ID
 * @param {number}  opts.value          - Purchase amount in dollars (e.g. 1.99)
 * @param {string}  [opts.currency='USD']
 * @param {string}  opts.type           - 'download' | 'subscription'
 * @param {string}  [opts.productType]  - e.g. 'pdf', 'bundle', 'FAMILY', 'teacher'
 * @param {string}  [opts.plan]         - 'monthly' | 'annual'
 * @param {Array}   [opts.items]        - GA4 ecommerce items array
 */
export function trackPurchase({
  transactionId,
  value,
  currency = 'USD',
  type,
  productType,
  plan,
  items = [],
}) {
  // GA4 / Google Ads via dataLayer (picked up by GTM)
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null }); // Clear previous ecommerce data
  window.dataLayer.push({
    event: 'purchase',
    ecommerce: {
      transaction_id: transactionId,
      value,
      currency,
      items: items.length
        ? items
        : [
            {
              item_name: productType || type,
              item_category: type,
              price: value,
              quantity: 1,
            },
          ],
    },
    purchase_type: type,
    product_type: productType,
    plan: plan || undefined,
  });

  // Facebook Pixel
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Purchase', {
      value,
      currency,
      content_type: type,
      content_name: productType,
    });
  }

  // TikTok Pixel
  if (typeof window.ttq !== 'undefined') {
    window.ttq.track('CompletePayment', {
      value,
      currency,
      content_type: type,
      description: productType,
    });
  }
}
