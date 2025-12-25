import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, Ticket, ExternalLink } from "lucide-react";
import { Link } from "wouter";

interface EventCardProps {
  event: {
    id: number;
    title: string;
    slug: string;
    eventDate: number;
    imageUrl?: string | null;
    minPrice?: string | null;
    maxPrice?: string | null;
    ticketUrl?: string | null;
    ticketsAvailable?: boolean | null;
    isSoldOut?: boolean | null;
    isFeatured?: boolean | null;
  };
  comedian?: {
    id: number;
    name: string;
    slug: string;
    imageUrl?: string | null;
  } | null;
  venue?: {
    id: number;
    name: string;
    city: string;
    state?: string | null;
  } | null;
  distance?: number;
  showComedian?: boolean;
}

export function EventCard({ event, comedian, venue, distance, showComedian = true }: EventCardProps) {
  const eventDate = new Date(event.eventDate);
  const formattedDate = eventDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const formattedTime = eventDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  const priceDisplay = event.minPrice
    ? event.maxPrice && event.minPrice !== event.maxPrice
      ? `$${event.minPrice} - $${event.maxPrice}`
      : `$${event.minPrice}`
    : "Price TBA";

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative aspect-[16/9] bg-muted overflow-hidden">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : comedian?.imageUrl ? (
          <img
            src={comedian.imageUrl}
            alt={comedian.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <span className="text-4xl">🎤</span>
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-2">
          {event.isFeatured && (
            <Badge className="bg-primary text-primary-foreground">Featured</Badge>
          )}
          {event.isSoldOut && (
            <Badge variant="destructive">Sold Out</Badge>
          )}
        </div>

        {/* Distance badge */}
        {distance !== undefined && (
          <Badge variant="secondary" className="absolute top-2 right-2">
            {distance.toFixed(1)} mi
          </Badge>
        )}
      </div>

      <CardContent className="p-4 space-y-3">
        <div>
          <Link href={`/events/${event.slug}`}>
            <h3 className="font-semibold text-lg hover:text-primary transition-colors line-clamp-1">
              {event.title}
            </h3>
          </Link>
          {showComedian && comedian && (
            <Link href={`/comedians/${comedian.slug}`}>
              <p className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {comedian.name}
              </p>
            </Link>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{formattedDate}</span>
            <Clock className="w-4 h-4 shrink-0 ml-2" />
            <span>{formattedTime}</span>
          </div>
          
          {venue && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="line-clamp-1">
                {venue.name}, {venue.city}{venue.state ? `, ${venue.state}` : ""}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Ticket className="w-4 h-4 shrink-0 text-primary" />
            <span className="font-medium">{priceDisplay}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {event.ticketUrl && !event.isSoldOut ? (
          <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer" className="w-full">
            <Button className="w-full gap-2">
              <ExternalLink className="w-4 h-4" />
              Get Tickets
            </Button>
          </a>
        ) : event.isSoldOut ? (
          <Button className="w-full" disabled>
            Sold Out
          </Button>
        ) : (
          <Link href={`/events/${event.slug}`} className="w-full">
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
