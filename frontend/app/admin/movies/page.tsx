"use client"

import { useEffect, useState } from "react"
import { adminApi, movieApi } from "@/lib/api"
import Link from "next/link"
import { Plus, Edit, Trash2, Loader2, Play } from "lucide-react"

export default function AdminMoviesPage() {
  const [movies, setMovies] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  useEffect(() => {
    fetchMovies()
  }, [])

  async function fetchMovies() {
    try {
      setIsLoading(true)
      const { data } = await adminApi.getMovies({ take: 50 })
      setMovies(data.movies || [])
    } catch (error) {
      console.error("Failed to fetch movies", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this movie?")) return
    
    try {
      setIsDeleting(id)
      await movieApi.remove(id)
      setMovies(movies.filter(m => m.id !== id))
    } catch (error) {
      console.error("Failed to delete movie", error)
      alert("Failed to delete movie")
    } finally {
      setIsDeleting(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Movies Manager</h1>
          <p className="text-zinc-400 mt-1">Manage the platform's video content</p>
        </div>
        <Link
          href="/admin/movies/new"
          className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Movie</span>
        </Link>
      </div>

      <div className="bg-zinc-900 border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="p-4 font-medium text-zinc-400">Movie</th>
                <th className="p-4 font-medium text-zinc-400">Category</th>
                <th className="p-4 font-medium text-zinc-400">Year</th>
                <th className="p-4 font-medium text-zinc-400">Views</th>
                <th className="p-4 font-medium text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-zinc-500">
                    No movies found. Click "Add New Movie" to get started.
                  </td>
                </tr>
              ) : (
                movies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-12 h-16 bg-zinc-800 rounded bg-cover bg-center flex-shrink-0"
                          style={{ backgroundImage: `url(${movie.thumbnail})` }}
                        />
                        <div>
                          <p className="font-medium text-white">{movie.title}</p>
                          <div className="flex gap-2 mt-1">
                            {movie.isFeatured && <span className="text-[10px] uppercase bg-amber-500/20 text-amber-500 px-1.5 py-0.5 rounded">Featured</span>}
                            {movie.isTrending && <span className="text-[10px] uppercase bg-blue-500/20 text-blue-500 px-1.5 py-0.5 rounded">Trending</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs text-zinc-300">
                        {movie.category?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-400">{movie.year}</td>
                    <td className="p-4 text-zinc-400">
                      <div className="flex items-center space-x-1">
                        <Play className="w-4 h-4 text-zinc-500" />
                        <span>{movie.views.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        {/* Edit is not implemented in this demo, just a placeholder */}
                        <button className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(movie.id)}
                          disabled={isDeleting === movie.id}
                          className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors disabled:opacity-50"
                          title="Delete"
                        >
                          {isDeleting === movie.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
