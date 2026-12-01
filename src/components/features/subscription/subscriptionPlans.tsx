import { useState } from 'react';

// Types
interface SubscriptionFeatures {
  analytics: boolean;
  weekly_filters: boolean;
  templates: boolean;
  export_data: boolean;
  discount?: string;
}

interface SubscriptionPlan {
  id: number;
  name: string;
  duration_months: number;
  price_usd: number;
  price_lbp: number | null;
  features: SubscriptionFeatures;
}

interface PaymentMethod {
  id: number;
  code: string;
  name: string;
  requires_manual_verification: boolean;
  instructions: string | null;
}

// Mock data
const MOCK_PLANS: SubscriptionPlan[] = [
  {
    id: 1,
    name: 'Monthly Pro',
    duration_months: 1,
    price_usd: 5.99,
    price_lbp: 895000,
    features: {
      analytics: true,
      weekly_filters: true,
      templates: true,
      export_data: true
    }
  },
  {
    id: 2,
    name: 'Yearly Pro',
    duration_months: 12,
    price_usd: 65.99,
    price_lbp: 8950000,
    features: {
      analytics: true,
      weekly_filters: true,
      templates: false,
      export_data: true,
      discount: '8% OFF'
    }
  }
];

const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 1,
    code: 'wish',
    name: 'Wish Card',
    requires_manual_verification: false,
    instructions: 'Pay securely with your Wish card. Payment is processed instantly.'
  },
  {
    id: 2,
    code: 'omt',
    name: 'OMT Cash Transfer',
    requires_manual_verification: true,
    instructions: 'Visit any OMT branch and transfer to: Account 123456789. Upload receipt after payment.'
  }
];

export default function SubscriptionPlans() {
  const [plans] = useState<SubscriptionPlan[]>(MOCK_PLANS);//setPlans
  const [paymentMethods] = useState<PaymentMethod[]>(MOCK_PAYMENT_METHODS);//setPaymentMethods
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  //const [currency, setCurrency] = useState<'USD' | 'LBP'>('USD');
  const currency = 'USD'; // Hardcoded to USD for now
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [omtReference, setOmtReference] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    if (!selectedPlan || !selectedPaymentMethod) return;

    setProcessing(true);

    try {
      if (selectedPaymentMethod.code === 'wish') {
        // TODO: Integrate Wish payment gateway
        await processWishPayment();
      } else if (selectedPaymentMethod.code === 'omt') {
        await processOMTPayment();
      }
    } catch (err) {
      console.error('Payment error:', err);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const processWishPayment = async () => {
    // Simulate Wish payment
    console.log('Processing Wish payment...');
    
    // TODO: Call Wish API here
    // const response = await wishAPI.processPayment({ ... });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    alert('This payment method isn’t live yet.');
    setShowPaymentModal(false);
  };

  const processOMTPayment = async () => {
    if (!receiptFile || !omtReference) {
      alert('Please upload receipt and enter OMT reference number');
      return;
    }

    // TODO: Upload receipt to storage
    console.log('Uploading OMT receipt...');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    alert('✅ Receipt uploaded! This payment method isn’t live yet.');
    setShowPaymentModal(false);
  };

  const formatPrice = (plan: SubscriptionPlan) => {
    if (currency === 'USD') {
      return `$${plan.price_usd}`;
    }
    return `${plan.price_lbp?.toLocaleString()} LBP`;
  };

  /*const getSavings = (plan: SubscriptionPlan) => {
    if (plan.duration_months === 12) {
      const monthlyPrice = currency === 'USD' ? 9.99 : 895000;
      const yearlyTotal = monthlyPrice * 12;
      const actualPrice = currency === 'USD' ? plan.price_usd : plan.price_lbp || 0;
      const savings = yearlyTotal - actualPrice;
      return currency === 'USD' 
        ? `Save $${savings.toFixed(2)}/year`
        : `Save ${savings.toLocaleString()} LBP/year`;
    }
    return null;
  };*/

  return (
    <div className="max-w-4xl mx-auto pt-0 p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 text-white">Upgrade Plan</h1>
        <p className="text-white text-lg">
          Unlock advanced analytics, workout templates, and more
        </p>

        {/* Currency Toggle */}
        {/*<div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={() => setCurrency('USD')}
            className={`px-6 py-2 rounded-full font-medium transition ${
              currency === 'USD'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            USD ($)
          </button>
          <button
          disabled
            onClick={() => setCurrency('LBP')}
            className={`px-6 py-2 rounded-full font-medium transition ${
              currency === 'LBP'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Lebanese Lira (LBP)
          </button>
        </div>*/}
      </div>

      {/* Pricing Plans */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {plans.map(plan => {
          const isYearly = plan.duration_months === 12;
          //const savings = getSavings(plan);

          return (
            <div
              key={plan.id}
              className={`flex flex-col relative bg-[#1a1a2e] rounded-2xl shadow-lg p-8 border-2 transition hover:shadow-xl ${
                isYearly ? 'border-blue-500' : 'border-gray-600'
              }`}
            ><div className='flex-1'>
              {isYearly && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2 text-gray-300">{plan.name}</h3>
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {formatPrice(plan)}
                </div>
                {/*<p className="text-gray-500">
                  per {plan.duration_months === 1 ? 'month' : 'year'}
                </p>*/}
                {plan.features.discount && (
                  <p className="text-green-600 font-medium text-sm mt-2">
                    {/*savings it was a variable for savings*/ }
                    {plan.features.discount}
                  </p>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3 text-gray-300">
                  <span className="text-green-500 text-xl">✓</span>
                  <span>Advanced Analytics </span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <span className="text-green-500 text-xl">✓</span>
                  <span>Weekly & Yearly Filters</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <span className="text-green-500 text-xl">✓</span>
                  <span>Workout Templates</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <span className="text-green-500 text-xl">✓</span>
                  <span>Quick Stats</span>
                </li>
                <li className="flex items-center gap-3 text-gray-300">
                  <span className="text-green-500 text-xl">✓</span>
                  <span>Priority Support</span>
                </li>
              </ul>
</div>
              <button
                onClick={() => handleSelectPlan(plan)}
                className={`w-full py-3 rounded-lg font-medium transition ${
                  isYearly
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Choose {plan.name}
              </button>
            </div>
          );
        })}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowPaymentModal(false)}
          />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full z-50 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Complete Payment</h2>
            
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{selectedPlan.name}</span>
                <span className="text-xl font-bold text-blue-600">
                  {formatPrice(selectedPlan)}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {selectedPlan.duration_months} month{selectedPlan.duration_months > 1 ? 's' : ''} subscription
              </p>
            </div>

            <div className="mb-6">
              <h3 className="font-medium mb-3">Select Payment Method</h3>
              <div className="space-y-3">
                {paymentMethods.map(method => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPaymentMethod(method)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition ${
                      selectedPaymentMethod?.id === method.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-medium mb-1">{method.name}</div>
                    <div className="text-sm text-gray-600">{method.instructions}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* OMT Upload Form */}
            {selectedPaymentMethod?.code === 'omt' && (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    OMT Reference Number *
                  </label>
                  <input
                    type="text"
                    value={omtReference}
                    onChange={(e) => setOmtReference(e.target.value)}
                    placeholder="Enter OMT receipt number"
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Upload Receipt *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                  {receiptFile && (
                    <p className="text-sm text-green-600 mt-1">
                      ✓ {receiptFile.name}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePayment}
                disabled={processing || !selectedPaymentMethod}
                className={`flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium ${
                  processing || !selectedPaymentMethod ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {processing ? 'Processing...' : 'Pay Now'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}