import { Hero } from "@/components/hero"
import { MovieRow } from "@/components/movie-row"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <div className="space-y-8 pb-16">
          <MovieRow title="Trending Now" category="trending" />
          <MovieRow title="Latest Movies" category="latest" />
          <MovieRow title="African Cinema" category="african" />
          <MovieRow title="Action & Adventure" category="action" />
          <MovieRow title="Comedy" category="comedy" />
          <MovieRow title="Drama" category="drama" />
        </div>
      </main>
      <Footer />
    </div>
  )
}
