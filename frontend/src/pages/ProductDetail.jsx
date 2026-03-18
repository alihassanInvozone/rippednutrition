import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { products as productsApi, reviews as reviewsApi } from '../api/client'
import { useCart } from '../context/CartContext'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    document.title = 'Product | Ripped Nutrition'
    productsApi.get(slug).then(({ data }) => {
      const variantsList = Array.isArray(data.variants) ? data.variants : (data.variants?.results ?? [])
      const productWithVariants = { ...data, variants: variantsList }
      setProduct(productWithVariants)
      const defaultOrFirst = variantsList.find((v) => v.is_default) || variantsList[0]
      setSelectedVariant(defaultOrFirst || null)
      setLoading(false)
      document.title = (data.meta_title || data.name) + ' | Ripped Nutrition'
      reviewsApi.list({ product: data.id }).then(({ data: rev }) => setReviews(Array.isArray(rev) ? rev : rev.results || [])).catch(() => setReviews([]))
    }).catch(() => setLoading(false))
  }, [slug])

  if (loading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse h-96 bg-slate-700 rounded-xl" />
      </div>
    )
  }

  const addToCart = () => {
    if (!selectedVariant) return
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      variantName: selectedVariant.name,
      price: parseFloat(selectedVariant.price),
      image: product.image_url,
      slug: product.slug,
      quantity,
    })
  }

  const images = product.images?.length ? product.images : (product.image_url ? [{ image: product.image_url }] : [])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4 relative">
          {product.percentage_off > 0 && (
            <span className="absolute top-0 left-0 z-10 bg-red-600 text-white text-sm font-bold px-3 py-1.5 rounded shadow">
              {product.percentage_off}% OFF
            </span>
          )}
          <div className="aspect-square rounded-xl bg-slate-800 overflow-hidden">
            {images[0]?.image ? (
              <img src={images[0].image?.startsWith('http') ? images[0].image : images[0].image} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">💪</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border-2 border-slate-600">
                  <img src={img.image?.startsWith('http') ? img.image : img.image} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-white">{product.name}</h1>
          {product.brand && <p className="text-slate-400 mt-1">{product.brand.name}</p>}
          <p className="mt-4 text-slate-300">{product.short_description || product.description}</p>

          {product.variants?.length > 0 && (
            <div className="mt-6">
              <label className="block font-medium text-white mb-2">
                {product.variants.length > 1 ? 'Variant' : 'Price'}
              </label>
              {product.variants.length > 1 ? (
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition ${
                        selectedVariant?.id === v.id ? 'border-red-600 bg-red-900/30 text-red-400' : 'border-slate-600 hover:border-red-500'
                      }`}
                    >
                      {v.name} — Rs {Number(v.price).toLocaleString('en-PK')}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-slate-300">
                  {selectedVariant?.name && <span className="text-white font-medium">{selectedVariant.name}</span>}
                  {selectedVariant?.name && selectedVariant?.price != null && ' — '}
                  {selectedVariant?.price != null && selectedVariant?.price !== ''
                    ? `Rs ${Number(selectedVariant.price).toLocaleString('en-PK')}`
                    : 'Price not set'}
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <label className="font-medium text-white">Quantity</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
              className="input w-24"
            />
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-2xl font-bold text-red-500">
              {selectedVariant != null && selectedVariant.price != null && selectedVariant.price !== ''
                ? `Rs ${(Number(selectedVariant.price) * quantity).toLocaleString('en-PK')}`
                : product.variants?.length === 0
                  ? 'No pricing set. Add variants in the admin.'
                  : 'Rs 0'}
            </span>
            {selectedVariant?.compare_at_price && Number(selectedVariant.compare_at_price) > 0 && (
              <span className="text-slate-400 line-through">Rs {Number(selectedVariant.compare_at_price).toLocaleString('en-PK')}</span>
            )}
          </div>

          <div className="mt-6 flex gap-4">
            <button onClick={addToCart} className="btn-primary flex-1 py-3" disabled={!selectedVariant}>
              Add to Cart
            </button>
            <Link to="/checkout" className="btn-outline py-3" onClick={(e) => { addToCart(); }}>
              Buy Now
            </Link>
          </div>

          {product.calories_per_serving != null && (
            <div className="mt-8 card p-4">
              <h3 className="font-semibold text-white mb-2">Nutrition (per serving)</h3>
              <ul className="text-sm text-slate-300 space-y-1">
                {product.serving_size && <li>Serving size: {product.serving_size}</li>}
                {product.calories_per_serving != null && <li>Calories: {product.calories_per_serving}</li>}
                {product.protein_per_serving != null && <li>Protein: {product.protein_per_serving}g</li>}
              </ul>
            </div>
          )}

          {product.ingredients && (
            <div className="mt-4 card p-4">
              <h3 className="font-semibold text-white mb-2">Ingredients</h3>
              <p className="text-sm text-slate-300 whitespace-pre-wrap">{product.ingredients}</p>
            </div>
          )}
        </div>
      </div>

      {product.benefits && (
        <div className="mt-12 card p-6">
          <h2 className="text-xl font-bold text-white mb-4">Benefits</h2>
          <p className="text-slate-300 whitespace-pre-wrap">{product.benefits}</p>
        </div>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-bold text-white mb-4">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-slate-400">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex gap-1 text-red-500 mb-1">{Array.from({ length: r.rating }).map((_, i) => <span key={i}>★</span>)}</div>
                {r.title && <p className="font-medium text-white">{r.title}</p>}
                <p className="text-slate-300 text-sm">{r.body}</p>
                <p className="text-slate-400 text-xs mt-2">— {r.author_name}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
