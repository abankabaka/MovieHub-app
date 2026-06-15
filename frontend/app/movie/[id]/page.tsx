"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Play,
  Heart,
  Star,
  Clock,
  Calendar,
  Globe,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { movieApi, favoriteApi } from "@/lib/api"
import { useAuthStore } from "@/lib/auth-store"
import { formatDuration } from "@/lib/utils"
import { useToast } from "@/components/ui/use-toast"

interface Movie {
  id: string
  title: string
  description: string
  thumbnail: string
  backdrop: string
  videoUrl: string
  trailerUrl: string
  year: number
  rating: number
  duration: number
  genre: string[]
  language: string
  country: string
  categoryId: string
  category: { id: string; name: string; slug: string }
  views: number
  isFeatured: boolean
  isTrending: boolean
}

export default function MoviePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { toast } = useToast()

  const { isAuthenticated } = useAuthStore()

  const [movie, setMovie] = useState<Movie | null>(null)
  const [relatedMovies, setRelatedMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  const fetchMovie = useCallback(async () => {
    try {
      setLoading(true)
      const [movieRes, relatedRes] = await Promise.all([
        movieApi.getById(id),
        movieApi.getRelated(id),
      ])
      setMovie(movieRes.data)
      setRelatedMovies(relatedRes.data)
    } catch {
      toast({
        title: "Error",
        description: "Failed to load movie details. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [id, toast])

  const checkFavorite = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await favoriteApi.check(id)
      setIsFavorited(res.data?.isFavorited ?? res.data === true)
    } catch {
      // silently fail
    }
  }, [id, isAuthenticated])

  useEffect(() => {
    fetchMovie()
    checkFavorite()
  }, [fetchMovie, checkFavorite])

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }
    try {
      setFavoriteLoading(true)
      if (isFavorited) {
        await favoriteApi.remove(id)
        setIsFavorited(false)
        toast({ title: "Removed from favorites" })
      } else {
        await favoriteApi.add(id)
        setIsFavorited(true)
        toast({ title: "Added to favorites" })
      }
    } catch {
      toast({
        title: "Error",
        description: "Could not update favorites.",
        variant: "destructive",
      })
    } finally {
      setFavoriteLoading(false)
    }
  }

  const scrollRelated = (direction: "left" | "right") => {
    const container = document.getElementById("related-movies-scroll")
    if (container) {
      const amount = 320
      container.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      })
    }
  }

  // ── Loading Skeleton ──────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="relative h-[70vh] overflow-hidden">
          <div className="absolute inset-0 bg-secondary animate-pulse" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <div className="relative z-10 container mx-auto px-4 h-full flex items-end pb-16">
            <div className="max-w-2xl w-full space-y-4">
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-12 w-96 bg-muted rounded animate-pulse" />
              <div className="flex gap-3">
                <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
                <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
                <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
              </div>
              <div className="h-20 w-full bg-muted rounded animate-pulse" />
              <div className="flex gap-4">
                <div className="h-12 w-36 bg-muted rounded-lg animate-pulse" />
                <div className="h-12 w-44 bg-muted rounded-lg animate-pulse" />
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-12 space-y-6">
          <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 w-48 aspect-[2/3] bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 flex flex-col items-center justify-center min-h-[60vh] text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h1 className="text-4xl font-bold text-foreground">
              Movie Not Found
            </h1>
            <p className="text-muted-foreground text-lg">
              The movie you&apos;re looking for doesn&apos;t exist or has been
              removed.
            </p>
            <Button asChild>
              <Link href="/movies">Browse Movies</Link>
            </Button>
          </motion.div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Backdrop Hero ────────────────────────────────── */}
      <section className="relative h-[75vh] md:h-[80vh] overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20 z-10" />
          <AnimatePresence>
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url(${movie.backdrop || movie.thumbnail})`,
              }}
            />
          </AnimatePresence>
        </div>

        {/* Content overlay */}
        <div className="relative z-20 container mx-auto px-4 h-full flex items-end pb-12 md:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-3xl"
          >
            {/* Back button */}
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm">Back</span>
            </button>

            {/* Category & badges */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {movie.category && (
                <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full border border-primary/30 backdrop-blur-sm">
                  {movie.category.name}
                </span>
              )}
              {movie.isTrending && (
                <span className="px-3 py-1 bg-orange-500/20 text-orange-400 text-xs font-semibold rounded-full border border-orange-500/30">
                  🔥 Trending
                </span>
              )}
              {movie.isFeatured && (
                <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded-full border border-yellow-500/30">
                  ⭐ Featured
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 leading-tight">
              {movie.title}
            </h1>

            {/* Meta info row */}
            <div className="flex flex-wrap items-center gap-4 mb-5 text-sm">
              <div className="flex items-center gap-1.5 text-yellow-400">
                <Star className="w-4 h-4 fill-yellow-400" />
                <span className="font-semibold">{movie.rating?.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>{movie.year}</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{formatDuration(movie.duration)}</span>
              </div>
              {movie.language && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Globe className="w-4 h-4" />
                  <span>{movie.language}</span>
                </div>
              )}
              {movie.country && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{movie.country}</span>
                </div>
              )}
            </div>

            {/* Genre tags */}
            {movie.genre && movie.genre.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genre.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 text-xs font-medium bg-white/10 text-foreground rounded-full border border-white/10 backdrop-blur-sm"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl line-clamp-4 md:line-clamp-none">
              {movie.description}
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                asChild
                className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-8 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
              >
                <Link href={`/watch/${movie.id}`}>
                  <Play className="w-5 h-5 fill-current" />
                  Watch Now
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={toggleFavorite}
                disabled={favoriteLoading}
                className={`gap-2 border-white/20 backdrop-blur-sm transition-all ${
                  isFavorited
                    ? "bg-red-500/20 border-red-500/40 text-red-400 hover:bg-red-500/30 hover:text-red-300"
                    : "hover:bg-white/10"
                }`}
              >
                {favoriteLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Heart
                    className={`w-5 h-5 transition-all ${
                      isFavorited ? "fill-red-400 text-red-400" : ""
                    }`}
                  />
                )}
                {isFavorited ? "Favorited" : "Add to Favorites"}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Movie Details Section ────────────────────────── */}
      <section className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="grid md:grid-cols-3 gap-8"
        >
          {/* Full description */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Synopsis</h2>
            <p className="text-muted-foreground leading-relaxed text-base">
              {movie.description}
            </p>
          </div>

          {/* Details sidebar */}
          <div className="space-y-4">
            <div className="bg-secondary/30 backdrop-blur-sm rounded-xl border border-white/5 p-6 space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Details</h3>
              <div className="space-y-3 text-sm">
                {movie.category && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <span className="text-foreground font-medium">
                        {movie.category.name}
                      </span>
                    </div>
                    <div className="border-t border-white/5" />
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Release Year</span>
                  <span className="text-foreground font-medium">
                    {movie.year}
                  </span>
                </div>
                <div className="border-t border-white/5" />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="text-foreground font-medium">
                    {formatDuration(movie.duration)}
                  </span>
                </div>
                <div className="border-t border-white/5" />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating</span>
                  <span className="text-yellow-400 font-medium flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-yellow-400" />
                    {movie.rating?.toFixed(1)}
                  </span>
                </div>
                <div className="border-t border-white/5" />
                {movie.language && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Language</span>
                      <span className="text-foreground font-medium">
                        {movie.language}
                      </span>
                    </div>
                    <div className="border-t border-white/5" />
                  </>
                )}
                {movie.country && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Country</span>
                      <span className="text-foreground font-medium">
                        {movie.country}
                      </span>
                    </div>
                    <div className="border-t border-white/5" />
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Views</span>
                  <span className="text-foreground font-medium">
                    {movie.views?.toLocaleString() ?? "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Related Movies ───────────────────────────────── */}
      {relatedMovies.length > 0 && (
        <section className="container mx-auto px-4 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">
                More Like This
              </h2>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollRelated("left")}
                  className="border-white/10 hover:bg-white/10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollRelated("right")}
                  className="border-white/10 hover:bg-white/10"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div
              id="related-movies-scroll"
              className="flex gap-4 overflow-x-auto no-scrollbar pb-4"
            >
              {relatedMovies.map((rm, index) => (
                <motion.div
                  key={rm.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.8 + index * 0.05 }}
                  className="flex-shrink-0 w-48 group"
                >
                  <Link href={`/movie/${rm.id}`}>
                    <div className="relative overflow-hidden rounded-lg aspect-[2/3] mb-2">
                      <div
                        className="w-full h-full bg-cover bg-center bg-secondary transition-transform duration-500 group-hover:scale-110"
                        style={{
                          backgroundImage: `url(${rm.thumbnail})`,
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-lg shadow-primary/30 backdrop-blur-sm">
                          <Play className="w-5 h-5 text-primary-foreground fill-primary-foreground ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 rounded text-xs font-semibold text-yellow-400 backdrop-blur-sm flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        {rm.rating?.toFixed(1)}
                      </div>
                    </div>
                    <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors text-sm">
                      {rm.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">{rm.year}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      )}

      <Footer />
    </div>
  )
}
