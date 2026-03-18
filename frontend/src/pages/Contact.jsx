import { useState } from 'react'

export default function Contact() {
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-2">Contact Us</h1>
      <p className="text-slate-300 mb-8">Questions about orders, shipping, or products? Get in touch.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div>
          <h3 className="font-semibold text-white mb-2">Email</h3>
          <a href="mailto:support@rippednutrition.com" className="text-red-500 hover:underline">support@rippednutrition.com</a>
        </div>
        <div>
          <h3 className="font-semibold text-white mb-2">Shipping</h3>
          <p className="text-slate-300 text-sm">Free shipping on orders over Rs 15,000. Standard delivery 3–5 business days.</p>
        </div>
      </div>
      {sent ? (
        <div className="card p-6 text-center text-slate-300">
          Thanks for your message. We&apos;ll get back to you soon.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div>
            <label className="block font-medium text-white mb-1">Name</label>
            <input type="text" required className="input" />
          </div>
          <div>
            <label className="block font-medium text-white mb-1">Email</label>
            <input type="email" required className="input" />
          </div>
          <div>
            <label className="block font-medium text-white mb-1">Message</label>
            <textarea rows={4} required className="input" />
          </div>
          <button type="submit" className="btn-primary">Send</button>
        </form>
      )}
    </div>
  )
}
