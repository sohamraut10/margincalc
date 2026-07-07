import Link from 'next/link';

export const metadata = {
  title: "F&O Tax Calculation India 2026 — Free Accurate Calculator",
  description: "Calculate your exact F&O tax liability in India. Includes STT, brokerage, GST, turnover for ITR-3. No more surprise tax bills.",
};

export default function FOTaxPage() {
  return (
    <div className="max-w-3xl mx-auto p-8 prose">
      <h1>F&O Tax Calculation in India (2026)</h1>
      
      <p className="lead">
        F&O income is taxed as <strong>business income</strong> under ITR-3, not capital gains. 
        Most traders file the wrong form and pay penalties.
      </p>

      <h2>How F&O Turnover is Calculated</h2>
      <ul>
        <li>Turnover = Sum of absolute values of all buy + sell transactions</li>
        <li>Options: Premium value × lots</li>
        <li>Futures: Contract value × lots</li>
        <li>If turnover &gt; ₹1 crore → Tax Audit is mandatory</li>
      </ul>

      <div className="bg-emerald-50 p-6 rounded-2xl not-prose my-8">
        <p className="font-semibold mb-2">Use our free tool:</p>
        <Link href="/" className="inline-block bg-emerald-600 text-white px-6 py-2 rounded-xl no-underline">
          Open F&O Charges + Turnover Calculator →
        </Link>
      </div>

      <h2>Key Charges in F&O</h2>
      <table>
        <thead><tr><th>Charge</th><th>Options</th><th>Futures</th></tr></thead>
        <tbody>
          <tr><td>STT</td><td>0.0625% on premium (sell)</td><td>0.0125% (sell)</td></tr>
          <tr><td>Brokerage</td><td>₹20/order</td><td>₹20 or 0.03%</td></tr>
          <tr><td>GST</td><td colSpan={2}>18% on brokerage + exchange + SEBI</td></tr>
        </tbody>
      </table>

      <p><Link href="/">Try the calculator now</Link> and bookmark it.</p>
    </div>
  );
}
