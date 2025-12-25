import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EventCard } from "@/components/EventCard";
import { ComedianCard } from "@/components/ComedianCard";
import { LocationFilter } from "@/components/LocationFilter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  LayoutDashboard,
  Heart,
  Calendar,
  Ticket,
  Bell,
  Settings,
  MapPin,
  CheckCircle,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";

interface LocationState {
  latitude: number;
  longitude: number;
  radius: number;
  city?: string;
}

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [location, setLocation] = useState<LocationState | null>(null);

  // Redirect to login if not authenticated
  if (!loading && !isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="py-12 text-center">
              <LayoutDashboard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
              <p className="text-muted-foreground mb-6">
                Please sign in to access your dashboard and manage your followed comedians.
              </p>
              <a href={getLoginUrl()}>
                <Button size="lg">Sign In</Button>
              </a>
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
            <LayoutDashboard className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">My Dashboard</h1>
          </div>
          <p className="text-muted-foreground">
            Welcome back, {user?.name || "Comedy Fan"}! Manage your followed comedians and upcoming events.
          </p>
        </div>
      </section>

      {/* Dashboard Content */}
      <section className="py-8 flex-1">
        <div className="container">
          <Tabs defaultValue="following" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
              <TabsTrigger value="following" className="gap-2">
                <Heart className="w-4 h-4" />
                <span className="hidden sm:inline">Following</span>
              </TabsTrigger>
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Events</span>
              </TabsTrigger>
              <TabsTrigger value="tickets" className="gap-2">
                <Ticket className="w-4 h-4" />
                <span className="hidden sm:inline">Tickets</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2">
                <Bell className="w-4 h-4" />
                <span className="hidden sm:inline">Alerts</span>
              </TabsTrigger>
            </TabsList>

            {/* Following Tab */}
            <TabsContent value="following">
              <FollowingTab />
            </TabsContent>

            {/* Events Tab */}
            <TabsContent value="events">
              <EventsTab location={location} setLocation={setLocation} />
            </TabsContent>

            {/* Tickets Tab */}
            <TabsContent value="tickets">
              <TicketsTab />
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <NotificationsTab />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FollowingTab() {
  const { data: follows, isLoading, refetch } = trpc.user.getFollows.useQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg" />
        ))}
      </div>
    );
  }

  if (!follows || follows.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Followed Comedians</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Start following your favorite comedians to get personalized updates and never miss a show!
          </p>
          <Link href="/comedians">
            <Button>Browse Comedians</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Following {follows.length} comedian{follows.length !== 1 ? "s" : ""}
        </p>
        <Link href="/comedians">
          <Button variant="outline" size="sm">
            Discover More
          </Button>
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {follows.map((follow) => (
          follow.comedian && (
            <ComedianCard
              key={follow.comedian.id}
              comedian={follow.comedian}
              isFollowing={true}
              onFollowChange={() => refetch()}
            />
          )
        ))}
      </div>
    </div>
  );
}

function EventsTab({ location, setLocation }: { location: LocationState | null; setLocation: (loc: LocationState | null) => void }) {
  const { data: followedEvents, isLoading } = trpc.user.getFollowedEvents.useQuery({ limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="font-semibold">Upcoming Shows from Followed Comedians</h3>
          <p className="text-sm text-muted-foreground">
            Events from comedians you follow
          </p>
        </div>
        <LocationFilter onLocationChange={setLocation} />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-lg" />
          ))}
        </div>
      ) : followedEvents && followedEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {followedEvents.map((item) => (
            <EventCard
              key={item.event.id}
              event={item.event}
              comedian={item.comedian}
              venue={item.venue}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Upcoming Events</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Your followed comedians don't have any scheduled shows yet. Check back soon or browse all events!
            </p>
            <Link href="/events">
              <Button>Browse All Events</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function TicketsTab() {
  const { data: purchases, isLoading } = trpc.user.getTicketPurchases.useQuery({ limit: 20 });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
    );
  }

  if (!purchases || purchases.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Ticket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Ticket History</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            When you click "Get Tickets" on an event, we'll track it here for your reference.
          </p>
          <Link href="/events">
            <Button>Find Events</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        {purchases.length} ticket purchase{purchases.length !== 1 ? "s" : ""} recorded
      </p>
      {purchases.map((item) => (
        <Card key={item.purchase.id}>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Ticket className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">{item.event?.title || "Event"}</h4>
                  <p className="text-sm text-muted-foreground">
                    {item.comedian?.name} at {item.venue?.name}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge variant="secondary">
                      {new Date(item.purchase.purchaseDate).toLocaleDateString()}
                    </Badge>
                    {item.purchase.quantity && item.purchase.quantity > 1 && (
                      <Badge variant="outline">{item.purchase.quantity} tickets</Badge>
                    )}
                    {item.purchase.ticketProvider && (
                      <Badge variant="outline">{item.purchase.ticketProvider}</Badge>
                    )}
                  </div>
                </div>
              </div>
              {item.event?.ticketUrl && (
                <a href={item.event.ticketUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="w-4 h-4" />
                    View Ticket
                  </Button>
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function NotificationsTab() {
  const utils = trpc.useUtils();
  const { data: notifications, isLoading } = trpc.user.getNotifications.useQuery({ limit: 50 });

  const markReadMutation = trpc.user.markNotificationRead.useMutation({
    onSuccess: () => {
      utils.user.getNotifications.invalidate();
      utils.user.getUnreadNotificationCount.invalidate();
    },
  });

  const markAllReadMutation = trpc.user.markAllNotificationsRead.useMutation({
    onSuccess: () => {
      utils.user.getNotifications.invalidate();
      utils.user.getUnreadNotificationCount.invalidate();
      toast.success("All notifications marked as read");
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-lg" />
        ))}
      </div>
    );
  }

  const unreadCount = notifications?.filter((n) => !n.isRead).length || 0;

  if (!notifications || notifications.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Notifications</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            You'll receive notifications when your followed comedians have new shows or when events you're interested in have updates.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}` : "All caught up!"}
        </p>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
          >
            Mark All Read
          </Button>
        )}
      </div>

      <ScrollArea className="h-[500px]">
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`cursor-pointer transition-colors ${!notification.isRead ? "bg-primary/5 border-primary/20" : ""}`}
              onClick={() => {
                if (!notification.isRead) {
                  markReadMutation.mutate({ id: notification.id });
                }
              }}
            >
              <CardContent className="p-4">
                <div className="flex gap-3 items-start">
                  <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${!notification.isRead ? "bg-primary" : "bg-transparent"}`} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium">{notification.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
