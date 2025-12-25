import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, TrendingUp, CheckCircle, Twitter, Instagram, Youtube } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ComedianCardProps {
  comedian: {
    id: number;
    name: string;
    slug: string;
    bio?: string | null;
    imageUrl?: string | null;
    isVerified?: boolean | null;
    isFeatured?: boolean | null;
    isUpcoming?: boolean | null;
    socialScore?: number | null;
    trendingScore?: number | null;
    twitterUrl?: string | null;
    instagramUrl?: string | null;
    youtubeUrl?: string | null;
  };
  isFollowing?: boolean;
  onFollowChange?: () => void;
  showTrendingScore?: boolean;
}

export function ComedianCard({ comedian, isFollowing, onFollowChange, showTrendingScore = false }: ComedianCardProps) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const followMutation = trpc.user.follow.useMutation({
    onSuccess: () => {
      toast.success(`Now following ${comedian.name}`);
      utils.user.getFollows.invalidate();
      utils.user.isFollowing.invalidate({ comedianId: comedian.id });
      onFollowChange?.();
    },
    onError: () => {
      toast.error("Failed to follow comedian");
    },
  });

  const unfollowMutation = trpc.user.unfollow.useMutation({
    onSuccess: () => {
      toast.success(`Unfollowed ${comedian.name}`);
      utils.user.getFollows.invalidate();
      utils.user.isFollowing.invalidate({ comedianId: comedian.id });
      onFollowChange?.();
    },
    onError: () => {
      toast.error("Failed to unfollow comedian");
    },
  });

  const handleFollowClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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

  const isPending = followMutation.isPending || unfollowMutation.isPending;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <Link href={`/comedians/${comedian.slug}`}>
        <div className="relative aspect-square bg-muted overflow-hidden">
          {comedian.imageUrl ? (
            <img
              src={comedian.imageUrl}
              alt={comedian.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="text-4xl bg-primary text-primary-foreground">
                  {comedian.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {comedian.isVerified && (
              <Badge className="bg-blue-500 text-white gap-1">
                <CheckCircle className="w-3 h-3" />
                Verified
              </Badge>
            )}
            {comedian.isUpcoming && (
              <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white">
                Rising Star
              </Badge>
            )}
          </div>

          {/* Trending score */}
          {showTrendingScore && comedian.trendingScore && comedian.trendingScore > 0 && (
            <Badge variant="secondary" className="absolute top-2 right-2 gap-1">
              <TrendingUp className="w-3 h-3" />
              {comedian.trendingScore}
            </Badge>
          )}
        </div>

        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                {comedian.name}
              </h3>
              {comedian.bio && (
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                  {comedian.bio}
                </p>
              )}
            </div>
          </div>

          {/* Social links */}
          <div className="flex items-center gap-3 mt-3">
            {comedian.twitterUrl && (
              <a
                href={comedian.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {comedian.instagramUrl && (
              <a
                href={comedian.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {comedian.youtubeUrl && (
              <a
                href={comedian.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Follow button */}
          <Button
            variant={isFollowing ? "secondary" : "default"}
            size="sm"
            className="w-full mt-4 gap-2"
            onClick={handleFollowClick}
            disabled={isPending}
          >
            <Heart className={`w-4 h-4 ${isFollowing ? "fill-current" : ""}`} />
            {isFollowing ? "Following" : "Follow"}
          </Button>
        </CardContent>
      </Link>
    </Card>
  );
}
