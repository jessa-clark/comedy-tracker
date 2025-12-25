import { useParams, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Calendar,
  Clock,
  MapPin,
  Ticket,
  ExternalLink,
  ArrowLeft,
  Share2,
  Bell,
  Heart,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function EventDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();

  const { data, isLoading, error } = trpc.event.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: isFollowing } = trpc.user.isFollowing.useQuery(
    { comedianId: data?.comedian?.id || 0 },
    { enabled: isAuthenticated && !!data?.comedian?.id }
  );

  const utils = trpc.useUtils();

  const followMutation = trpc.user.follow.useMutation({
    onSuccess: () => {
      toast.success(`Now following ${data?.comedian?.name}`);
      utils.user.isFollowing.invalidate({ comedianId: data?.comedian?.id });
    },
  });

  const unfollowMutation = trpc.user.unfollow.useMutation({
    onSuccess: () => {
      toast.success(`Unfollowed ${data?.comedian?.name}`);
      utils.user.isFollowing.invalidate({ comedianId: data?.comedian?.id });
    },
  });

  const recordPurchaseMutation = trpc.user.recordTicketPurchase.useMutation({
    onSuccess: () => {
      toast.success("Ticket purchase recorded!");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container py-8">
          <EventDetailSkeleton />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The event you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/events">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Events
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const { event, comedian, venue } = data;
  const eventDate = new Date(event.eventDate);

  const handleGetTickets = () => {
    if (event.ticketUrl) {
      // Record the click if authenticated
      if (isAuthenticated) {
        recordPurchaseMutation.mutate({
          eventId: event.id,
          ticketProvider: event.ticketProvider || undefined,
        });
      }
      window.open(event.ticketUrl, "_blank");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: event.title,
        text: `Check out ${event.title} at ${venue?.name}!`,
        url: window.location.href,
      });
    } catch (e) {
      // Fallback to clipboard
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleFollowToggle = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to follow comedians");
      return;
    }
    if (comedian) {
      if (isFollowing) {
        unfollowMutation.mutate({ comedianId: comedian.id });
      } else {
        followMutation.mutate({ comedianId: comedian.id });
      }
    }
  };

  const priceDisplay = event.minPrice
    ? event.maxPrice && event.minPrice !== event.maxPrice
      ? `$${event.minPrice} - $${event.maxPrice}`
      : `From $${event.minPrice}`
    : "Price TBA";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Image */}
      <div className="relative h-64 md:h-96 bg-muted overflow-hidden">
        {event.imageUrl || comedian?.imageUrl ? (
          <img
            src={event.imageUrl || comedian?.imageUrl || ""}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <span className="text-8xl">🎤</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        
        {/* Back button */}
        <div className="absolute top-4 left-4">
          <Link href="/events">
            <Button variant="secondary" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
        </div>

        {/* Badges */}
        <div className="absolute top-4 right-4 flex gap-2">
          {event.isFeatured && (
            <Badge className="bg-primary text-primary-foreground">Featured</Badge>
          )}
          {event.isSoldOut && (
            <Badge variant="destructive">Sold Out</Badge>
          )}
        </div>
      </div>

      <div className="container py-8 -mt-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Actions */}
            <div className="bg-background rounded-xl p-6 shadow-lg border border-border">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-2">{event.title}</h1>
                  {comedian && (
                    <Link href={`/comedians/${comedian.slug}`}>
                      <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={comedian.imageUrl || undefined} />
                          <AvatarFallback>{comedian.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{comedian.name}</span>
                        {comedian.isVerified && (
                          <CheckCircle className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                    </Link>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={handleShare}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                  {comedian && (
                    <Button
                      variant={isFollowing ? "secondary" : "outline"}
                      size="icon"
                      onClick={handleFollowToggle}
                      disabled={followMutation.isPending || unfollowMutation.isPending}
                    >
                      <Heart className={`w-4 h-4 ${isFollowing ? "fill-current" : ""}`} />
                    </Button>
                  )}
                </div>
              </div>

              {/* Event Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">
                      {eventDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-muted-foreground">
                      {eventDate.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                {venue && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <MapPin className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">{venue.name}</p>
                      <p className="text-muted-foreground">
                        {venue.city}{venue.state ? `, ${venue.state}` : ""}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <Ticket className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{priceDisplay}</p>
                    <p className="text-muted-foreground">
                      {event.ticketsAvailable ? "Tickets Available" : "Check Availability"}
                    </p>
                  </div>
                </div>

                {event.ageRestriction && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {event.ageRestriction}
                    </div>
                    <div>
                      <p className="font-medium">Age Restriction</p>
                      <p className="text-muted-foreground">{event.ageRestriction} and over</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {event.description && (
              <Card>
                <CardHeader>
                  <CardTitle>About This Event</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">{event.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Venue Details */}
            {venue && (
              <Card>
                <CardHeader>
                  <CardTitle>Venue</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{venue.name}</h3>
                    <p className="text-muted-foreground">
                      {venue.address && `${venue.address}, `}
                      {venue.city}{venue.state ? `, ${venue.state}` : ""} {venue.postalCode}
                    </p>
                  </div>
                  {venue.websiteUrl && (
                    <a href={venue.websiteUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2">
                        <ExternalLink className="w-4 h-4" />
                        Visit Venue Website
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Ticket CTA */}
            <Card className="sticky top-24">
              <CardContent className="p-6 space-y-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">{priceDisplay}</p>
                  {event.ticketProvider && (
                    <p className="text-sm text-muted-foreground">
                      via {event.ticketProvider}
                    </p>
                  )}
                </div>

                {event.ticketUrl && !event.isSoldOut ? (
                  <Button className="w-full gap-2" size="lg" onClick={handleGetTickets}>
                    <ExternalLink className="w-5 h-5" />
                    Get Tickets
                  </Button>
                ) : event.isSoldOut ? (
                  <Button className="w-full" size="lg" disabled>
                    Sold Out
                  </Button>
                ) : (
                  <Button className="w-full" size="lg" variant="secondary" disabled>
                    Tickets Coming Soon
                  </Button>
                )}

                <p className="text-xs text-center text-muted-foreground">
                  You'll be redirected to the ticket provider's website
                </p>
              </CardContent>
            </Card>

            {/* Comedian Card */}
            {comedian && (
              <Card>
                <CardContent className="p-6">
                  <Link href={`/comedians/${comedian.slug}`}>
                    <div className="flex items-center gap-4 mb-4">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={comedian.imageUrl || undefined} />
                        <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                          {comedian.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          {comedian.name}
                          {comedian.isVerified && (
                            <CheckCircle className="w-4 h-4 text-blue-500" />
                          )}
                        </h3>
                        {comedian.isUpcoming && (
                          <Badge variant="secondary" className="mt-1">Rising Star</Badge>
                        )}
                      </div>
                    </div>
                  </Link>
                  {comedian.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                      {comedian.bio}
                    </p>
                  )}
                  <Button
                    variant={isFollowing ? "secondary" : "default"}
                    className="w-full gap-2"
                    onClick={handleFollowToggle}
                    disabled={followMutation.isPending || unfollowMutation.isPending}
                  >
                    <Heart className={`w-4 h-4 ${isFollowing ? "fill-current" : ""}`} />
                    {isFollowing ? "Following" : "Follow"}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function EventDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-background rounded-xl p-6 shadow-lg border border-border">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-5 w-1/3 mb-6" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </div>
        <Skeleton className="h-48" />
      </div>
      <div className="space-y-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
