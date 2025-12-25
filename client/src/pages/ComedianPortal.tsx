import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  Search, User, CheckCircle, Clock, XCircle, Edit, Save,
  Book, Podcast, Video, Globe, Twitter, Instagram, Youtube,
  Music, ShoppingBag, Mail, Calendar, Award, Tv, Film,
  ExternalLink, Plus, Trash2, Loader2
} from "lucide-react";

export default function ComedianPortal() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedComedian, setSelectedComedian] = useState<number | null>(null);
  const [claimForm, setClaimForm] = useState({
    verificationMethod: "" as "social_media" | "email" | "document" | "",
    verificationProof: "",
    contactEmail: "",
    contactPhone: "",
    managementCompany: "",
  });

  // Queries
  const { data: myProfile, isLoading: profileLoading } = trpc.comedianPortal.getMyProfile.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: myClaims } = trpc.comedianPortal.getMyClaims.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const { data: searchResults, isLoading: searchLoading } = trpc.comedianPortal.searchUnclaimed.useQuery(
    { search: searchQuery },
    { enabled: searchQuery.length >= 2 }
  );

  // Mutations
  const submitClaimMutation = trpc.comedianPortal.submitClaim.useMutation({
    onSuccess: () => {
      toast.success("Claim request submitted! We'll review it shortly.");
      setSelectedComedian(null);
      setClaimForm({
        verificationMethod: "",
        verificationProof: "",
        contactEmail: user?.email || "",
        contactPhone: "",
        managementCompany: "",
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmitClaim = () => {
    if (!selectedComedian || !claimForm.verificationMethod || !claimForm.verificationProof || !claimForm.contactEmail) {
      toast.error("Please fill in all required fields");
      return;
    }
    submitClaimMutation.mutate({
      comedianId: selectedComedian,
      verificationMethod: claimForm.verificationMethod as "social_media" | "email" | "document",
      verificationProof: claimForm.verificationProof,
      contactEmail: claimForm.contactEmail,
      contactPhone: claimForm.contactPhone || undefined,
      managementCompany: claimForm.managementCompany || undefined,
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container py-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-4">Comedian Portal</h1>
            <p className="text-muted-foreground mb-8">
              Are you a comedian? Claim your profile and take control of your presence on ComedyTracker.
              Update your bio, add your books, podcasts, tour dates, and more!
            </p>
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>Sign In to Get Started</a>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // If user has a claimed profile, show the profile editor
  if (myProfile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container py-8">
          <ProfileEditor profile={myProfile} />
        </main>
        <Footer />
      </div>
    );
  }

  // Otherwise, show the claim flow
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Comedian Portal</h1>
            <p className="text-muted-foreground">
              Claim your profile and showcase all your entrepreneurial ventures in one place
            </p>
          </div>

          <Tabs defaultValue="claim" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="claim">Claim Profile</TabsTrigger>
              <TabsTrigger value="status">My Claims</TabsTrigger>
            </TabsList>

            <TabsContent value="claim" className="space-y-6">
              {/* Search for profile */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Find Your Profile
                  </CardTitle>
                  <CardDescription>
                    Search for your name to find and claim your comedian profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search by name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1"
                    />
                    {searchLoading && <Loader2 className="h-5 w-5 animate-spin self-center" />}
                  </div>

                  {searchResults && searchResults.length > 0 && (
                    <div className="space-y-2">
                      {searchResults.map((comedian) => (
                        <div
                          key={comedian.id}
                          className={`flex items-center gap-4 p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedComedian === comedian.id
                              ? "border-primary bg-primary/5"
                              : "hover:bg-muted/50"
                          }`}
                          onClick={() => setSelectedComedian(comedian.id)}
                        >
                          <img
                            src={comedian.imageUrl || "/placeholder-comedian.jpg"}
                            alt={comedian.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{comedian.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {comedian.followerCount?.toLocaleString() || 0} followers
                            </p>
                          </div>
                          {selectedComedian === comedian.id && (
                            <CheckCircle className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {searchQuery.length >= 2 && searchResults?.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      No unclaimed profiles found. Your profile may already be claimed or doesn't exist yet.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Claim form */}
              {selectedComedian && (
                <Card>
                  <CardHeader>
                    <CardTitle>Verify Your Identity</CardTitle>
                    <CardDescription>
                      Help us confirm you are the comedian by providing verification
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Verification Method *</Label>
                      <Select
                        value={claimForm.verificationMethod}
                        onValueChange={(v) => setClaimForm({ ...claimForm, verificationMethod: v as any })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select verification method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="social_media">
                            Social Media Post (post about ComedyTracker from your verified account)
                          </SelectItem>
                          <SelectItem value="email">
                            Email from Official Domain (send from your website's email)
                          </SelectItem>
                          <SelectItem value="document">
                            Management/Agent Verification (have your rep contact us)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Verification Proof *</Label>
                      <Textarea
                        placeholder={
                          claimForm.verificationMethod === "social_media"
                            ? "Link to your social media post mentioning ComedyTracker..."
                            : claimForm.verificationMethod === "email"
                            ? "Your official email address (we'll send a verification code)..."
                            : "Your management company name and contact info..."
                        }
                        value={claimForm.verificationProof}
                        onChange={(e) => setClaimForm({ ...claimForm, verificationProof: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Contact Email *</Label>
                        <Input
                          type="email"
                          placeholder="your@email.com"
                          value={claimForm.contactEmail}
                          onChange={(e) => setClaimForm({ ...claimForm, contactEmail: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Contact Phone</Label>
                        <Input
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={claimForm.contactPhone}
                          onChange={(e) => setClaimForm({ ...claimForm, contactPhone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Management Company (optional)</Label>
                      <Input
                        placeholder="Agency or management company name"
                        value={claimForm.managementCompany}
                        onChange={(e) => setClaimForm({ ...claimForm, managementCompany: e.target.value })}
                      />
                    </div>

                    <Button
                      className="w-full"
                      onClick={handleSubmitClaim}
                      disabled={submitClaimMutation.isPending}
                    >
                      {submitClaimMutation.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Claim Request"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="status">
              <Card>
                <CardHeader>
                  <CardTitle>My Claim Requests</CardTitle>
                  <CardDescription>
                    Track the status of your profile claim requests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {myClaims && myClaims.length > 0 ? (
                    <div className="space-y-4">
                      {myClaims.map((item) => (
                        <div
                          key={item.claim.id}
                          className="flex items-center gap-4 p-4 rounded-lg border"
                        >
                          <img
                            src={item.comedian?.imageUrl || "/placeholder-comedian.jpg"}
                            alt={item.comedian?.name || "Comedian"}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{item.comedian?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Submitted {new Date(item.claim.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge
                            variant={
                              item.claim.status === "approved"
                                ? "default"
                                : item.claim.status === "rejected"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {item.claim.status === "approved" && <CheckCircle className="h-3 w-3 mr-1" />}
                            {item.claim.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                            {item.claim.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                            {item.claim.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No claim requests yet. Search for your profile above to get started.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// Profile Editor Component for claimed profiles
function ProfileEditor({ profile }: { profile: any }) {
  const [activeTab, setActiveTab] = useState("basic");
  const [formData, setFormData] = useState({
    bio: profile.bio || "",
    websiteUrl: profile.websiteUrl || "",
    twitterUrl: profile.twitterUrl || "",
    instagramUrl: profile.instagramUrl || "",
    youtubeUrl: profile.youtubeUrl || "",
    tiktokUrl: profile.tiktokUrl || "",
    facebookUrl: profile.facebookUrl || "",
    podcastName: profile.podcastName || "",
    podcastUrl: profile.podcastUrl || "",
    podcastAppleUrl: profile.podcastAppleUrl || "",
    podcastSpotifyUrl: profile.podcastSpotifyUrl || "",
    podcastDescription: profile.podcastDescription || "",
    newsletterUrl: profile.newsletterUrl || "",
    merchUrl: profile.merchUrl || "",
    bookingUrl: profile.bookingUrl || "",
    patreonUrl: profile.patreonUrl || "",
    coursesUrl: profile.coursesUrl || "",
    imdbUrl: profile.imdbUrl || "",
    netflixUrl: profile.netflixUrl || "",
    hometown: profile.hometown || "",
    birthYear: profile.birthYear || "",
    debutYear: profile.debutYear || "",
  });

  const [books, setBooks] = useState<any[]>(
    profile.books ? JSON.parse(profile.books) : []
  );
  const [specials, setSpecials] = useState<any[]>(
    profile.specials ? JSON.parse(profile.specials) : []
  );
  const [tvSpecials, setTvSpecials] = useState<any[]>(
    profile.tvSpecials ? JSON.parse(profile.tvSpecials) : []
  );
  const [videos, setVideos] = useState<any[]>(
    profile.featuredVideos ? JSON.parse(profile.featuredVideos) : []
  );

  const updateMutation = trpc.comedianPortal.updateMyProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      ...formData,
      birthYear: formData.birthYear ? Number(formData.birthYear) : undefined,
      debutYear: formData.debutYear ? Number(formData.debutYear) : undefined,
      books: JSON.stringify(books),
      specials: JSON.stringify(specials),
      tvSpecials: JSON.stringify(tvSpecials),
      featuredVideos: JSON.stringify(videos),
    });
  };

  const addBook = () => {
    setBooks([...books, { title: "", coverUrl: "", amazonUrl: "", year: new Date().getFullYear(), type: "book" }]);
  };

  const addSpecial = () => {
    setSpecials([...specials, { title: "", year: new Date().getFullYear(), platform: "" }]);
  };

  const addTvSpecial = () => {
    setTvSpecials([...tvSpecials, { title: "", year: new Date().getFullYear(), network: "", streamingUrl: "" }]);
  };

  const addVideo = () => {
    setVideos([...videos, { id: "", title: "" }]);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <img
            src={profile.imageUrl || "/placeholder-comedian.jpg"}
            alt={profile.name}
            className="w-16 h-16 rounded-full object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold">{profile.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline" className="text-green-600 border-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified Profile
              </Badge>
              <span>•</span>
              <span>{profile.profileCompleteness || 0}% complete</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/comedian/${profile.slug}`}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public Profile
            </Link>
          </Button>
          <Button onClick={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      <Progress value={profile.profileCompleteness || 0} className="mb-6" />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="social">Social & Links</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="books">Books</TabsTrigger>
          <TabsTrigger value="specials">Specials</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea
                  placeholder="Tell your story..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={5}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Hometown</Label>
                  <Input
                    placeholder="City, State"
                    value={formData.hometown}
                    onChange={(e) => setFormData({ ...formData, hometown: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Birth Year</Label>
                  <Input
                    type="number"
                    placeholder="1985"
                    value={formData.birthYear}
                    onChange={(e) => setFormData({ ...formData, birthYear: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Comedy Debut Year</Label>
                  <Input
                    type="number"
                    placeholder="2010"
                    value={formData.debutYear}
                    onChange={(e) => setFormData({ ...formData, debutYear: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Social Media</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Globe className="h-4 w-4" /> Website
                  </Label>
                  <Input
                    placeholder="https://yourwebsite.com"
                    value={formData.websiteUrl}
                    onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Twitter className="h-4 w-4" /> Twitter/X
                  </Label>
                  <Input
                    placeholder="https://twitter.com/username"
                    value={formData.twitterUrl}
                    onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Instagram className="h-4 w-4" /> Instagram
                  </Label>
                  <Input
                    placeholder="https://instagram.com/username"
                    value={formData.instagramUrl}
                    onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Youtube className="h-4 w-4" /> YouTube
                  </Label>
                  <Input
                    placeholder="https://youtube.com/@channel"
                    value={formData.youtubeUrl}
                    onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Business Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4" /> Newsletter
                  </Label>
                  <Input
                    placeholder="https://newsletter.com/signup"
                    value={formData.newsletterUrl}
                    onChange={(e) => setFormData({ ...formData, newsletterUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4" /> Merch Store
                  </Label>
                  <Input
                    placeholder="https://store.yoursite.com"
                    value={formData.merchUrl}
                    onChange={(e) => setFormData({ ...formData, merchUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Booking
                  </Label>
                  <Input
                    placeholder="Booking agent or contact page"
                    value={formData.bookingUrl}
                    onChange={(e) => setFormData({ ...formData, bookingUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Music className="h-4 w-4" /> Patreon/Membership
                  </Label>
                  <Input
                    placeholder="https://patreon.com/username"
                    value={formData.patreonUrl}
                    onChange={(e) => setFormData({ ...formData, patreonUrl: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Podcast className="h-5 w-5" /> Podcast
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Podcast Name</Label>
                  <Input
                    placeholder="Your Podcast Name"
                    value={formData.podcastName}
                    onChange={(e) => setFormData({ ...formData, podcastName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Main Podcast URL</Label>
                  <Input
                    placeholder="https://..."
                    value={formData.podcastUrl}
                    onChange={(e) => setFormData({ ...formData, podcastUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Apple Podcasts</Label>
                  <Input
                    placeholder="https://podcasts.apple.com/..."
                    value={formData.podcastAppleUrl}
                    onChange={(e) => setFormData({ ...formData, podcastAppleUrl: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Spotify</Label>
                  <Input
                    placeholder="https://open.spotify.com/show/..."
                    value={formData.podcastSpotifyUrl}
                    onChange={(e) => setFormData({ ...formData, podcastSpotifyUrl: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Podcast Description</Label>
                <Textarea
                  placeholder="What's your podcast about?"
                  value={formData.podcastDescription}
                  onChange={(e) => setFormData({ ...formData, podcastDescription: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Video className="h-5 w-5" /> Featured Videos
                </span>
                <Button variant="outline" size="sm" onClick={addVideo}>
                  <Plus className="h-4 w-4 mr-1" /> Add Video
                </Button>
              </CardTitle>
              <CardDescription>
                Add YouTube video IDs to showcase your best clips
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {videos.map((video, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1 space-y-2">
                    <Label>Video Title</Label>
                    <Input
                      placeholder="Best Set Ever"
                      value={video.title}
                      onChange={(e) => {
                        const newVideos = [...videos];
                        newVideos[index].title = e.target.value;
                        setVideos(newVideos);
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>YouTube Video ID</Label>
                    <Input
                      placeholder="dQw4w9WgXcQ"
                      value={video.id}
                      onChange={(e) => {
                        const newVideos = [...videos];
                        newVideos[index].id = e.target.value;
                        setVideos(newVideos);
                      }}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setVideos(videos.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              {videos.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No videos added yet. Click "Add Video" to showcase your clips.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="books" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Book className="h-5 w-5" /> Books & Publications
                </span>
                <Button variant="outline" size="sm" onClick={addBook}>
                  <Plus className="h-4 w-4 mr-1" /> Add Book
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {books.map((book, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium">Book #{index + 1}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setBooks(books.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        placeholder="Book Title"
                        value={book.title}
                        onChange={(e) => {
                          const newBooks = [...books];
                          newBooks[index].title = e.target.value;
                          setBooks(newBooks);
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Input
                        type="number"
                        placeholder="2023"
                        value={book.year}
                        onChange={(e) => {
                          const newBooks = [...books];
                          newBooks[index].year = parseInt(e.target.value);
                          setBooks(newBooks);
                        }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={book.type}
                        onValueChange={(v) => {
                          const newBooks = [...books];
                          newBooks[index].type = v;
                          setBooks(newBooks);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="book">Hardcover/Paperback</SelectItem>
                          <SelectItem value="ebook">E-Book</SelectItem>
                          <SelectItem value="audiobook">Audiobook</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Cover Image URL</Label>
                      <Input
                        placeholder="https://..."
                        value={book.coverUrl}
                        onChange={(e) => {
                          const newBooks = [...books];
                          newBooks[index].coverUrl = e.target.value;
                          setBooks(newBooks);
                        }}
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Amazon/Purchase Link</Label>
                      <Input
                        placeholder="https://amazon.com/..."
                        value={book.amazonUrl}
                        onChange={(e) => {
                          const newBooks = [...books];
                          newBooks[index].amazonUrl = e.target.value;
                          setBooks(newBooks);
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {books.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No books added yet. Click "Add Book" to showcase your publications.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="specials" className="space-y-4 mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Film className="h-5 w-5" /> Streaming Specials
                </span>
                <Button variant="outline" size="sm" onClick={addSpecial}>
                  <Plus className="h-4 w-4 mr-1" /> Add Special
                </Button>
              </CardTitle>
              <CardDescription>
                Netflix, Amazon Prime, HBO Max, YouTube specials, etc.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {specials.map((special, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1 space-y-2">
                    <Label>Title</Label>
                    <Input
                      placeholder="Special Title"
                      value={special.title}
                      onChange={(e) => {
                        const newSpecials = [...specials];
                        newSpecials[index].title = e.target.value;
                        setSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Year</Label>
                    <Input
                      type="number"
                      placeholder="2023"
                      value={special.year}
                      onChange={(e) => {
                        const newSpecials = [...specials];
                        newSpecials[index].year = parseInt(e.target.value);
                        setSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>Platform</Label>
                    <Input
                      placeholder="Netflix, HBO Max, etc."
                      value={special.platform}
                      onChange={(e) => {
                        const newSpecials = [...specials];
                        newSpecials[index].platform = e.target.value;
                        setSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSpecials(specials.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              {specials.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No streaming specials added yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Tv className="h-5 w-5" /> TV Specials
                </span>
                <Button variant="outline" size="sm" onClick={addTvSpecial}>
                  <Plus className="h-4 w-4 mr-1" /> Add TV Special
                </Button>
              </CardTitle>
              <CardDescription>
                Network television specials (Comedy Central, HBO, etc.)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {tvSpecials.map((special, index) => (
                <div key={index} className="flex gap-2 items-end flex-wrap">
                  <div className="flex-1 min-w-[150px] space-y-2">
                    <Label>Title</Label>
                    <Input
                      placeholder="Special Title"
                      value={special.title}
                      onChange={(e) => {
                        const newSpecials = [...tvSpecials];
                        newSpecials[index].title = e.target.value;
                        setTvSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Year</Label>
                    <Input
                      type="number"
                      placeholder="2023"
                      value={special.year}
                      onChange={(e) => {
                        const newSpecials = [...tvSpecials];
                        newSpecials[index].year = parseInt(e.target.value);
                        setTvSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-[120px] space-y-2">
                    <Label>Network</Label>
                    <Input
                      placeholder="Comedy Central"
                      value={special.network}
                      onChange={(e) => {
                        const newSpecials = [...tvSpecials];
                        newSpecials[index].network = e.target.value;
                        setTvSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-[150px] space-y-2">
                    <Label>Streaming URL</Label>
                    <Input
                      placeholder="https://..."
                      value={special.streamingUrl}
                      onChange={(e) => {
                        const newSpecials = [...tvSpecials];
                        newSpecials[index].streamingUrl = e.target.value;
                        setTvSpecials(newSpecials);
                      }}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTvSpecials(tvSpecials.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              {tvSpecials.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No TV specials added yet.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
