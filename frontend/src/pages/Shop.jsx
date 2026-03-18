import { useEffect, useState } from 'react'
import { Link, useSearchParams, useParams } from 'react-router-dom'
import { products as productsApi } from '../api/client'
import { useCart } from '../context/CartContext'

export default function Shop() {
  const [searchParams] = useSearchParams()
  const { categorySlug: categorySlugParam } = useParams()
  const categorySlug = categorySlugParam || searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const brand = searchParams.get('brand') || ''
  const ordering = searchParams.get('ordering') || '-created_at'

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { addItem } = useCart()

  useEffect(() => {
    productsApi.categories().then(({ data }) => setCategories(data.results ?? data ?? []))
    productsApi.brands().then(({ data }) => setBrands(data.results ?? data ?? []))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { page, ordering }
    if (search) params.search = search
    if (brand) params.brand = brand
    if (searchParams.get('featured') === 'true') params.is_featured = true
    const cat = categories.find((c) => c.slug === categorySlug)
    if (cat) params.category = cat.id
    productsApi.list(params).then(({ data }) => {
      const list = data.results ?? data
      setProducts(list)
      setTotalPages(Math.ceil((data.count ?? list.length) / 12) || 1)
      setLoading(false)
    })
  }, [page, search, brand, ordering, categories, categorySlug])

  const getDefaultVariant = (p) => p.variants?.find((v) => v.is_default) || p.variants?.[0]
  const addToCart = (p) => {
    const v = getDefaultVariant(p)
    if (v) addItem({ productId: p.id, variantId: v.id, name: p.name, variantName: v.name, price: parseFloat(v.price), image: p.image_url, slug: p.slug, quantity: 1 })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-56 shrink-0">
          <div className="card p-4 sticky top-24">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-red-500" aria-hidden />
              Categories
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link
                  to="/shop"
                  className={`block w-full rounded-lg px-3 py-2.5 font-medium transition-all duration-200 ${
                    !categorySlug
                      ? 'bg-red-600/20 text-red-400 ring-1 ring-red-500/50'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  All
                </Link>
              </li>
              {categories.map((c) => {
                const isActive = categorySlug === c.slug
                return (
                  <li key={c.id}>
                    <Link
                      to={isActive ? '/shop' : `/shop/${c.slug}`}
                      className={`block w-full rounded-lg px-3 py-2.5 font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-red-600/20 text-red-400 ring-1 ring-red-500/50'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {c.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <h3 className="font-semibold text-white mt-6 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-red-500" aria-hidden />
              Brand
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link
                  to={categorySlug ? `/shop/${categorySlug}` : '/shop'}
                  className={`block w-full rounded-lg px-3 py-2.5 font-medium transition-all duration-200 ${
                    !brand ? 'bg-red-600/20 text-red-400 ring-1 ring-red-500/50' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  All
                </Link>
              </li>
              {brands.map((b) => {
                const isActive = brand === String(b.id)
                return (
                  <li key={b.id}>
                    <Link
                      to={categorySlug ? `/shop/${categorySlug}?brand=${b.id}` : `/shop?brand=${b.id}`}
                      className={`block w-full rounded-lg px-3 py-2.5 font-medium transition-all duration-200 ${
                        isActive ? 'bg-red-600/20 text-red-400 ring-1 ring-red-500/50' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {b.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <h3 className="font-semibold text-white mt-6 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-red-500" aria-hidden />
              Sort
            </h3>
            <select
              value={ordering}
              onChange={(e) => setSearchParams((p) => ({ ...Object.fromEntries(p), ordering: e.target.value }))}
              className="input text-sm"
            >
              <option value="-created_at">Newest</option>
              <option value="created_at">Oldest</option>
              <option value="name">Name A–Z</option>
              <option value="-name">Name Z–A</option>
            </select>
          </div>
        </aside>

        <div className="flex-1">
          {search && <p className="text-slate-400 mb-4">Search: &ldquo;{search}&rdquo;</p>}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-square bg-slate-700" />
                  <div className="p-4 h-24 bg-slate-800" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="text-center text-slate-400 py-12">No products found.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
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
                        <span className="font-bold text-red-500">Rs {(getDefaultVariant(p)?.price ?? 0).toLocaleString('en-PK')}</span>
                        <button onClick={() => addToCart(p)} className="btn-primary py-2 px-4 text-sm">Add to Cart</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  <button onClick={() => setPage((x) => Math.max(1, x - 1))} disabled={page <= 1} className="btn-secondary py-2 px-4 text-sm disabled:opacity-50">
                    Previous
                  </button>
                  <span className="py-2 px-4 text-slate-400">Page {page} of {totalPages}</span>
                  <button onClick={() => setPage((x) => Math.min(totalPages, x + 1))} disabled={page >= totalPages} className="btn-secondary py-2 px-4 text-sm disabled:opacity-50">
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
