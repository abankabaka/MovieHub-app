"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { categoryApi, movieApi, uploadApi } from "@/lib/api"
import { Loader2, Upload, ArrowLeft, Image as ImageIcon, Film } from "lucide-react"
import Link from "next/link"

export default function NewMoviePage() {
  const router = useRouter()
  const [categories, setCategories] = useState<any[]>([])
  
  // Form State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    year: new Date().getFullYear(),
    rating: 0,
    duration: 120,
    categoryId: "",
    genre: "",
    language: "English",
    country: "United States",
    isTrending: false,
    isFeatured: false,
  })

  // File State
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [backdropFile, setBackdropFile] = useState<File | null>(null)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const { data } = await categoryApi.getAll()
        setCategories(data)
        if (data.length > 0) {
          setFormData(prev => ({ ...prev, categoryId: data[0].id }))
        }
      } catch (err) {
        console.error("Failed to load categories", err)
      }
    }
    fetchCategories()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? Number(value) : value
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'video' | 'thumbnail' | 'backdrop') => {
    const file = e.target.files?.[0] || null
    if (type === 'video') setVideoFile(file)
    if (type === 'thumbnail') setThumbnailFile(file)
    if (type === 'backdrop') setBackdropFile(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    if (!videoFile || !thumbnailFile || !backdropFile) {
      setError("Please select all required files (video, thumbnail, backdrop)")
      return
    }

    try {
      setIsSubmitting(true)

      // 1. Upload files
      const [thumbRes, backRes, videoRes] = await Promise.all([
        uploadApi.uploadImage(thumbnailFile, 'thumbnail'),
        uploadApi.uploadImage(backdropFile, 'backdrop'),
        uploadApi.uploadVideo(videoFile)
      ])

      const thumbnailUrl = thumbRes.data.url
      const backdropUrl = backRes.data.url
      const videoUrl = videoRes.data.url

      // 2. Format data
      const movieData = {
        title: formData.title,
        description: formData.description,
        year: formData.year,
        rating: formData.rating,
        duration: formData.duration,
        categoryId: formData.categoryId,
        genre: formData.genre.split(',').map(g => g.trim()).filter(Boolean),
        language: formData.language,
        country: formData.country,
        isTrending: formData.isTrending,
        isFeatured: formData.isFeatured,
        videoUrl,
        thumbnail: thumbnailUrl,
        backdrop: backdropUrl,
      }

      // 3. Create movie
      await movieApi.create(movieData)

      // 4. Redirect
      router.push("/admin/movies")
      
    } catch (err: any) {
      console.error("Upload failed", err)
      setError(err.response?.data?.message || "Failed to create movie. Files might be too large.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center space-x-4">
        <Link href="/admin/movies" className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Add New Movie</h1>
          <p className="text-zinc-400 mt-1">Upload files and create a new database entry</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-zinc-900 border border-white/5 p-8 rounded-xl">
        
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/50 text-red-500 rounded-lg">
            {error}
          </div>
        )}

        {/* Media Uploads */}
        <div>
          <h2 className="text-xl font-bold border-b border-white/10 pb-2 mb-4">Media Files</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Video */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-400">Video File (.mp4)</label>
              <div className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors relative cursor-pointer">
                <input 
                  type="file" 
                  accept="video/*" 
                  onChange={(e) => handleFileChange(e, 'video')} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required
                />
                <Film className={`w-8 h-8 mb-2 ${videoFile ? 'text-amber-500' : 'text-zinc-500'}`} />
                <span className="text-sm font-medium">{videoFile ? videoFile.name : 'Upload Video'}</span>
              </div>
            </div>

            {/* Thumbnail */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-400">Thumbnail (Vertical)</label>
              <div className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors relative cursor-pointer">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleFileChange(e, 'thumbnail')} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required
                />
                <ImageIcon className={`w-8 h-8 mb-2 ${thumbnailFile ? 'text-amber-500' : 'text-zinc-500'}`} />
                <span className="text-sm font-medium">{thumbnailFile ? thumbnailFile.name : 'Upload Image'}</span>
              </div>
            </div>

            {/* Backdrop */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-400">Backdrop (Horizontal)</label>
              <div className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors relative cursor-pointer">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => handleFileChange(e, 'backdrop')} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required
                />
                <ImageIcon className={`w-8 h-8 mb-2 ${backdropFile ? 'text-amber-500' : 'text-zinc-500'}`} />
                <span className="text-sm font-medium">{backdropFile ? backdropFile.name : 'Upload Image'}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Movie Details */}
        <div>
          <h2 className="text-xl font-bold border-b border-white/10 pb-2 mb-4">Movie Details</h2>
          <div className="space-y-4">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Title</label>
                <input 
                  type="text" 
                  name="title" 
                  value={formData.title} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                  placeholder="Movie Title"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Category</label>
                <select 
                  name="categoryId" 
                  value={formData.categoryId} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors"
                >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-400">Description</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={handleChange} 
                required
                rows={4}
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                placeholder="Synopsis..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Year</label>
                <input 
                  type="number" 
                  name="year" 
                  value={formData.year} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Rating (0-10)</label>
                <input 
                  type="number" 
                  name="rating" 
                  step="0.1"
                  min="0"
                  max="10"
                  value={formData.rating} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Duration (minutes)</label>
                <input 
                  type="number" 
                  name="duration" 
                  value={formData.duration} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-400">Genres (Comma separated)</label>
              <input 
                type="text" 
                name="genre" 
                value={formData.genre} 
                onChange={handleChange} 
                required
                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                placeholder="Action, Drama, Thriller"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Language</label>
                <input 
                  type="text" 
                  name="language" 
                  value={formData.language} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                  placeholder="English"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-400">Country</label>
                <input 
                  type="text" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleChange} 
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-amber-500 transition-colors" 
                  placeholder="United States"
                />
              </div>
            </div>

            <div className="flex space-x-6 pt-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="isFeatured" 
                  checked={formData.isFeatured} 
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-zinc-300">Featured Movie (Hero Carousel)</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="isTrending" 
                  checked={formData.isTrending} 
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-zinc-300">Trending Category</span>
              </label>
            </div>

          </div>
        </div>

        <div className="pt-4 border-t border-white/10">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 text-black py-3 rounded-lg font-bold transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Uploading Media & Saving... (This may take a minute)
              </>
            ) : (
              <>
                <Upload className="w-5 h-5 mr-2" />
                Publish Movie
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  )
}
