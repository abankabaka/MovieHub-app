"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { History, Play, Trash2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { watchHistoryApi } from "@/lib/api"
import { useAuthStore } from "@/lib/auth-store"

interface Movie {
  id: string
  title: string
  thumbnail: string
  duration: number
}

interface WatchHistory {
  id: string
  progress: number
  completed: boolean
  updatedAt: string
  movie: Movie
}

export default function WatchHistoryPage() {
  const [history, setHistory] = useState<WatchHistory[]>([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated, isLoading: authLoading } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login")
      return
    }

    if (isAuthenticated) {
      watchHistoryApi.getAll()
        .then((res) => setHistory(res.data))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [isAuthenticated, authLoading, router])

  const removeHistory = async (movieId: string, e: React.MouseEvent) => {
    e.preventDefault()
    try {
      await watchHistoryApi.remove(movieId)
      setHistory(history.filter(h => h.movie.id !== movieId))
    } catch (error) {
      console.error("Failed to remove from history", error)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <div className="h-8 w-48 bg-muted rounded animate-pulse mb-8" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        </main>
      </div>
    )
  }

  const continueWatching = history.filter(h => !h.completed && h.progress > 0)
  const completed = history.filter(h => h.completed)

  const renderSection = (title: string, items: WatchHistory[]) => {
    if (items.length === 0) return null

    return (
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const progressPercent = item.movie.duration > 0 
              ? Math.min(100, Math.round((item.progress / (item.movie.duration * 60)) * 100))
              : 0

            return (
              <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Link href={`/watch/${item.movie.id}`} className="group block">
                  <div className="flex bg-secondary rounded-xl overflow-hidden hover:bg-secondary/80 transition-colors border border-border/50 hover:border-primary/50 relative">
                    
                    <div 
                      className="w-1/3 aspect-[2/3] sm:aspect-auto bg-cover bg-center relative"
                      style={{ backgroundImage: `url(${item.movie.thumbnail})` }}
                    >
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                        <Play className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>

                    <div className="w-2/3 p-4 flex flex-col justify-between relative">
                      <button
                        onClick={(e) => removeHistory(item.movie.id, e)}
                        className="absolute top-2 right-2 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors z-10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div>
                        <h3 className="font-semibold text-lg line-clamp-2 mb-1 pr-8">{item.movie.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.updatedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-primary font-medium">
                            {item.completed ? "Completed" : `${progressPercent}%`}
                          </span>
                          <span className="text-muted-foreground">{item.movie.duration}m</span>
                        </div>
                        <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${item.completed ? 'bg-green-500' : 'bg-primary'}`}
                            style={{ width: `${item.completed ? 100 : progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 pt-24 pb-16">
        <div className="flex items-center gap-3 mb-8">
          <History className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold">Watch History</h1>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-20">
            <History className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-bold mb-2">No watch history</h2>
            <p className="text-muted-foreground mb-6">
              You haven't watched any movies yet.
            </p>
            <Link href="/movies" className="text-primary hover:underline">
              Start exploring
            </Link>
          </div>
        ) : (
          <>
            {renderSection("Continue Watching", continueWatching)}
            {renderSection("Completed", completed)}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
