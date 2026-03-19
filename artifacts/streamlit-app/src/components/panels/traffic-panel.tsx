import { useGetTrafficCams } from "@workspace/api-client-react";
import { Video, RefreshCw, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";

export function TrafficPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetTrafficCams({
    query: { refetchInterval: 180000 } // Poll every 3m
  });

  // Take a curated subset or first few cameras to avoid overwhelming the UI
  const cameras = data?.cameras?.slice(0, 4) || [];

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600">
            <Video className="w-5 h-5" />
          </div>
          <CardTitle>Live Traffic Cams</CardTitle>
        </div>
        <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-4 bg-muted/10">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="w-full aspect-video rounded-xl" />
                <Skeleton className="w-3/4 h-4" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
            <Video className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load traffic cameras.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cameras.map((cam) => (
              <div key={cam.cameraId} className="group flex flex-col space-y-2">
                <div className="relative overflow-hidden rounded-xl bg-muted aspect-video border border-border/50 shadow-sm group-hover:shadow-md transition-all">
                  <img 
                    src={cam.imageUrl} 
                    alt={`Traffic cam ${cam.cameraId}`} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-md font-mono flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                    LIVE
                  </div>
                </div>
                <div className="flex items-start justify-between gap-2 px-1">
                  <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate">{cam.location || `Cam ${cam.cameraId}`}</span>
                  </div>
                  {cam.timestamp && (
                    <span className="text-[10px] text-muted-foreground font-mono shrink-0 pt-0.5">
                      {formatTime(cam.timestamp)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
