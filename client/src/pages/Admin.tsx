import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Settings,
  Users,
  Calendar,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  BarChart3,
  ShieldAlert,
  RefreshCw,
  Zap,
  Bell,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
} from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();

  // Check if user is admin
  if (!loading && (!isAuthenticated || user?.role !== "admin")) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="py-12 text-center">
              <ShieldAlert className="w-16 h-16 text-destructive mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
              <p className="text-muted-foreground mb-6">
                {!isAuthenticated
                  ? "Please sign in to access the admin panel."
                  : "You don't have permission to access this page. Admin access is required."}
              </p>
              {!isAuthenticated && (
                <a href={getLoginUrl()}>
                  <Button size="lg">Sign In</Button>
                </a>
              )}
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-8">
        <div className="container">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Admin Panel</h1>
          </div>
          <p className="text-muted-foreground">
            Manage comedians, events, and venues for ComedyTracker
          </p>
        </div>
      </section>

      {/* Admin Content */}
      <section className="py-8 flex-1">
        <div className="container">
          {/* Stats Overview */}
          <StatsOverview />

          <Tabs defaultValue="comedians" className="space-y-6 mt-8">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
              <TabsTrigger value="comedians" className="gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Comedians</span>
              </TabsTrigger>
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Events</span>
              </TabsTrigger>
              <TabsTrigger value="venues" className="gap-2">
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">Venues</span>
              </TabsTrigger>
              <TabsTrigger value="automation" className="gap-2">
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Automation</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="comedians">
              <ComediansTab />
            </TabsContent>

            <TabsContent value="events">
              <EventsTab />
            </TabsContent>

            <TabsContent value="venues">
              <VenuesTab />
            </TabsContent>

            <TabsContent value="automation">
              <AutomationTab />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function StatsOverview() {
  const { data: stats, isLoading } = trpc.admin.getStats.useQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
    );
  }

  const statItems = [
    { label: "Users", value: stats?.users || 0, icon: Users },
    { label: "Comedians", value: stats?.comedians || 0, icon: Users },
    { label: "Events", value: stats?.events || 0, icon: Calendar },
    { label: "Venues", value: stats?.venues || 0, icon: MapPin },
    { label: "Upcoming Events", value: stats?.upcomingEvents || 0, icon: BarChart3 },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {statItems.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ComediansTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingComedian, setEditingComedian] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: comedians, isLoading } = trpc.comedian.list.useQuery({ limit: 100 });

  const createMutation = trpc.comedian.create.useMutation({
    onSuccess: () => {
      toast.success("Comedian created successfully");
      utils.comedian.list.invalidate();
      utils.admin.getStats.invalidate();
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create comedian");
    },
  });

  const updateMutation = trpc.comedian.update.useMutation({
    onSuccess: () => {
      toast.success("Comedian updated successfully");
      utils.comedian.list.invalidate();
      setIsDialogOpen(false);
      setEditingComedian(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update comedian");
    },
  });

  const deleteMutation = trpc.comedian.delete.useMutation({
    onSuccess: () => {
      toast.success("Comedian deleted successfully");
      utils.comedian.list.invalidate();
      utils.admin.getStats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete comedian");
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      slug: (formData.get("name") as string).toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      bio: formData.get("bio") as string || undefined,
      imageUrl: formData.get("imageUrl") as string || undefined,
      twitterUrl: formData.get("twitterUrl") as string || undefined,
      instagramUrl: formData.get("instagramUrl") as string || undefined,
      youtubeUrl: formData.get("youtubeUrl") as string || undefined,
      socialScore: parseInt(formData.get("socialScore") as string) || 0,
      trendingScore: parseInt(formData.get("trendingScore") as string) || 0,
      isVerified: formData.get("isVerified") === "on",
      isFeatured: formData.get("isFeatured") === "on",
      isUpcoming: formData.get("isUpcoming") === "on",
    };

    if (editingComedian) {
      updateMutation.mutate({ id: editingComedian.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Comedians</CardTitle>
          <CardDescription>Manage comedian profiles</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingComedian(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Comedian
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingComedian ? "Edit Comedian" : "Add New Comedian"}</DialogTitle>
              <DialogDescription>
                {editingComedian ? "Update comedian details" : "Add a new comedian to the platform"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" name="name" required defaultValue={editingComedian?.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Image URL</Label>
                  <Input id="imageUrl" name="imageUrl" defaultValue={editingComedian?.imageUrl} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea id="bio" name="bio" rows={3} defaultValue={editingComedian?.bio} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="twitterUrl">Twitter URL</Label>
                  <Input id="twitterUrl" name="twitterUrl" defaultValue={editingComedian?.twitterUrl} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagramUrl">Instagram URL</Label>
                  <Input id="instagramUrl" name="instagramUrl" defaultValue={editingComedian?.instagramUrl} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="youtubeUrl">YouTube URL</Label>
                  <Input id="youtubeUrl" name="youtubeUrl" defaultValue={editingComedian?.youtubeUrl} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="socialScore">Social Score</Label>
                  <Input id="socialScore" name="socialScore" type="number" defaultValue={editingComedian?.socialScore || 0} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trendingScore">Trending Score</Label>
                  <Input id="trendingScore" name="trendingScore" type="number" defaultValue={editingComedian?.trendingScore || 0} />
                </div>
              </div>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <Switch id="isVerified" name="isVerified" defaultChecked={editingComedian?.isVerified} />
                  <Label htmlFor="isVerified">Verified</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="isFeatured" name="isFeatured" defaultChecked={editingComedian?.isFeatured} />
                  <Label htmlFor="isFeatured">Featured</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="isUpcoming" name="isUpcoming" defaultChecked={editingComedian?.isUpcoming} />
                  <Label htmlFor="isUpcoming">Rising Star</Label>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {editingComedian ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : comedians && comedians.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Scores</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comedians.map((comedian) => (
                <TableRow key={comedian.id}>
                  <TableCell className="font-medium">{comedian.name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {comedian.isVerified && <Badge variant="secondary">Verified</Badge>}
                      {comedian.isFeatured && <Badge>Featured</Badge>}
                      {comedian.isUpcoming && <Badge variant="outline">Rising</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      Social: {comedian.socialScore} | Trending: {comedian.trendingScore}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingComedian(comedian);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this comedian?")) {
                            deleteMutation.mutate({ id: comedian.id });
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-center py-8 text-muted-foreground">No comedians yet. Add your first comedian!</p>
        )}
      </CardContent>
    </Card>
  );
}

function EventsTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: events, isLoading } = trpc.event.list.useQuery({ limit: 100 });
  const { data: comedians } = trpc.comedian.list.useQuery({ limit: 100 });
  const { data: venues } = trpc.venue.list.useQuery({ limit: 100 });

  const createMutation = trpc.event.create.useMutation({
    onSuccess: () => {
      toast.success("Event created successfully");
      utils.event.list.invalidate();
      utils.admin.getStats.invalidate();
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create event");
    },
  });

  const updateMutation = trpc.event.update.useMutation({
    onSuccess: () => {
      toast.success("Event updated successfully");
      utils.event.list.invalidate();
      setIsDialogOpen(false);
      setEditingEvent(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update event");
    },
  });

  const deleteMutation = trpc.event.delete.useMutation({
    onSuccess: () => {
      toast.success("Event deleted successfully");
      utils.event.list.invalidate();
      utils.admin.getStats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete event");
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    const data = {
      title,
      slug: title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now(),
      description: formData.get("description") as string || undefined,
      comedianId: parseInt(formData.get("comedianId") as string),
      venueId: parseInt(formData.get("venueId") as string),
      eventDate: new Date(formData.get("eventDate") as string).getTime(),
      ticketUrl: formData.get("ticketUrl") as string || undefined,
      ticketProvider: formData.get("ticketProvider") as string || undefined,
      minPrice: formData.get("minPrice") as string || undefined,
      maxPrice: formData.get("maxPrice") as string || undefined,
      imageUrl: formData.get("imageUrl") as string || undefined,
      ageRestriction: formData.get("ageRestriction") as string || "18+",
      isFeatured: formData.get("isFeatured") === "on",
    };

    if (editingEvent) {
      updateMutation.mutate({ id: editingEvent.event.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Events</CardTitle>
          <CardDescription>Manage comedy show events</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingEvent(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEvent ? "Edit Event" : "Add New Event"}</DialogTitle>
              <DialogDescription>
                {editingEvent ? "Update event details" : "Add a new comedy show event"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input id="title" name="title" required defaultValue={editingEvent?.event.title} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="comedianId">Comedian *</Label>
                  <Select name="comedianId" defaultValue={editingEvent?.event.comedianId?.toString()}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select comedian" />
                    </SelectTrigger>
                    <SelectContent>
                      {comedians?.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="venueId">Venue *</Label>
                  <Select name="venueId" defaultValue={editingEvent?.event.venueId?.toString()}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select venue" />
                    </SelectTrigger>
                    <SelectContent>
                      {venues?.map((v) => (
                        <SelectItem key={v.id} value={v.id.toString()}>{v.name} - {v.city}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" rows={3} defaultValue={editingEvent?.event.description} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Event Date & Time *</Label>
                  <Input
                    id="eventDate"
                    name="eventDate"
                    type="datetime-local"
                    required
                    defaultValue={editingEvent?.event.eventDate ? new Date(editingEvent.event.eventDate).toISOString().slice(0, 16) : ""}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ageRestriction">Age Restriction</Label>
                  <Input id="ageRestriction" name="ageRestriction" defaultValue={editingEvent?.event.ageRestriction || "18+"} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ticketUrl">Ticket URL</Label>
                  <Input id="ticketUrl" name="ticketUrl" defaultValue={editingEvent?.event.ticketUrl} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticketProvider">Ticket Provider</Label>
                  <Input id="ticketProvider" name="ticketProvider" placeholder="e.g., Ticketmaster" defaultValue={editingEvent?.event.ticketProvider} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minPrice">Min Price ($)</Label>
                  <Input id="minPrice" name="minPrice" type="number" step="0.01" defaultValue={editingEvent?.event.minPrice} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxPrice">Max Price ($)</Label>
                  <Input id="maxPrice" name="maxPrice" type="number" step="0.01" defaultValue={editingEvent?.event.maxPrice} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" name="imageUrl" defaultValue={editingEvent?.event.imageUrl} />
              </div>
              <div className="flex items-center gap-2">
                <Switch id="isFeatured" name="isFeatured" defaultChecked={editingEvent?.event.isFeatured} />
                <Label htmlFor="isFeatured">Featured Event</Label>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {editingEvent ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : events && events.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Comedian</TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((item: any) => (
                <TableRow key={item.event.id}>
                  <TableCell className="font-medium">
                    {item.event.title}
                    {item.event.isFeatured && <Badge className="ml-2">Featured</Badge>}
                  </TableCell>
                  <TableCell>{item.comedian?.name}</TableCell>
                  <TableCell>{item.venue?.name}</TableCell>
                  <TableCell>{new Date(item.event.eventDate).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingEvent(item);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this event?")) {
                            deleteMutation.mutate({ id: item.event.id });
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-center py-8 text-muted-foreground">No events yet. Add your first event!</p>
        )}
      </CardContent>
    </Card>
  );
}

function VenuesTab() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: venues, isLoading } = trpc.venue.list.useQuery({ limit: 100 });

  const createMutation = trpc.venue.create.useMutation({
    onSuccess: () => {
      toast.success("Venue created successfully");
      utils.venue.list.invalidate();
      utils.admin.getStats.invalidate();
      setIsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create venue");
    },
  });

  const updateMutation = trpc.venue.update.useMutation({
    onSuccess: () => {
      toast.success("Venue updated successfully");
      utils.venue.list.invalidate();
      setIsDialogOpen(false);
      setEditingVenue(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update venue");
    },
  });

  const deleteMutation = trpc.venue.delete.useMutation({
    onSuccess: () => {
      toast.success("Venue deleted successfully");
      utils.venue.list.invalidate();
      utils.admin.getStats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete venue");
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const data = {
      name,
      slug: name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      address: formData.get("address") as string || undefined,
      city: formData.get("city") as string,
      state: formData.get("state") as string || undefined,
      country: formData.get("country") as string || "USA",
      postalCode: formData.get("postalCode") as string || undefined,
      latitude: formData.get("latitude") as string,
      longitude: formData.get("longitude") as string,
      capacity: parseInt(formData.get("capacity") as string) || undefined,
      websiteUrl: formData.get("websiteUrl") as string || undefined,
      phone: formData.get("phone") as string || undefined,
    };

    if (editingVenue) {
      updateMutation.mutate({ id: editingVenue.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Venues</CardTitle>
          <CardDescription>Manage comedy club venues</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingVenue(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Venue
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingVenue ? "Edit Venue" : "Add New Venue"}</DialogTitle>
              <DialogDescription>
                {editingVenue ? "Update venue details" : "Add a new comedy club venue"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Venue Name *</Label>
                <Input id="name" name="name" required defaultValue={editingVenue?.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" defaultValue={editingVenue?.address} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" name="city" required defaultValue={editingVenue?.city} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" name="state" defaultValue={editingVenue?.state} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input id="postalCode" name="postalCode" defaultValue={editingVenue?.postalCode} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude *</Label>
                  <Input id="latitude" name="latitude" required defaultValue={editingVenue?.latitude} placeholder="e.g., 40.7128" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude *</Label>
                  <Input id="longitude" name="longitude" required defaultValue={editingVenue?.longitude} placeholder="e.g., -74.0060" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input id="capacity" name="capacity" type="number" defaultValue={editingVenue?.capacity} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" defaultValue={editingVenue?.phone} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="websiteUrl">Website URL</Label>
                <Input id="websiteUrl" name="websiteUrl" defaultValue={editingVenue?.websiteUrl} />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {editingVenue ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : venues && venues.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Venue</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {venues.map((venue) => (
                <TableRow key={venue.id}>
                  <TableCell className="font-medium">{venue.name}</TableCell>
                  <TableCell>{venue.city}{venue.state ? `, ${venue.state}` : ""}</TableCell>
                  <TableCell>{venue.capacity || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingVenue(venue);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this venue?")) {
                            deleteMutation.mutate({ id: venue.id });
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-center py-8 text-muted-foreground">No venues yet. Add your first venue!</p>
        )}
      </CardContent>
    </Card>
  );
}

function AutomationTab() {
  const utils = trpc.useUtils();
  const { data: jobStatus, isLoading: statusLoading, refetch: refetchStatus } = trpc.automation.getJobStatus.useQuery();

  const syncEventsMutation = trpc.automation.syncEvents.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`Event sync completed: ${result.details.eventsAdded || 0} events added`);
      } else {
        toast.error(result.error || "Event sync failed");
      }
      refetchStatus();
      utils.event.list.invalidate();
      utils.comedian.list.invalidate();
      utils.venue.list.invalidate();
      utils.admin.getStats.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to sync events");
    },
  });

  const updateScoresMutation = trpc.automation.updateSocialScores.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`Social scores updated: ${result.details.comediansUpdated || 0} comedians updated`);
      } else {
        toast.error(result.error || "Score update failed");
      }
      refetchStatus();
      utils.comedian.list.invalidate();
      utils.comedian.getHotlist.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update social scores");
    },
  });

  const sendNotificationsMutation = trpc.automation.sendNotifications.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(`Notifications sent: ${result.details.notificationsSent || 0} notifications`);
      } else {
        toast.error(result.error || "Notification job failed");
      }
      refetchStatus();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send notifications");
    },
  });

  const runAllJobsMutation = trpc.automation.runAllDueJobs.useMutation({
    onSuccess: (results) => {
      const successCount = results.filter((r: any) => r.success).length;
      toast.success(`Ran ${successCount}/${results.length} jobs successfully`);
      refetchStatus();
      utils.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to run jobs");
    },
  });

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return "Never";
    const d = new Date(date);
    return d.toLocaleString();
  };

  const isAnyJobRunning = syncEventsMutation.isPending || updateScoresMutation.isPending || 
                          sendNotificationsMutation.isPending || runAllJobsMutation.isPending;

  // Social Media Test Panel Component
  const SocialMediaTestPanel = () => {
    const [testPlatform, setTestPlatform] = useState<string>("twitter");
    const [testHandle, setTestHandle] = useState<string>("");
    const [testResult, setTestResult] = useState<any>(null);
    const [isTesting, setIsTesting] = useState(false);

    const twitterQuery = trpc.automation.getTwitterMetrics.useQuery(
      { username: testHandle },
      { enabled: false }
    );
    const youtubeQuery = trpc.automation.getYouTubeMetrics.useQuery(
      { channelId: testHandle },
      { enabled: false }
    );
    const tiktokQuery = trpc.automation.getTikTokMetrics.useQuery(
      { username: testHandle },
      { enabled: false }
    );

    const handleTest = async () => {
      if (!testHandle.trim()) {
        toast.error("Please enter a username or channel ID");
        return;
      }
      setIsTesting(true);
      setTestResult(null);
      try {
        let result;
        if (testPlatform === "twitter") {
          result = await twitterQuery.refetch();
        } else if (testPlatform === "youtube") {
          result = await youtubeQuery.refetch();
        } else if (testPlatform === "tiktok") {
          result = await tiktokQuery.refetch();
        }
        if (result?.data) {
          setTestResult(result.data);
          if (result.data.error) {
            toast.error(result.data.error);
          } else {
            toast.success(`Fetched ${testPlatform} data for ${testHandle}`);
          }
        }
      } catch (error: any) {
        toast.error(error.message || "Failed to fetch data");
      } finally {
        setIsTesting(false);
      }
    };

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Social Media API Test
          </CardTitle>
          <CardDescription>
            Test the real social media API integrations by fetching live data for any username.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Label>Platform</Label>
              <Select value={testPlatform} onValueChange={setTestPlatform}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="twitter">Twitter/X</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-[2] min-w-[250px]">
              <Label>
                {testPlatform === "youtube" ? "Channel ID or URL" : "Username"}
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder={testPlatform === "youtube" ? "@channelname or UCxxxx" : "username"}
                  value={testHandle}
                  onChange={(e) => setTestHandle(e.target.value)}
                />
                <Button onClick={handleTest} disabled={isTesting}>
                  {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Test"}
                </Button>
              </div>
            </div>
          </div>

          {testResult && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Results for @{testResult.username}</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Followers:</span>
                  <p className="font-semibold">{testResult.followers?.toLocaleString() || 0}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Following:</span>
                  <p className="font-semibold">{testResult.following?.toLocaleString() || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Posts/Videos:</span>
                  <p className="font-semibold">{testResult.posts?.toLocaleString() || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Verified:</span>
                  <p className="font-semibold">{testResult.verified ? "Yes ✓" : "No"}</p>
                </div>
              </div>
              {testResult.profileUrl && (
                <a
                  href={testResult.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline text-sm mt-2 inline-block"
                >
                  View Profile →
                </a>
              )}
              {testResult.error && (
                <p className="text-destructive text-sm mt-2">{testResult.error}</p>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Try: <button className="text-primary hover:underline" onClick={() => { setTestPlatform("twitter"); setTestHandle("kevinhart4real"); }}>@kevinhart4real</button>,{" "}
            <button className="text-primary hover:underline" onClick={() => { setTestPlatform("youtube"); setTestHandle("https://www.youtube.com/@ComedyCentral"); }}>@ComedyCentral</button>,{" "}
            <button className="text-primary hover:underline" onClick={() => { setTestPlatform("tiktok"); setTestHandle("mattrifeofficial"); }}>@mattrifeofficial</button>
          </p>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Automation Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Automation Dashboard
          </CardTitle>
          <CardDescription>
            Manage automated jobs for event syncing, social score updates, and user notifications.
            Jobs run automatically on schedule, but you can trigger them manually here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <Button
              onClick={() => runAllJobsMutation.mutate()}
              disabled={isAnyJobRunning}
              className="gap-2"
            >
              {runAllJobsMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              Run All Due Jobs
            </Button>
            <Button
              variant="outline"
              onClick={() => refetchStatus()}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Status
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Job Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Event Sync Job */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-blue-500" />
              Event Sync
            </CardTitle>
            <CardDescription>
              Fetches comedy events from Ticketmaster API and syncs them to the database.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.eventSync?.lastRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.eventSync?.nextRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frequency:</span>
                <span>Daily</span>
              </div>
            </div>
            <Button
              onClick={() => syncEventsMutation.mutate()}
              disabled={isAnyJobRunning}
              className="w-full gap-2"
              variant="secondary"
            >
              {syncEventsMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Sync Now
            </Button>
            <p className="text-xs text-muted-foreground">
              Requires Ticketmaster API key. Add it in Settings → Secrets.
            </p>
          </CardContent>
        </Card>

        {/* Social Score Update Job */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Social Scores
            </CardTitle>
            <CardDescription>
              Updates trending and social scores for all comedians based on engagement metrics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.socialUpdate?.lastRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.socialUpdate?.nextRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frequency:</span>
                <span>Weekly</span>
              </div>
            </div>
            <Button
              onClick={() => updateScoresMutation.mutate()}
              disabled={isAnyJobRunning}
              className="w-full gap-2"
              variant="secondary"
            >
              {updateScoresMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <TrendingUp className="w-4 h-4" />
              )}
              Update Scores
            </Button>
            <p className="text-xs text-muted-foreground">
              Uses simulated metrics. Connect real social APIs for live data.
            </p>
          </CardContent>
        </Card>

        {/* Notification Job */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-orange-500" />
              Notifications
            </CardTitle>
            <CardDescription>
              Sends notifications to users about upcoming shows from comedians they follow.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.notificationCheck?.lastRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next Run:</span>
                <span>{statusLoading ? "..." : formatDate(jobStatus?.notificationCheck?.nextRun)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frequency:</span>
                <span>Every 6 hours</span>
              </div>
            </div>
            <Button
              onClick={() => sendNotificationsMutation.mutate()}
              disabled={isAnyJobRunning}
              className="w-full gap-2"
              variant="secondary"
            >
              {sendNotificationsMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              Send Notifications
            </Button>
            <p className="text-xs text-muted-foreground">
              Checks for events in the next 7 days for followed comedians.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Social Media API Testing */}
      <SocialMediaTestPanel />

      {/* API Key Setup Info */}
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Settings className="w-5 h-5" />
            API Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Ticketmaster API</h4>
              <p className="text-sm text-muted-foreground mb-3">
                To enable automatic event syncing, you need a Ticketmaster API key.
              </p>
              <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                <li>Visit <a href="https://developer.ticketmaster.com" target="_blank" rel="noopener" className="text-primary hover:underline">developer.ticketmaster.com</a></li>
                <li>Create a free account and get your API key</li>
                <li>Add it as <code className="bg-muted px-1 rounded">TICKETMASTER_API_KEY</code> in Settings → Secrets</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Social Media APIs</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Real social media data is now integrated via built-in APIs:
              </p>
              <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                <li className="text-green-600">✓ Twitter/X API - followers, tweets, engagement</li>
                <li className="text-green-600">✓ YouTube Data API - subscribers, views, videos</li>
                <li className="text-green-600">✓ TikTok API - followers, hearts, videos</li>
                <li className="text-yellow-600">○ Instagram - requires business OAuth (using estimates)</li>
              </ul>
              <p className="text-sm text-muted-foreground mt-2">
                No additional API keys required - uses built-in Manus Data APIs.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
