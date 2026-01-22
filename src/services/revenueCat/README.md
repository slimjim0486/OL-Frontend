# RevenueCat Integration for Orbit Learn

This guide covers the complete RevenueCat integration for in-app purchases in the Orbit Learn Capacitor app.

## Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install @revenuecat/purchases-capacitor @revenuecat/purchases-capacitor-ui
npx cap sync
```

### 2. Configure Environment

Add to your `.env` file:

```env
VITE_REVENUECAT_API_KEY=test_zUExfQZrLOmaZhNcfLsfpckwqON
```

For production, use platform-specific keys:
- iOS: `appl_xxxxxxxxx`
- Android: `goog_xxxxxxxxx`

### 3. Add Provider to App

Update `src/App.jsx` to add the RevenueCat provider inside AuthProvider:

```jsx
import { RevenueCatProvider } from './context/RevenueCatContext';

function RootLayout() {
    return (
        <AuthProvider>
            <RevenueCatProvider>
                <LessonProvider>
                    {/* ... rest of providers */}
                </LessonProvider>
            </RevenueCatProvider>
        </AuthProvider>
    );
}
```

### 4. iOS Setup

In Xcode:
1. Open `ios/App/App.xcworkspace`
2. Select your target → "Signing & Capabilities"
3. Click "+ Capability" → Add "In-App Purchase"
4. Ensure Swift Language Version is 5.0+

### 5. Android Setup

In `android/app/src/main/AndroidManifest.xml`, verify the billing permission:

```xml
<uses-permission android:name="com.android.vending.BILLING" />
```

Set the launch mode in the main activity:

```xml
<activity android:launchMode="standard" ... />
```

---

## RevenueCat Dashboard Setup

### 1. Create Products

In RevenueCat Dashboard → Products:

| Product ID | Type | Description |
|------------|------|-------------|
| `monthly` | Subscription | Monthly plan |
| `yearly` | Subscription | Annual plan (best value) |
| `lifetime` | Non-consumable | Lifetime access |

### 2. Create Entitlement

Create entitlement: **"Orbit Learn Pro"**
- Attach all products to this entitlement

### 3. Create Offering

Create offering: **"default"**
- Add packages:
  - `$rc_monthly` → monthly product
  - `$rc_annual` → yearly product
  - `$rc_lifetime` → lifetime product

### 4. Configure Paywall (Optional)

In RevenueCat Dashboard → Paywalls:
1. Create a new paywall
2. Select a template
3. Customize colors to match Orbit Learn brand:
   - Primary: `#7C3AED` (purple-600)
   - Secondary: `#4F46E5` (indigo-600)
4. Attach to your offering

---

## Usage Examples

### Check Pro Access

```jsx
import { useProAccess } from '../context/RevenueCatContext';

function PremiumFeature() {
    const { isPro, isLoading } = useProAccess();

    if (isLoading) return <Spinner />;

    if (!isPro) {
        return <UpgradePrompt />;
    }

    return <PremiumContent />;
}
```

### Show Paywall

```jsx
import { Paywall } from '../components/Subscription';

function SettingsPage() {
    const [showPaywall, setShowPaywall] = useState(false);

    return (
        <>
            <button onClick={() => setShowPaywall(true)}>
                Upgrade to Pro
            </button>

            <Paywall
                isOpen={showPaywall}
                onClose={() => setShowPaywall(false)}
                onPurchaseComplete={(result) => {
                    console.log('Purchase complete:', result);
                }}
            />
        </>
    );
}
```

### Feature Gating with Prompt

```jsx
import { useFeatureAccess } from '../hooks/useEntitlement';

function CreateLessonButton() {
    const { hasAccess, checkAccessOrPrompt } = useFeatureAccess('unlimited_lessons');

    const handleClick = async () => {
        const canProceed = await checkAccessOrPrompt();
        if (canProceed) {
            // Create lesson
        }
    };

    return (
        <button onClick={handleClick}>
            Create Lesson
        </button>
    );
}
```

### Check Lesson Limits

```jsx
import { useLessonLimit } from '../hooks/useEntitlement';

function LessonCreator() {
    const {
        canCreateLesson,
        remaining,
        isUnlimited,
        checkLessonLimitOrPrompt
    } = useLessonLimit();

    const handleCreate = async () => {
        if (await checkLessonLimitOrPrompt()) {
            // Proceed with lesson creation
        }
    };

    return (
        <div>
            {!isUnlimited && (
                <p>{remaining} lessons remaining this month</p>
            )}
            <button onClick={handleCreate} disabled={!canCreateLesson}>
                Create Lesson
            </button>
        </div>
    );
}
```

### Subscription Management

```jsx
import {
    SubscriptionDetails,
    CustomerCenterButton,
    RestorePurchasesButton
} from '../components/Subscription';

function BillingPage() {
    return (
        <div>
            <SubscriptionDetails />

            <div className="mt-4 space-y-2">
                <CustomerCenterButton />
                <RestorePurchasesButton />
            </div>
        </div>
    );
}
```

### Direct Purchase

```jsx
import { useRevenueCat } from '../context/RevenueCatContext';

function PricingTable() {
    const { availablePackages, purchase, isLoading } = useRevenueCat();

    const handlePurchase = async (pkg) => {
        try {
            const result = await purchase(pkg);
            if (result.success) {
                // Handle success
            }
        } catch (err) {
            // Handle error
        }
    };

    return (
        <div>
            {availablePackages.map((pkg) => (
                <button
                    key={pkg.identifier}
                    onClick={() => handlePurchase(pkg)}
                    disabled={isLoading}
                >
                    {pkg.product.title} - {pkg.product.priceString}
                </button>
            ))}
        </div>
    );
}
```

---

## API Reference

### RevenueCatContext

| Property/Method | Type | Description |
|-----------------|------|-------------|
| `isInitialized` | boolean | SDK initialization status |
| `isLoading` | boolean | Loading state |
| `isAvailable` | boolean | True if native + initialized |
| `isNative` | boolean | True if running on iOS/Android |
| `customerInfo` | object | Full customer info from RevenueCat |
| `currentOffering` | object | Current offering with packages |
| `isPro` | boolean | Has active "Orbit Learn Pro" entitlement |
| `activeSubscription` | object | Details of active subscription |
| `availablePackages` | array | Packages available for purchase |
| `initialize()` | function | Initialize SDK (called automatically) |
| `refresh()` | function | Refresh customer info |
| `login(userId)` | function | Login user to RevenueCat |
| `logout()` | function | Logout user |
| `purchase(pkg)` | function | Purchase a package |
| `restore()` | function | Restore purchases |
| `showPaywall()` | function | Present native paywall |
| `showPaywallIfNeeded()` | function | Show paywall if not pro |
| `showSubscriptionManagement()` | function | Open native subscription settings |
| `showCustomerCenter()` | function | Open RevenueCat Customer Center |

### Hooks

| Hook | Returns | Description |
|------|---------|-------------|
| `useRevenueCat()` | context | Full RevenueCat context |
| `useProAccess()` | `{isPro, isLoading, source}` | Check pro status |
| `useSubscriptionInfo()` | `{isPro, subscription, packages}` | Subscription details |
| `useEntitlement(id)` | `{hasAccess, isLoading}` | Check specific entitlement |
| `useProEntitlement()` | `{isPro, showPaywallIfNeeded}` | Pro check with paywall |
| `useFeatureAccess(name)` | `{hasAccess, checkAccessOrPrompt}` | Feature-level gating |
| `useLessonLimit()` | `{canCreate, remaining, ...}` | Lesson limit tracking |
| `useChildProfileLimit()` | `{canAdd, remaining, ...}` | Profile limit tracking |

---

## Error Handling

```jsx
import { useRevenueCat } from '../context/RevenueCatContext';

function PurchaseButton() {
    const { purchase } = useRevenueCat();
    const [error, setError] = useState(null);

    const handlePurchase = async (pkg) => {
        try {
            setError(null);
            const result = await purchase(pkg);

            if (result.cancelled) {
                // User cancelled - don't show error
                return;
            }

            // Success
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div>
            {error && <p className="text-red-500">{error}</p>}
            <button onClick={handlePurchase}>Purchase</button>
        </div>
    );
}
```

---

## Testing

### Sandbox Testing

1. **iOS**: Use a Sandbox Apple ID (create in App Store Connect)
2. **Android**: Add test accounts in Google Play Console

### Test Scenarios

1. **New purchase**: Complete flow from paywall to confirmation
2. **Restore**: Uninstall/reinstall, restore purchases
3. **Cancel**: Cancel subscription, verify access until period end
4. **Upgrade/Downgrade**: Change between monthly/annual
5. **Network failure**: Test offline handling

### Debug Logging

Debug logging is enabled automatically in development. Check console for `[RevenueCat]` messages.

---

## Platform Differences

| Feature | iOS | Android | Web |
|---------|-----|---------|-----|
| Native Paywall | ✅ | ✅ | ❌ (uses custom) |
| Customer Center | ✅ | ✅ | ❌ (uses Stripe portal) |
| Restore Purchases | ✅ | ✅ | N/A |
| Subscription Management | ✅ (native) | ✅ (native) | ✅ (Stripe portal) |

---

## Migration from Stripe

If users have existing Stripe subscriptions:

1. Backend validates both RevenueCat entitlements AND Stripe subscriptions
2. `useProAccess()` checks RevenueCat first, falls back to backend tier
3. Existing web subscribers continue using Stripe
4. New native users use RevenueCat

---

## Files Created

```
frontend/src/
├── services/revenueCat/
│   ├── revenueCatService.js    # Core SDK wrapper
│   └── README.md               # This file
├── context/
│   └── RevenueCatContext.jsx   # React context + hooks
├── components/Subscription/
│   ├── index.js                # Exports
│   ├── Paywall.jsx            # Paywall components
│   └── CustomerCenter.jsx      # Subscription management
└── hooks/
    └── useEntitlement.js       # Entitlement hooks
```

---

## Support

- RevenueCat Docs: https://docs.revenuecat.com
- RevenueCat Support: https://www.revenuecat.com/support
- Orbit Learn Support: support@orbitlearn.app
