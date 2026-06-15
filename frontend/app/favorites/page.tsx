"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { HeartOff, Play, Star, Heart } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { favoriteApi } from "@/lib/api"
import { useAuthStore } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"

interface Movie {
  id: string
  title: string
  thumbnail: string
  year: number
  rating: number
}

interface Favorite {
  id: string
  movie: Movie
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, isLoading: authLoading } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login")
      return
    }

    if (isAuthenticated) {
      favoriteApi.getAll()
        .then((res) => setFavorites(res.data))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [isAuthenticated, authLoading, router])

  const removeFavorite = async (movieId: string, e: React.MouseEvent) => {
    e.preventDefault() // prevent navigating to movie page
    try {
      await favoriteApi.remove(movieId)
      setFavorites(favorites.filter(f => f.movie.id !== movieId))
    } catch (error) {
      console.error("Failed to remove favorite", error)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <div className="h-8 w-48 bg-muted rounded animate-pulse mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-16">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-8 h-8 text-primary fill-primary" />
          <h1 className="text-3xl font-bold">My Favorites</h1>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-20">
            <HeartOff className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-bold mb-2">No favorites yet</h2>
            <p className="text-muted-foreground mb-6">
              You haven't added any movies to your favorites list.
            </p>
            <Button asChild>
              <Link href="/movies">Browse Movies</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {favorites.map((fav) => (
              <motion.div key={fav.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Link href={`/movie/${fav.movie.id}`} className="group block relative">
                  <div className="relative overflow-hidden rounded-xl aspect-[2/3] mb-3">
                    <div
                      className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url(${fav.movie.thumbnail})` }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                        <Play className="w-5 h-5 text-primary-foreground ml-1" />
                      </div>
                    </div>
                    {/* Remove button */}
                    <button
                      onClick={(e) => removeFavorite(fav.movie.id, e)}
                      className="absolute top-2 right-2 p-2 bg-black/60 hover:bg-destructive text-white rounded-full backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove from favorites"
                    >
                      <HeartOff className="w-4 h-4" />
                    </button>
                    {/* Rating */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-black/70 backdrop-blur-sm rounded text-xs font-bold text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {fav.movie.rating}
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {fav.movie.title}
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    {fav.movie.year}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
