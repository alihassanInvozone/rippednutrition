import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-6">About Us</h1>
      <p className="text-slate-300 leading-relaxed mb-4">
        We are passionate about helping you reach your fitness goals. Our selection of protein and gym supplements
        is curated for quality, transparency, and results—whether you&apos;re building muscle, losing fat, or improving recovery.
      </p>
      <p className="text-slate-300 leading-relaxed mb-6">
        Every product we sell meets strict standards for ingredients and labeling. We partner with trusted brands
        and ship quickly so you can stay consistent with your nutrition.
      </p>
      <Link to="/shop" className="btn-primary">View Shop</Link>
    </div>
  )
}
