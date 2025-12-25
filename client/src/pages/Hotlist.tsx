import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ComedianCard } from "@/components/ComedianCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Flame, Star, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Hotlist() {
  const { isAuthenticated } = useAuth();

  const { data: hotlistComedians, isLoading } = trpc.comedian.getHotlist.useQuery({ limit: 20 });

  const { data: followedComedians } = trpc.user.getFollows.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const followedIds = new Set(followedComedians?.map((f) => f.comedian?.id) || []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-500/10 via-pink-500/5 to-background py-16">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-orange-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-pink-500/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-600 dark:text-orange-400 text-sm font-medium">
              <Flame className="w-4 h-4" />
              Updated Weekly
            </div>

            <h1 className="text-4xl md:text-5xl font-bold">
              <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 bg-clip-text text-transparent">
                Hot List
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover the hottest up-and-coming comedians making waves on social media. 
              These rising stars are trending based on engagement, followers, and viral moments.
            </p>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-6 pt-4">
              <StatCard icon={<TrendingUp className="w-5 h-5" />} label="Trending Score" description="Based on social engagement" />
              <StatCard icon={<Star className="w-5 h-5" />} label="Rising Stars" description="New talent to watch" />
              <StatCard icon={<Sparkles className="w-5 h-5" />} label="Viral Moments" description="Breaking through" />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <h2 className="text-xl font-semibold text-center mb-8">How We Rank Comedians</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <RankingCard
              number="1"
              title="Social Engagement"
              description="We track likes, shares, and comments across social platforms"
            />
            <RankingCard
              number="2"
              title="Follower Growth"
              description="Rapid follower growth indicates rising popularity"
            />
            <RankingCard
              number="3"
              title="Viral Content"
              description="Clips and content that break through to mainstream audiences"
            />
          </div>
        </div>
      </section>

      {/* Hotlist Grid */}
      <section className="py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 flex items-center justify-center">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">This Week's Hot List</h2>
              <p className="text-sm text-muted-foreground">Rising comedians ranked by trending score</p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <ComedianCardSkeleton key={i} />
              ))}
            </div>
          ) : hotlistComedians && hotlistComedians.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {hotlistComedians.map((comedian, index) => (
                <div key={comedian.id} className="relative">
                  {/* Rank badge */}
                  <div className="absolute -top-3 -left-3 z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ${
                      index === 0 ? "bg-gradient-to-r from-yellow-400 to-orange-500 text-white" :
                      index === 1 ? "bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800" :
                      index === 2 ? "bg-gradient-to-r from-orange-600 to-orange-700 text-white" :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {index + 1}
                    </div>
                  </div>
                  <ComedianCard
                    comedian={comedian}
                    isFollowing={followedIds.has(comedian.id)}
                    showTrendingScore
                  />
                </div>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <Flame className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-xl mb-2">No Trending Comedians Yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Check back soon! We're constantly tracking social media to find the next big comedy stars.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-orange-500/10 via-pink-500/10 to-purple-500/10">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h2 className="text-2xl font-bold">Know a Rising Star?</h2>
            <p className="text-muted-foreground">
              Our algorithm tracks social media engagement, but we're always looking for hidden gems. 
              Follow your favorite up-and-coming comedians to help them get discovered!
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function StatCard({ icon, label, description }: { icon: React.ReactNode; label: string; description: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-background/80 backdrop-blur border border-border">
      <div className="text-primary">{icon}</div>
      <div>
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function RankingCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl bg-background border border-border text-center">
      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center mx-auto mb-4">
        {number}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function ComedianCardSkeleton() {
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Skeleton className="aspect-square" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-9 w-full mt-4" />
      </div>
    </div>
  );
}
