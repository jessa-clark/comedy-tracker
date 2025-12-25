import { useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ComedianCard } from "@/components/ComedianCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, Search, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Comedians() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "socialScore" | "trendingScore">("name");
  const [filterType, setFilterType] = useState<"all" | "featured" | "upcoming">("all");

  const { data: comedians, isLoading } = trpc.comedian.list.useQuery({
    search: search || undefined,
    featured: filterType === "featured" ? true : undefined,
    upcoming: filterType === "upcoming" ? true : undefined,
    orderBy: sortBy,
    order: sortBy === "name" ? "asc" : "desc",
    limit: 50,
  });

  const { data: followedComedians } = trpc.user.getFollows.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const followedIds = new Set(followedComedians?.map((f) => f.comedian?.id) || []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold">Comedians</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Discover and follow your favorite comedy talent
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-border sticky top-16 bg-background/95 backdrop-blur z-40">
        <div className="container py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search comedians..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Type */}
            <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Comedians</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="upcoming">Rising Stars</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="socialScore">Popularity</SelectItem>
                <SelectItem value="trendingScore">Trending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Comedians Grid */}
      <section className="py-8 flex-1">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(12)].map((_, i) => (
                <ComedianCardSkeleton key={i} />
              ))}
            </div>
          ) : comedians && comedians.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {comedians.length} comedian{comedians.length !== 1 ? "s" : ""} found
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {comedians.map((comedian) => (
                  <ComedianCard
                    key={comedian.id}
                    comedian={comedian}
                    isFollowing={followedIds.has(comedian.id)}
                    showTrendingScore={sortBy === "trendingScore"}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState search={search} onClearSearch={() => setSearch("")} />
          )}
        </div>
      </section>

      <Footer />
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

function EmptyState({ search, onClearSearch }: { search: string; onClearSearch: () => void }) {
  return (
    <div className="text-center py-16">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
        <Users className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="font-semibold text-xl mb-2">No Comedians Found</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {search
          ? `No comedians match "${search}".`
          : "There are no comedians to display at this time."
        }
      </p>
      {search && (
        <Button variant="outline" onClick={onClearSearch}>
          Clear Search
        </Button>
      )}
    </div>
  );
}
