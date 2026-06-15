"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import ReactPlayer from "react-player"
import { movieApi, watchHistoryApi } from "@/lib/api"
import { useAuthStore } from "@/lib/auth-store"

interface Movie {
  id: string
  title: string
  videoUrl: string
  duration: number
}

export default function WatchPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { isAuthenticated } = useAuthStore()

  const [movie, setMovie] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const playerRef = useRef<ReactPlayer>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const { data } = await movieApi.getById(id)
        setMovie(data)
        
        // Init watch history if authenticated
        if (isAuthenticated) {
          try {
            await watchHistoryApi.create({ movieId: id })
          } catch (e) {
            // Might already exist, that's fine
          }
        }
      } catch {
        setError("Failed to load video")
      } finally {
        setLoading(false)
      }
    }
    fetchMovie()

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }
  }, [id, isAuthenticated])

  const handleProgress = (state: { playedSeconds: number }) => {
    // Only update API every 30 seconds to avoid spamming
    if (Math.floor(state.playedSeconds) % 30 === 0 && isAuthenticated) {
      watchHistoryApi.update(id, { progress: Math.floor(state.playedSeconds) }).catch(() => {})
    }
  }

  const handleEnded = () => {
    if (isAuthenticated) {
      watchHistoryApi.update(id, { completed: true }).catch(() => {})
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white space-y-4">
        <p className="text-xl">{error || "Movie not found"}</p>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black relative group">
      {/* Top Bar (visible on hover or pause) */}
      <div className="absolute top-0 left-0 right-0 p-6 z-50 bg-gradient-to-b from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="text-lg font-medium">{movie.title}</span>
        </button>
      </div>

      {/* Video Player */}
      <div className="w-full h-screen">
        <ReactPlayer
          ref={playerRef}
          url={movie.videoUrl}
          width="100%"
          height="100%"
          controls
          playing
          onProgress={handleProgress}
          onEnded={handleEnded}
          config={{
            file: {
              attributes: {
                controlsList: 'nodownload'
              }
            }
          }}
        />
      </div>
    </div>
  )
}
