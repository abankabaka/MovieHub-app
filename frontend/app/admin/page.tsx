"use client"

import { useEffect, useState } from "react"
import { adminApi } from "@/lib/api"
import { Users, Film, PlayCircle, Star, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

interface DashboardStats {
  totalUsers: number
  totalMovies: number
  totalViews: number
  activeUsers: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const { data } = await adminApi.getDashboard()
        setStats(data)
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    )
  }

  const statCards = [
    { name: "Total Users", value: stats?.totalUsers ?? 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { name: "Total Movies", value: stats?.totalMovies ?? 0, icon: Film, color: "text-amber-500", bg: "bg-amber-500/10" },
    { name: "Total Views", value: stats?.totalViews ?? 0, icon: PlayCircle, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { name: "Active Users", value: stats?.activeUsers ?? 0, icon: Star, color: "text-purple-500", bg: "bg-purple-500/10" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-zinc-400 mt-2">Welcome back to the MovieHub admin control panel.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900 border border-white/5 p-6 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400 text-sm font-medium">{stat.name}</p>
                <p className="text-3xl font-bold mt-2">{Number(stat.value).toLocaleString()}</p>
              </div>
              <div className={`p-4 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Placeholder for future charts or recent activity */}
        <div className="bg-zinc-900 border border-white/5 p-6 rounded-xl min-h-[400px]">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <div className="flex items-center justify-center h-[300px] text-zinc-500 border border-dashed border-white/10 rounded-lg">
            Activity stream coming soon
          </div>
        </div>
        <div className="bg-zinc-900 border border-white/5 p-6 rounded-xl min-h-[400px]">
          <h2 className="text-xl font-bold mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-black/20 rounded-lg">
              <span className="text-zinc-300">Database</span>
              <span className="flex items-center text-emerald-500 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span> Online
              </span>
            </div>
            <div className="flex justify-between items-center p-4 bg-black/20 rounded-lg">
              <span className="text-zinc-300">Storage API</span>
              <span className="flex items-center text-emerald-500 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span> Online
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
