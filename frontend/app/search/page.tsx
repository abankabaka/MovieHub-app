"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Search, Play, Star, Film, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { movieApi } from "@/lib/api"
import { motion } from "framer-motion"

interface Movie {
  id: string
  title: string
  description: string
  thumbnail: string
  year: number
  rating: number
  duration: number
  genre: string[]
  language: string
  category?: { id: string; name: string }
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] rounded-xl bg-secondary/60" />
      <div className="mt-3 space-y-2">
        <div className="h-4 bg-secondary/60 rounded w-3/4" />
        <div className="h-3 bg-secondary/40 rounded w-1/2" />
      </div>
    </div>
  )
}

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get("q") || ""

  const [movies, setMovies] = useState<Movie[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(query)

  useEffect(() => {
    if (!query) {
      setIsLoading(false)
      return
    }

    const fetchMovies = async () => {
      setIsLoading(true)
      try {
        const { data } = await movieApi.getAll({ search: query, take: 20 })
        setMovies(data.movies || data || [])
        setTotal(data.total || (data.movies ? data.movies.length : 0))
      } catch (error) {
        console.error("Failed to search movies:", error)
        setMovies([])
        setTotal(0)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMovies()
  }, [query])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchInput.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchInput)}`
    }
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-24 pb-12">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mx-auto text-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Search className="w-4 h-4" />
              Search Results
            </div>
            {query ? (
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                Results for{" "}
                <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  &ldquo;{query}&rdquo;
                </span>
              </h1>
            ) : (
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Search Movies
              </h1>
            )}
            {!isLoading && query && (
              <p className="text-muted-foreground mt-2">
                {total} {total === 1 ? "movie" : "movies"} found
              </p>
            )}
          </motion.div>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            onSubmit={handleSearch}
            className="max-w-xl mx-auto flex items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="Search for movies, genres, actors..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-12 h-12 bg-secondary/50 border-secondary hover:border-primary/40 focus:border-primary rounded-xl text-base"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 font-semibold"
            >
              Search
            </Button>
          </motion.form>
        </div>
      </section>

      {/* Results */}
      <section className="container mx-auto px-4 pb-16 min-h-[40vh]">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : movies.length > 0 ? (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          >
            {movies.map((movie) => (
              <motion.div key={movie.id} variants={item}>
                <Link href={`/movie/${movie.id}`} className="group block">
                  <div className="relative overflow-hidden rounded-xl aspect-[2/3] mb-3 ring-1 ring-white/5 group-hover:ring-primary/40 transition-all duration-300">
                    <div
                      className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{
                        backgroundImage: `url(${movie.thumbnail})`,
                        backgroundColor: "hsl(var(--secondary))",
                      }}
                    />
                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-end p-4">
                      <Button
                        size="icon"
                        className="bg-primary/90 hover:bg-primary shadow-lg shadow-primary/25 mb-3 scale-90 group-hover:scale-100 transition-transform"
                      >
                        <Play className="w-5 h-5" />
                      </Button>
                      <p className="text-xs text-white/80 text-center line-clamp-2">
                        {movie.description}
                      </p>
                    </div>
                    {/* Rating Badge */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/70 backdrop-blur-sm rounded-lg text-xs font-bold text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {movie.rating}
                    </div>
                    {/* Genre pill */}
                    {movie.genre && movie.genre[0] && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-primary/80 backdrop-blur-sm rounded-lg text-xs font-medium text-white">
                        {movie.genre[0]}
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {movie.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{movie.year}</span>
                    {movie.duration && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                        <span>{movie.duration} min</span>
                      </>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : query ? (
          /* No Results */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mb-6">
              <Film className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              No results found
            </h2>
            <p className="text-muted-foreground text-center max-w-md mb-8">
              We couldn&apos;t find any movies matching &ldquo;{query}&rdquo;.
              Try different keywords or explore our categories.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Button asChild variant="default" className="rounded-xl">
                <Link href="/categories">
                  Browse Categories
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/movies">View All Movies</Link>
              </Button>
            </div>
          </motion.div>
        ) : (
          /* No Query */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <Search className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              What are you looking for?
            </h2>
            <p className="text-muted-foreground text-center max-w-md">
              Enter a movie title, genre, or actor name to discover your next
              favorite film.
            </p>
          </motion.div>
        )}
      </section>
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Suspense
        fallback={
          <div className="pt-24 container mx-auto px-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>
        }
      >
        <SearchResults />
      </Suspense>
      <Footer />
    </div>
  )
}
