import { useState, useMemo } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard } from "@/components/EventCard";
import { LocationFilter } from "@/components/LocationFilter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Search, Filter, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface LocationState {
  latitude: number;
  longitude: number;
  radius: number;
  city?: string;
}

export default function Events() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState<LocationState | null>(null);
  const [dateFilter, setDateFilter] = useState<string>("all");

  // Calculate date ranges
  const dateRange = useMemo(() => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    
    switch (dateFilter) {
      case "today":
        return { startDate: now, endDate: now + day };
      case "week":
        return { startDate: now, endDate: now + 7 * day };
      case "month":
        return { startDate: now, endDate: now + 30 * day };
      default:
        return { startDate: now };
    }
  }, [dateFilter]);

  // Fetch events based on location or general listing
  const { data: nearbyEvents, isLoading: nearbyLoading } = trpc.event.getNearby.useQuery(
    {
      latitude: location?.latitude || 0,
      longitude: location?.longitude || 0,
      radiusMiles: location?.radius || 50,
      ...dateRange,
      limit: 50,
    },
    { enabled: !!location }
  );

  const { data: allEvents, isLoading: allLoading } = trpc.event.list.useQuery(
    {
      search: search || undefined,
      ...dateRange,
      limit: 50,
    },
    { enabled: !location }
  );

  const events = location ? nearbyEvents : allEvents;
  const isLoading = location ? nearbyLoading : allLoading;

  // Filter by search term (client-side for nearby events)
  const filteredEvents = useMemo(() => {
    if (!events) return [];
    if (!search || !location) return events;
    
    const searchLower = search.toLowerCase();
    return events.filter((item: any) => 
      item.event.title.toLowerCase().includes(searchLower) ||
      item.comedian?.name.toLowerCase().includes(searchLower) ||
      item.venue?.name.toLowerCase().includes(searchLower) ||
      item.venue?.city.toLowerCase().includes(searchLower)
    );
  }, [events, search, location]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold">Comedy Events</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {location 
              ? `Showing events within ${location.radius} miles of ${location.city || "your location"}`
              : "Browse all upcoming comedy shows"
            }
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
                placeholder="Search events, comedians, venues..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Location Filter */}
            <LocationFilter
              onLocationChange={setLocation}
              initialRadius={50}
            />

            {/* Date Filter */}
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-8 flex-1">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(9)].map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""} found
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((item: any) => (
                  <EventCard
                    key={item.event.id}
                    event={item.event}
                    comedian={item.comedian}
                    venue={item.venue}
                    distance={item.distance}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              location={location}
              search={search}
              onClearLocation={() => setLocation(null)}
              onClearSearch={() => setSearch("")}
            />
          )}
        </div>
      </section>

      <Footer />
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

function EmptyState({ 
  location, 
  search, 
  onClearLocation, 
  onClearSearch 
}: { 
  location: LocationState | null;
  search: string;
  onClearLocation: () => void;
  onClearSearch: () => void;
}) {
  return (
    <div className="text-center py-16">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
        <Calendar className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="font-semibold text-xl mb-2">No Events Found</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {location 
          ? `We couldn't find any events within ${location.radius} miles of your location.`
          : search
            ? `No events match "${search}".`
            : "There are no upcoming events at this time."
        }
      </p>
      <div className="flex gap-4 justify-center">
        {location && (
          <Button variant="outline" onClick={onClearLocation}>
            Clear Location Filter
          </Button>
        )}
        {search && (
          <Button variant="outline" onClick={onClearSearch}>
            Clear Search
          </Button>
        )}
      </div>
    </div>
  );
}
