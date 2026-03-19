import { useGetWeather } from "@workspace/api-client-react";
import { Cloud, CloudRain, CloudSun, Sun, CloudLightning, RefreshCw, ThermometerSun } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function WeatherPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetWeather({
    query: { refetchInterval: 300000 } // Poll every 5m
  });

  const getWeatherIcon = (forecast: string) => {
    const f = forecast.toLowerCase();
    if (f.includes('thundery') || f.includes('lightning')) return <CloudLightning className="w-8 h-8 text-slate-600" />;
    if (f.includes('rain') || f.includes('shower')) return <CloudRain className="w-8 h-8 text-blue-500" />;
    if (f.includes('partly cloudy')) return <CloudSun className="w-8 h-8 text-amber-500" />;
    if (f.includes('cloudy')) return <Cloud className="w-8 h-8 text-slate-400" />;
    if (f.includes('fair') || f.includes('sunny')) return <Sun className="w-8 h-8 text-amber-500" />;
    return <CloudSun className="w-8 h-8 text-slate-400" />;
  };

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
            <ThermometerSun className="w-5 h-5" />
          </div>
          <CardTitle>2-Hour Forecast</CardTitle>
        </div>
        <div className="flex items-center gap-3">
          {data?.validPeriod && (
            <span className="text-xs text-muted-foreground font-medium">
              {formatTime(data.validPeriod.start)} - {formatTime(data.validPeriod.end)}
            </span>
          )}
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-4 bg-slate-50/50 dark:bg-transparent">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
            <Cloud className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load weather data.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {data?.forecasts?.map((item) => (
              <div 
                key={item.area} 
                className="bg-background border border-border/60 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3"
              >
                <div className="shrink-0 p-1 bg-muted/30 rounded-full">
                  {getWeatherIcon(item.forecast)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate" title={item.area}>{item.area}</p>
                  <p className="text-xs text-muted-foreground truncate" title={item.forecast}>{item.forecast}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
