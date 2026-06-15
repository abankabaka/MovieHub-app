"use client"

import { useState, useEffect } from "react"
import { Play, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { movieApi } from "@/lib/api"

interface Movie {
  id: string
  title: string
  description: string
  thumbnail: string
  backdrop: string
  year: number
  rating: number
  duration: number
}

export function Hero() {
  const [currentMovie, setCurrentMovie] = useState(0)
  const [movies, setMovies] = useState<Movie[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchMovies() {
      try {
        const { data: featuredRes } = await movieApi.getFeatured()
        const featured = featuredRes?.movies || []
        if (featured && featured.length > 0) {
          setMovies(featured)
        } else {
          const { data: trendingRes } = await movieApi.getTrending()
          const trending = trendingRes?.movies || []
          if (trending && trending.length > 0) {
            setMovies(trending)
          }
        }
      } catch (error) {
        console.error("Failed to fetch hero movies:", error)
        try {
          const { data: trendingRes } = await movieApi.getTrending()
          const trending = trendingRes?.movies || []
          if (trending && trending.length > 0) {
            setMovies(trending)
          }
        } catch {
          console.error("Failed to fetch fallback trending movies")
        }
      } finally {
        setIsLoading(false)
      }
    }
    fetchMovies()
  }, [])

  useEffect(() => {
    if (movies.length === 0) return
    const interval = setInterval(() => {
      setCurrentMovie((prev) => (prev + 1) % movies.length)
    }, 8000)
    return () => clearInterval(interval)
  }, [movies.length])

  if (isLoading) {
    return (
      <section className="relative h-[80vh] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        <div className="absolute inset-0 animate-pulse bg-muted/20" />
        <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl space-y-4">
            <div className="h-6 w-48 bg-muted/30 rounded-full animate-pulse" />
            <div className="h-16 w-96 bg-muted/30 rounded-lg animate-pulse" />
            <div className="h-20 w-full bg-muted/20 rounded-lg animate-pulse" />
            <div className="flex space-x-4">
              <div className="h-12 w-36 bg-muted/30 rounded-lg animate-pulse" />
              <div className="h-12 w-36 bg-muted/20 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (movies.length === 0) return null

  const movie = movies[currentMovie]

  return (
    <section className="relative h-[80vh] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: `url(${movie.backdrop})`,
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-2xl"
        >
          <div className="flex items-center space-x-4 mb-4">
            <span className="px-3 py-1 bg-primary text-primary-foreground text-sm font-semibold rounded-full">
              Featured
            </span>
            <span className="text-muted-foreground">{movie.year}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">{movie.duration} min</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-yellow-400">★ {movie.rating}</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-4">
            {movie.title}
          </h1>

          <p className="text-lg text-muted-foreground mb-8 line-clamp-3">
            {movie.description}
          </p>

          <div className="flex items-center space-x-4">
            <Button size="lg" className="gap-2" asChild>
              <a href={`/watch/${movie.id}`}>
                <Play className="w-5 h-5" />
                Watch Now
              </a>
            </Button>
            <Button size="lg" variant="outline" className="gap-2" asChild>
              <a href={`/movie/${movie.id}`}>
                <Info className="w-5 h-5" />
                More Info
              </a>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
        {movies.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentMovie(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentMovie ? "bg-primary w-8" : "bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
    </section>
  )
}
