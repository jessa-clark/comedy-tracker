import { useParams, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard } from "@/components/EventCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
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
  Podcast,
  Mail,
  ShoppingBag,
  Film,
  Award,
  MapPin,
  ExternalLink,
  Play,
  Facebook,
  Music,
  Tv,
  BookOpen,
  Book,
  Headphones,
} from "lucide-react";
import { toast } from "sonner";

// TikTok icon component
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

interface FeaturedVideo {
  id: string;
  title: string;
  thumbnail?: string;
}

interface Special {
  title: string;
  year: number;
  platform: string;
}

interface TvSpecial {
  title: string;
  year: number;
  network: string;
  streamingUrl?: string;
}

interface Book {
  title: string;
  coverUrl?: string;
  amazonUrl?: string;
  year: number;
  type: string;
}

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

  // Parse JSON fields
  const featuredVideos: FeaturedVideo[] = comedian.featuredVideos 
    ? JSON.parse(comedian.featuredVideos) 
    : [];
  const specials: Special[] = comedian.specials 
    ? JSON.parse(comedian.specials) 
    : [];
  const genres: string[] = comedian.genres 
    ? JSON.parse(comedian.genres) 
    : [];
  const awards: string[] = comedian.awards 
    ? JSON.parse(comedian.awards) 
    : [];
  const tvSpecials: TvSpecial[] = comedian.tvSpecials
    ? JSON.parse(comedian.tvSpecials)
    : [];
  const books: Book[] = comedian.books
    ? JSON.parse(comedian.books)
    : [];

  // Social media links
  const socialLinks = [
    { url: comedian.websiteUrl, icon: Globe, label: "Website", color: "text-gray-600" },
    { url: comedian.twitterUrl, icon: Twitter, label: "Twitter", color: "text-blue-400" },
    { url: comedian.instagramUrl, icon: Instagram, label: "Instagram", color: "text-pink-500" },
    { url: comedian.youtubeUrl, icon: Youtube, label: "YouTube", color: "text-red-500" },
    { url: comedian.tiktokUrl, icon: TikTokIcon, label: "TikTok", color: "text-black dark:text-white" },
    { url: comedian.facebookUrl, icon: Facebook, label: "Facebook", color: "text-blue-600" },
  ].filter((link) => link.url);

  // Additional links
  const additionalLinks = [
    { url: comedian.podcastUrl, icon: Podcast, label: comedian.podcastName || "Podcast", color: "text-purple-500" },
    { url: comedian.newsletterUrl, icon: Mail, label: "Newsletter", color: "text-green-500" },
    { url: comedian.merchUrl, icon: ShoppingBag, label: "Merch Store", color: "text-orange-500" },
    { url: comedian.spotifyUrl, icon: Music, label: "Spotify", color: "text-green-400" },
    { url: comedian.netflixUrl, icon: Tv, label: "Netflix", color: "text-red-600" },
    { url: comedian.imdbUrl, icon: Film, label: "IMDb", color: "text-yellow-500" },
    { url: comedian.wikipediaUrl, icon: BookOpen, label: "Wikipedia", color: "text-gray-500" },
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

                {/* Quick Info */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                  {comedian.hometown && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{comedian.hometown}</span>
                    </div>
                  )}
                  {comedian.debutYear && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Since {comedian.debutYear}</span>
                    </div>
                  )}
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

                {/* Genres */}
                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {genres.map((genre) => (
                      <Badge key={genre} variant="outline" className="text-xs">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Bio */}
              {comedian.bio && (
                <p className="text-muted-foreground max-w-2xl leading-relaxed">{comedian.bio}</p>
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
                        <link.icon className={`w-4 h-4 ${link.color}`} />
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

      {/* Main Content with Tabs */}
      <section className="py-8">
        <div className="container">
          <Tabs defaultValue="shows" className="space-y-6">
            <TabsList className="grid w-full max-w-3xl grid-cols-6">
              <TabsTrigger value="shows">Shows</TabsTrigger>
              <TabsTrigger value="videos">Videos</TabsTrigger>
              <TabsTrigger value="specials">Specials</TabsTrigger>
              <TabsTrigger value="books">Books</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="links">Links</TabsTrigger>
            </TabsList>

            {/* Shows Tab */}
            <TabsContent value="shows" className="space-y-6">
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
            </TabsContent>

            {/* Videos Tab */}
            <TabsContent value="videos" className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Play className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Featured Videos</h2>
              </div>

              {featuredVideos.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {featuredVideos.map((video, index) => (
                    <Card key={video.id} className="overflow-hidden">
                      <div className="aspect-video">
                        <iframe
                          src={`https://www.youtube.com/embed/${video.id}`}
                          title={video.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold line-clamp-2">{video.title}</h3>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Play className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No Videos Yet</h3>
                    <p className="text-muted-foreground">
                      Check back later for featured comedy clips from {comedian.name}.
                    </p>
                    {comedian.youtubeUrl && (
                      <a href={comedian.youtubeUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" className="mt-4 gap-2">
                          <Youtube className="w-4 h-4 text-red-500" />
                          Visit YouTube Channel
                        </Button>
                      </a>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Specials Tab */}
            <TabsContent value="specials" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Streaming Specials */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Film className="w-5 h-5 text-primary" />
                      Streaming Specials
                    </CardTitle>
                    <CardDescription>Netflix, Amazon Prime, HBO Max, YouTube, etc.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {specials.length > 0 ? (
                      <ul className="space-y-3">
                        {specials.map((special, index) => (
                          <li key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                            <div>
                              <p className="font-medium">{special.title}</p>
                              <p className="text-sm text-muted-foreground">{special.platform}</p>
                            </div>
                            <Badge variant="outline">{special.year}</Badge>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">No streaming specials listed yet.</p>
                    )}
                  </CardContent>
                </Card>

                {/* TV Specials */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Tv className="w-5 h-5 text-primary" />
                      TV Specials
                    </CardTitle>
                    <CardDescription>Network television specials</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {tvSpecials.length > 0 ? (
                      <ul className="space-y-3">
                        {tvSpecials.map((special, index) => (
                          <li key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                            <div className="flex-1">
                              <p className="font-medium">{special.title}</p>
                              <p className="text-sm text-muted-foreground">{special.network}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{special.year}</Badge>
                              {special.streamingUrl && (
                                <a href={special.streamingUrl} target="_blank" rel="noopener noreferrer">
                                  <Button variant="ghost" size="sm">
                                    <ExternalLink className="w-4 h-4" />
                                  </Button>
                                </a>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">No TV specials listed yet.</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Podcast Section */}
              {(comedian.podcastName || comedian.podcastUrl) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Headphones className="w-5 h-5 text-purple-500" />
                      Podcast
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-2">{comedian.podcastName || 'Podcast'}</h3>
                        {comedian.podcastDescription && (
                          <p className="text-muted-foreground mb-4">{comedian.podcastDescription}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {comedian.podcastUrl && (
                            <a href={comedian.podcastUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm" className="gap-2">
                                <Globe className="w-4 h-4" />
                                Website
                              </Button>
                            </a>
                          )}
                          {comedian.podcastAppleUrl && (
                            <a href={comedian.podcastAppleUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm" className="gap-2">
                                <Podcast className="w-4 h-4" />
                                Apple Podcasts
                              </Button>
                            </a>
                          )}
                          {comedian.podcastSpotifyUrl && (
                            <a href={comedian.podcastSpotifyUrl} target="_blank" rel="noopener noreferrer">
                              <Button variant="outline" size="sm" className="gap-2">
                                <Music className="w-4 h-4 text-green-500" />
                                Spotify
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Books Tab */}
            <TabsContent value="books" className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Book className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Books & Publications</h2>
              </div>

              {books.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {books.map((book, index) => (
                    <Card key={index} className="overflow-hidden">
                      {book.coverUrl && (
                        <div className="aspect-[2/3] bg-muted">
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg mb-1">{book.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                          <Badge variant="secondary">{book.year}</Badge>
                          <span className="capitalize">{book.type}</span>
                        </div>
                        {book.amazonUrl && (
                          <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm" className="w-full gap-2">
                              <ShoppingBag className="w-4 h-4" />
                              Buy on Amazon
                            </Button>
                          </a>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Book className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No Books Yet</h3>
                    <p className="text-muted-foreground">
                      {comedian.name} hasn't published any books yet. Check back later!
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* About Tab */}
            <TabsContent value="about" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Awards */}
                {awards.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-yellow-500" />
                        Awards & Recognition
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {awards.map((award, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Award className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                            <span>{award}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Facts */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Facts</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {comedian.hometown && (
                      <div className="flex items-center gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Hometown</p>
                          <p className="font-medium">{comedian.hometown}</p>
                        </div>
                      </div>
                    )}
                    {comedian.birthYear && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Born</p>
                          <p className="font-medium">{comedian.birthYear}</p>
                        </div>
                      </div>
                    )}
                    {comedian.debutYear && (
                      <div className="flex items-center gap-3">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Career Started</p>
                          <p className="font-medium">{comedian.debutYear}</p>
                        </div>
                      </div>
                    )}
                    {comedian.followerCount && comedian.followerCount > 0 && (
                      <div className="flex items-center gap-3">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Total Followers</p>
                          <p className="font-medium">{comedian.followerCount.toLocaleString()}</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Social Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Popularity Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {comedian.socialScore !== null && comedian.socialScore > 0 && (
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Social Score</span>
                          <span className="font-medium">{comedian.socialScore.toLocaleString()}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                            style={{ width: `${Math.min(100, (comedian.socialScore / 10000) * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {comedian.trendingScore !== null && comedian.trendingScore > 0 && (
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Trending Score</span>
                          <span className="font-medium">{comedian.trendingScore}/100</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-orange-500 to-pink-500 rounded-full"
                            style={{ width: `${comedian.trendingScore}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Links Tab */}
            <TabsContent value="links" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Social Media */}
                <Card>
                  <CardHeader>
                    <CardTitle>Social Media</CardTitle>
                    <CardDescription>Follow {comedian.name} on social media</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {socialLinks.length > 0 ? (
                      socialLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                        >
                          <link.icon className={`w-5 h-5 ${link.color}`} />
                          <span className="flex-1 font-medium">{link.label}</span>
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </a>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-4">
                        No social media links available
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Additional Links */}
                <Card>
                  <CardHeader>
                    <CardTitle>More Links</CardTitle>
                    <CardDescription>Podcasts, merchandise, and more</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {additionalLinks.length > 0 ? (
                      additionalLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                        >
                          <link.icon className={`w-5 h-5 ${link.color}`} />
                          <span className="flex-1 font-medium">{link.label}</span>
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </a>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-4">
                        No additional links available
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Booking Info */}
                {comedian.bookingUrl && (
                  <Card className="md:col-span-2">
                    <CardHeader>
                      <CardTitle>Book {comedian.name}</CardTitle>
                      <CardDescription>For private events, corporate shows, and more</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <a href={comedian.bookingUrl} target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="gap-2">
                          <Mail className="w-5 h-5" />
                          Contact for Booking
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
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
