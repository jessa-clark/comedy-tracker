import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MapPin, Loader2, Navigation } from "lucide-react";
import { toast } from "sonner";

interface LocationFilterProps {
  onLocationChange: (location: { latitude: number; longitude: number; radius: number; city?: string } | null) => void;
  initialRadius?: number;
}

export function LocationFilter({ onLocationChange, initialRadius = 50 }: LocationFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number; city?: string } | null>(null);
  const [radius, setRadius] = useState(initialRadius);
  const [manualCity, setManualCity] = useState("");

  // Try to get user's location on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem("userLocation");
    if (savedLocation) {
      try {
        const parsed = JSON.parse(savedLocation);
        setLocation(parsed);
        setRadius(parsed.radius || initialRadius);
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, [initialRadius]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Try to reverse geocode to get city name
        let city = "Your Location";
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          city = data.address?.city || data.address?.town || data.address?.village || "Your Location";
        } catch (e) {
          // Use default if geocoding fails
        }

        const newLocation = { latitude, longitude, city };
        setLocation(newLocation);
        localStorage.setItem("userLocation", JSON.stringify({ ...newLocation, radius }));
        onLocationChange({ ...newLocation, radius });
        setIsLoading(false);
        toast.success(`Location set to ${city}`);
      },
      (error) => {
        setIsLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error("Location access denied. Please enable location services.");
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error("Location information unavailable.");
            break;
          case error.TIMEOUT:
            toast.error("Location request timed out.");
            break;
          default:
            toast.error("An error occurred while getting your location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleRadiusChange = (value: number[]) => {
    const newRadius = value[0];
    setRadius(newRadius);
    if (location) {
      localStorage.setItem("userLocation", JSON.stringify({ ...location, radius: newRadius }));
      onLocationChange({ ...location, radius: newRadius });
    }
  };

  const clearLocation = () => {
    setLocation(null);
    setManualCity("");
    localStorage.removeItem("userLocation");
    onLocationChange(null);
    toast.success("Location filter cleared");
  };

  const applyLocation = () => {
    if (location) {
      onLocationChange({ ...location, radius });
      setIsOpen(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2">
          <MapPin className="w-4 h-4" />
          {location ? (
            <span className="max-w-[150px] truncate">
              {location.city || "Near me"} ({radius} mi)
            </span>
          ) : (
            "Set Location"
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <div className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">Find Events Near You</h4>
            <p className="text-sm text-muted-foreground">
              Set your location to discover comedy shows in your area.
            </p>
          </div>

          {/* Detect location button */}
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={detectLocation}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            {isLoading ? "Detecting..." : "Use My Location"}
          </Button>

          {/* Current location display */}
          {location && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-medium">{location.city || "Your Location"}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </p>
            </div>
          )}

          {/* Radius slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Search Radius</Label>
              <span className="text-sm font-medium">{radius} miles</span>
            </div>
            <Slider
              value={[radius]}
              onValueChange={handleRadiusChange}
              min={5}
              max={200}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>5 mi</span>
              <span>200 mi</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {location && (
              <Button variant="outline" className="flex-1" onClick={clearLocation}>
                Clear
              </Button>
            )}
            <Button
              className="flex-1"
              onClick={applyLocation}
              disabled={!location}
            >
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
