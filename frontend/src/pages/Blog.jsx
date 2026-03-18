import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { blog } from '../api/client'

export default function Blog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    blog.list().then(({ data }) => {
      setPosts(data.results ?? data ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Blog & Guides</h1>
      <p className="text-slate-300 mb-10">Fitness tips, supplement guides, and training advice.</p>
      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => <div key={i} className="card p-6 h-40 animate-pulse bg-slate-800" />)}
        </div>
      ) : posts.length === 0 ? (
        <p className="text-slate-400">No posts yet. Check back soon.</p>
      ) : (
        <ul className="space-y-6">
          {posts.map((p) => (
            <li key={p.id}>
              <Link to={`/blog/${p.slug}`} className="card p-6 block hover:shadow-md transition">
                {p.image && <img src={p.image} alt={p.title} className="w-full h-48 object-cover rounded-lg mb-4" />}
                <h2 className="text-xl font-semibold text-white hover:text-red-500">{p.title}</h2>
                <p className="text-slate-300 text-sm mt-1">{p.excerpt}</p>
                <p className="text-slate-400 text-xs mt-2">{p.published_at ? new Date(p.published_at).toLocaleDateString() : ''}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
