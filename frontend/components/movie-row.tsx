"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import Link from "next/link"
import { movieApi } from "@/lib/api"

interface Movie {
  id: string
  title: string
  thumbnail: string
  year: number
  rating: number
}

interface MovieRowProps {
  title: string
  category: string
}

export function MovieRow({ title, category }: MovieRowProps) {
  const [movies, setMovies] = useState<Movie[]>([])
  const [scrollPosition, setScrollPosition] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchMovies() {
      try {
        let result: Movie[] = []
        if (category === "trending") {
          const { data } = await movieApi.getTrending()
          result = data.movies || []
        } else if (category === "latest") {
          const { data } = await movieApi.getAll({ take: 10 })
          result = data.movies || []
        } else {
          const { data } = await movieApi.getAll({ category, take: 10 })
          result = data.movies || []
        }
        setMovies(result)
      } catch (error) {
        console.error(`Failed to fetch movies for ${category}:`, error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchMovies()
  }, [category])

  const scroll = (direction: "left" | "right") => {
    const container = document.getElementById(`movie-row-${category}`)
    if (container) {
      const scrollAmount = 300
      const newPosition =
        direction === "left"
          ? scrollPosition - scrollAmount
          : scrollPosition + scrollAmount
      container.scrollTo({
        left: newPosition,
        behavior: "smooth",
      })
      setScrollPosition(newPosition)
    }
  }

  if (!isLoading && movies.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => scroll("left")}
            disabled={scrollPosition <= 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => scroll("right")}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div
        id={`movie-row-${category}`}
        className="flex space-x-4 overflow-x-auto no-scrollbar px-4 pb-4"
      >
        {movies.map((movie, index) => (
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="flex-shrink-0 w-48 group"
          >
            <Link href={`/movie/${movie.id}`}>
              <div className="relative overflow-hidden rounded-lg aspect-[2/3] mb-2">
                <div
                  className="w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundImage: `url(${movie.thumbnail})`,
                  }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Button size="icon" className="bg-primary hover:bg-primary/90">
                    <Play className="w-4 h-4" />
                  </Button>
                </div>
                <div className="absolute top-2 right-2 px-2 py-1 bg-black/70 rounded text-xs font-semibold">
                  ★ {movie.rating}
                </div>
              </div>
              <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {movie.title}
              </h3>
              <p className="text-sm text-muted-foreground">{movie.year}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
