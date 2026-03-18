import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, reviews as reviewsApi } from '../api/client'
import { useCart } from '../context/CartContext'

const HERO_SLIDES = [
  { src: '/hero-banner.png', alt: 'Ripped Nutrition – Creatine and fitness supplements' },
  { src: '/hero-banner-whey.png', alt: 'Ripped Nutrition – Gold Standard Whey Protein' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const [testimonials, setTestimonials] = useState([])
  const [heroIndex, setHeroIndex] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    setFeaturedLoading(true)
    products
      .list({ in_stock: true, page_size: 100 })
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : (data?.results ?? [])
        const inStock = list.filter((p) => {
          const vars = p.variants ?? []
          return vars.some((v) => (v.stock ?? 0) > 0)
        })
        setFeatured(inStock)
      })
      .catch(() => setFeatured([]))
      .finally(() => setFeaturedLoading(false))
    reviewsApi.list().then(({ data }) => setTestimonials(Array.isArray(data) ? data.slice(0, 6) : (data.results || []).slice(0, 6)))
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)
    }, 5000)
    return () => clearInterval(t)
  }, [])

  const benefits = [
    { icon: '💪', title: 'Muscle Gain', text: 'Support lean muscle growth with high-quality protein.' },
    { icon: '🔥', title: 'Fat Loss', text: 'Aid your cut with thermogenics and appetite control.' },
    { icon: '⚡', title: 'Enhanced Recovery', text: 'BCAAs and post-workout formulas for faster recovery.' },
    { icon: '🎯', title: 'Performance', text: 'Pre-workout and creatine for strength and endurance.' },
  ]

  const getDefaultVariant = (p) => p.variants?.find((v) => v.is_default) || p.variants?.[0]
  const addToCart = (p) => {
    const v = getDefaultVariant(p)
    if (v) addItem({ productId: p.id, variantId: v.id, name: p.name, variantName: v.name, price: parseFloat(v.price), image: p.image_url, slug: p.slug, quantity: 1 })
  }

  return (
    <div>
      <section className="relative text-white overflow-hidden border-b border-slate-800 min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] flex items-center">
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, i) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                i === heroIndex ? 'opacity-100 z-0' : 'opacity-0 z-[-1]'
              }`}
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-black/50" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight drop-shadow-lg">
              Ripped Nutrition – Get Big!
            </h1>
            <p className="mt-4 text-lg text-slate-200 drop-shadow-md">
              Premium whey, creatine, pre-workout, and more.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop?featured=true" className="btn-primary text-lg px-8 py-4">
                Featured Products
              </Link>
              <Link to="/shop" className="btn border-2 border-red-600 text-red-500 hover:bg-red-600 hover:text-white px-8 py-4 text-lg rounded-lg font-semibold transition bg-black/40 backdrop-blur-sm">
                View All
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setHeroIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === heroIndex ? 'bg-red-500 scale-125' : 'bg-white/60 hover:bg-white/80'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <section className="py-16 banner-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-white mb-10">Featured Products</h2>
          {featuredLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-slate-700" />
                  <div className="p-4 h-24 bg-slate-800" />
                </div>
              ))}
            </div>
          ) : featured.length === 0 ? (
            <p className="text-center text-slate-400 py-8">No featured products in stock right now. Check back soon or browse all products.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => (
                <div key={p.id} className="card group relative">
                  {p.percentage_off > 0 && (
                    <span className="absolute top-2 left-2 z-10 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded shadow">
                      {p.percentage_off}% OFF
                    </span>
                  )}
                  <Link to={`/product/${p.slug}`} className="block aspect-square bg-slate-800 overflow-hidden">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-4xl">💪</div>
                    )}
                  </Link>
                  <div className="p-4">
                    <Link to={`/product/${p.slug}`} className="font-semibold text-white hover:text-red-500 line-clamp-2">{p.name}</Link>
                    <p className="text-sm text-slate-400 mt-1 line-clamp-2">{p.short_description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold text-red-500">
                        Rs {(getDefaultVariant(p)?.price ?? 0).toLocaleString('en-PK')}
                      </span>
                      <button onClick={() => addToCart(p)} className="btn-primary py-2 px-4 text-sm">
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-8">
            <Link to="/shop" className="btn-outline">View All Products</Link>
          </div>
        </div>
      </section>

      <section className="py-16 banner-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-white mb-10">Why Choose Ripped Nutrition</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((b) => (
              <div key={b.title} className="text-center text-slate-200">
                <span className="text-4xl">{b.icon}</span>
                <h3 className="mt-3 font-semibold text-white">{b.title}</h3>
                <p className="mt-1 text-slate-400 text-sm">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 banner-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-white mb-10">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.length ? testimonials.map((t) => (
              <div key={t.id} className="card p-6 text-slate-200">
                <div className="flex gap-1 text-red-500 mb-2">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <p className="text-slate-300 italic">&ldquo;{t.body}&rdquo;</p>
                <p className="mt-3 font-medium text-white">— {t.author_name}</p>
              </div>
            )) : [1, 2, 3].map((i) => (
              <div key={i} className="card p-6 text-slate-200">
                <div className="flex gap-1 text-red-500 mb-2">★★★★★</div>
                <p className="text-slate-300 italic">Great quality and fast shipping. Will order again!</p>
                <p className="mt-3 font-medium text-white">— Happy Customer</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
