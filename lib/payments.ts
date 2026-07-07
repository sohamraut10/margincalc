export function openRazorpayCheckout(options: {
  amount: number;
  name: string;
  description: string;
  onSuccess?: () => void;
}) {
  const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxx';

  // @ts-ignore
  const rzp = new (window as any).Razorpay({
    key,
    amount: options.amount,
    currency: 'INR',
    name: 'margincalc.in',
    description: options.description,
    handler: function (response: any) {
      console.log('Payment successful', response);
      if (options.onSuccess) options.onSuccess();
      alert(`Payment successful! Reference: ${response.razorpay_payment_id}\n\nIn production this would activate your subscription/report.`);
    },
    prefill: {
      name: 'F&O Trader',
      email: 'trader@example.com',
    },
    theme: {
      color: '#10b981',
    },
  });

  rzp.open();
}
