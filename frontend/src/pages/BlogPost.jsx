import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { blog } from '../api/client'

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    blog.get(slug).then(({ data }) => { setPost(data); setLoading(false); }).catch(() => setLoading(false))
  }, [slug])

  if (loading || !post) {
    return <div className="max-w-3xl mx-auto px-4 py-12"><div className="animate-pulse h-96 bg-slate-700 rounded-xl" /></div>
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/blog" className="text-red-500 hover:underline text-sm mb-4 inline-block">← Blog</Link>
      {post.image && <img src={post.image} alt={post.title} className="w-full rounded-xl mb-6" />}
      <h1 className="text-3xl font-bold text-white">{post.title}</h1>
      <p className="text-slate-400 text-sm mt-2">{post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}</p>
      <div className="mt-6 max-w-none text-slate-300 whitespace-pre-wrap">{post.content}</div>
    </article>
  )
}
