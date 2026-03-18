const faqs = [
  { q: 'What payment methods do you accept?', a: 'We accept major credit cards, PayPal, and Apple Pay. All transactions are secured with SSL encryption.' },
  { q: 'How long does shipping take?', a: 'Standard shipping takes 3–5 business days. Free shipping on orders over Rs 15,000. Express options are available at checkout.' },
  { q: 'Can I return or exchange a product?', a: 'Unopened products can be returned within 30 days for a full refund. Contact us for a return label and instructions.' },
  { q: 'Are your supplements third-party tested?', a: 'We work with brands that provide transparency; many products are third-party tested for quality and purity.' },
  { q: 'Do you offer subscriptions?', a: 'Yes. Subscribe to your favorite products and save. You can pause or cancel anytime from your account.' },
]

export default function FAQ() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Frequently Asked Questions</h1>
      <ul className="space-y-6">
        {faqs.map((faq, i) => (
          <li key={i} className="card p-6">
            <h3 className="font-semibold text-white mb-2">{faq.q}</h3>
            <p className="text-slate-300 text-sm">{faq.a}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
