import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard } from "@/components/EventCard";
import { ComedianCard } from "@/components/ComedianCard";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { ArrowRight, MapPin, Bell, TrendingUp, Ticket, Mic2, Sparkles, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  const { data: featuredEvents, isLoading: eventsLoading } = trpc.event.getFeatured.useQuery({ limit: 6 });
  const { data: featuredComedians, isLoading: comediansLoading } = trpc.comedian.getFeatured.useQuery({ limit: 4 });
  const { data: hotlistComedians, isLoading: hotlistLoading } = trpc.comedian.getHotlist.useQuery({ limit: 4 });

  // Get following status for comedians if authenticated
  const { data: followedComedians } = trpc.user.getFollows.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const followedIds = new Set(followedComedians?.map((f) => f.comedian?.id) || []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        {/* Spotlight effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(168,85,247,0.15),transparent)]" />
        
        <div className="container relative py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Discover Live Comedy Near You
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Never Miss a{" "}
              <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Laugh
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Find comedy shows in your area, follow your favorite comedians, and get notified when they're performing near you.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/events">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  <Calendar className="w-5 h-5" />
                  Browse Events
                </Button>
              </Link>
              {!isAuthenticated && (
                <a href={getLoginUrl()}>
                  <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                    Sign Up Free
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<MapPin className="w-6 h-6" />}
              title="Location-Based Discovery"
              description="Find comedy shows within your preferred radius"
            />
            <FeatureCard
              icon={<Bell className="w-6 h-6" />}
              title="Smart Notifications"
              description="Get alerts when your favorite comedians are in town"
            />
            <FeatureCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Trending Hotlist"
              description="Discover up-and-coming comedy talent"
            />
            <FeatureCard
              icon={<Ticket className="w-6 h-6" />}
              title="Easy Ticket Access"
              description="Direct links to purchase tickets from major providers"
            />
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Featured Events</h2>
              <p className="text-muted-foreground mt-1">Don't miss these upcoming shows</p>
            </div>
            <Link href="/events">
              <Button variant="ghost" className="gap-2">
                View All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {eventsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredEvents && featuredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.map((item) => (
                <EventCard
                  key={item.event.id}
                  event={item.event}
                  comedian={item.comedian}
                  venue={item.venue}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="w-12 h-12" />}
              title="No Featured Events Yet"
              description="Check back soon for upcoming comedy shows!"
            />
          )}
        </div>
      </section>

      {/* Featured Comedians Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Popular Comedians</h2>
              <p className="text-muted-foreground mt-1">Follow your favorites to stay updated</p>
            </div>
            <Link href="/comedians">
              <Button variant="ghost" className="gap-2">
                View All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {comediansLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <ComedianCardSkeleton key={i} />
              ))}
            </div>
          ) : featuredComedians && featuredComedians.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredComedians.map((comedian) => (
                <ComedianCard
                  key={comedian.id}
                  comedian={comedian}
                  isFollowing={followedIds.has(comedian.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Mic2 className="w-12 h-12" />}
              title="No Featured Comedians Yet"
              description="Check back soon for popular comedians!"
            />
          )}
        </div>
      </section>

      {/* Hotlist Section */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-primary">Trending Now</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold">Rising Stars</h2>
              <p className="text-muted-foreground mt-1">Up-and-coming talent you should know</p>
            </div>
            <Link href="/hotlist">
              <Button variant="ghost" className="gap-2">
                View Hotlist
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {hotlistLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <ComedianCardSkeleton key={i} />
              ))}
            </div>
          ) : hotlistComedians && hotlistComedians.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {hotlistComedians.map((comedian) => (
                <ComedianCard
                  key={comedian.id}
                  comedian={comedian}
                  isFollowing={followedIds.has(comedian.id)}
                  showTrendingScore
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<TrendingUp className="w-12 h-12" />}
              title="No Rising Stars Yet"
              description="Check back soon for trending comedians!"
            />
          )}
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-20 bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10">
          <div className="container">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Start Laughing?
              </h2>
              <p className="text-lg text-muted-foreground">
                Create a free account to follow comedians, get personalized recommendations, and never miss a show.
              </p>
              <a href={getLoginUrl()}>
                <Button size="lg" className="gap-2">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </a>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-xl bg-background border border-border hover:shadow-md transition-shadow">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function EventCardSkeleton() {
  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Skeleton className="aspect-[16/9]" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full mt-4" />
      </div>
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

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="text-center py-12">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4 text-muted-foreground">
        {icon}
      </div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
