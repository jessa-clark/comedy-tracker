import { useParams, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard } from "@/components/EventCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowLeft,
  Heart,
  CheckCircle,
  Twitter,
  Instagram,
  Youtube,
  Globe,
  TrendingUp,
  Calendar,
  Users,
} from "lucide-react";
import { toast } from "sonner";

export default function ComedianProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();

  const { data: comedian, isLoading, error } = trpc.comedian.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: events, isLoading: eventsLoading } = trpc.comedian.getEvents.useQuery(
    { comedianId: comedian?.id || 0, limit: 10 },
    { enabled: !!comedian?.id }
  );

  const { data: isFollowing } = trpc.user.isFollowing.useQuery(
    { comedianId: comedian?.id || 0 },
    { enabled: isAuthenticated && !!comedian?.id }
  );

  const utils = trpc.useUtils();

  const followMutation = trpc.user.follow.useMutation({
    onSuccess: () => {
      toast.success(`Now following ${comedian?.name}`);
      utils.user.isFollowing.invalidate({ comedianId: comedian?.id });
      utils.user.getFollows.invalidate();
    },
  });

  const unfollowMutation = trpc.user.unfollow.useMutation({
    onSuccess: () => {
      toast.success(`Unfollowed ${comedian?.name}`);
      utils.user.isFollowing.invalidate({ comedianId: comedian?.id });
      utils.user.getFollows.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container py-8">
          <ComedianProfileSkeleton />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !comedian) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Comedian Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The comedian you're looking for doesn't exist or has been removed.
          </p>
          <Link href="/comedians">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Comedians
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const handleFollowToggle = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to follow comedians");
      return;
    }
    if (isFollowing) {
      unfollowMutation.mutate({ comedianId: comedian.id });
    } else {
      followMutation.mutate({ comedianId: comedian.id });
    }
  };

  const socialLinks = [
    { url: comedian.websiteUrl, icon: Globe, label: "Website" },
    { url: comedian.twitterUrl, icon: Twitter, label: "Twitter" },
    { url: comedian.instagramUrl, icon: Instagram, label: "Instagram" },
    { url: comedian.youtubeUrl, icon: Youtube, label: "YouTube" },
  ].filter((link) => link.url);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-primary/10 via-primary/5 to-background py-12">
        <div className="container">
          {/* Back button */}
          <Link href="/comedians">
            <Button variant="ghost" size="sm" className="gap-2 mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Comedians
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Profile Image */}
            <div className="relative shrink-0">
              <Avatar className="w-40 h-40 md:w-48 md:h-48 border-4 border-background shadow-xl">
                <AvatarImage src={comedian.imageUrl || undefined} />
                <AvatarFallback className="text-5xl bg-primary text-primary-foreground">
                  {comedian.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              {comedian.isVerified && (
                <div className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-bold">{comedian.name}</h1>
                  {comedian.isUpcoming && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
                      Rising Star
                    </Badge>
                  )}
                  {comedian.isFeatured && (
                    <Badge variant="secondary">Featured</Badge>
                  )}
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {comedian.followerCount && comedian.followerCount > 0 && (
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{comedian.followerCount.toLocaleString()} followers</span>
                    </div>
                  )}
                  {comedian.trendingScore && comedian.trendingScore > 0 && (
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      <span>Trending Score: {comedian.trendingScore}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bio */}
              {comedian.bio && (
                <p className="text-muted-foreground max-w-2xl">{comedian.bio}</p>
              )}

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="sm" className="gap-2">
                        <link.icon className="w-4 h-4" />
                        {link.label}
                      </Button>
                    </a>
                  ))}
                </div>
              )}

              {/* Follow Button */}
              <Button
                size="lg"
                variant={isFollowing ? "secondary" : "default"}
                className="gap-2"
                onClick={handleFollowToggle}
                disabled={followMutation.isPending || unfollowMutation.isPending}
              >
                <Heart className={`w-5 h-5 ${isFollowing ? "fill-current" : ""}`} />
                {isFollowing ? "Following" : "Follow"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-12">
        <div className="container">
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Upcoming Shows</h2>
          </div>

          {eventsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : events && events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((item) => (
                <EventCard
                  key={item.event.id}
                  event={item.event}
                  comedian={item.comedian}
                  venue={item.venue}
                  showComedian={false}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Upcoming Shows</h3>
                <p className="text-muted-foreground">
                  {comedian.name} doesn't have any scheduled shows at the moment.
                  {!isFollowing && " Follow them to get notified when new shows are added!"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function ComedianProfileSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-8">
        <Skeleton className="w-40 h-40 md:w-48 md:h-48 rounded-full" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-20 w-full max-w-2xl" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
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
