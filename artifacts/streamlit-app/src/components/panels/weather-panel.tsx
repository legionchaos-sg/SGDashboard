import { useGetWeather } from "@workspace/api-client-react";
import {
  Cloud, CloudRain, CloudSun, Sun, CloudLightning,
  RefreshCw, ThermometerSun, MapPin
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTime } from "@/lib/utils";
import { useState } from "react";

const DEFAULT_LOC_1 = "Ang Mo Kio";
const DEFAULT_LOC_2 = "Jurong West";

function getWeatherIcon(forecast: string, size = "w-12 h-12") {
  const f = forecast.toLowerCase();
  if (f.includes("thundery") || f.includes("lightning")) return <CloudLightning className={`${size} text-slate-600 dark:text-slate-300`} />;
  if (f.includes("rain") || f.includes("shower"))        return <CloudRain      className={`${size} text-blue-500`} />;
  if (f.includes("partly cloudy"))                       return <CloudSun       className={`${size} text-amber-500`} />;
  if (f.includes("cloudy"))                              return <Cloud          className={`${size} text-slate-400`} />;
  if (f.includes("fair") || f.includes("sunny"))         return <Sun            className={`${size} text-amber-500`} />;
  return <CloudSun className={`${size} text-slate-400`} />;
}

function getBg(forecast: string) {
  const f = forecast.toLowerCase();
  if (f.includes("thundery") || f.includes("lightning")) return "from-slate-100 to-slate-50 dark:from-slate-800/60 dark:to-slate-900/40";
  if (f.includes("rain") || f.includes("shower"))        return "from-blue-50 to-sky-50 dark:from-blue-950/40 dark:to-sky-950/30";
  if (f.includes("partly cloudy"))                       return "from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/20";
  if (f.includes("cloudy"))                              return "from-slate-50 to-gray-50 dark:from-slate-900/40 dark:to-gray-900/30";
  if (f.includes("fair") || f.includes("sunny"))         return "from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/20";
  return "from-muted/30 to-muted/10";
}

export function WeatherPanel() {
  const [loc1, setLoc1] = useState(DEFAULT_LOC_1);
  const [loc2, setLoc2] = useState(DEFAULT_LOC_2);

  const { data, isLoading, isError, refetch, isFetching } = useGetWeather({
    query: { refetchInterval: 180000 }
  });

  const areas = (data?.forecasts ?? []).map(f => f.area).sort();
  const card1 = data?.forecasts?.find(f => f.area === loc1);
  const card2 = data?.forecasts?.find(f => f.area === loc2);

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-col gap-3 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
              <ThermometerSun className="w-5 h-5" />
            </div>
            <CardTitle>2-Hour Forecast</CardTitle>
            {data?.validPeriod && (
              <span className="text-xs text-muted-foreground font-medium ml-1 hidden sm:inline">
                {formatTime(data.validPeriod.start)} – {formatTime(data.validPeriod.end)}
              </span>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8 shrink-0">
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>

        {/* Location selectors */}
        <div className="flex gap-2">
          {[
            { value: loc1, onChange: setLoc1, other: loc2, label: "Location 1" },
            { value: loc2, onChange: setLoc2, other: loc1, label: "Location 2" },
          ].map(({ value, onChange, other, label }) => (
            <Select key={label} value={value} onValueChange={onChange}>
              <SelectTrigger className="flex-1 h-8 text-xs gap-1.5">
                <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                <SelectValue placeholder={label} />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {areas.map(area => (
                  <SelectItem
                    key={area}
                    value={area}
                    disabled={area === other}
                    className="text-xs"
                  >
                    {area}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-4 flex gap-3 items-stretch">
        {isLoading ? (
          <>
            <Skeleton className="flex-1 rounded-2xl" />
            <Skeleton className="flex-1 rounded-2xl" />
          </>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center w-full text-muted-foreground text-center">
            <Cloud className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load weather data.</p>
          </div>
        ) : (
          <>
            {[card1, card2].map((card, i) =>
              card ? (
                <div
                  key={i}
                  className={`flex-1 bg-gradient-to-br ${getBg(card.forecast)} border border-border/60 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 shadow-sm text-center`}
                >
                  <div className="p-3 bg-white/60 dark:bg-black/20 rounded-full shadow-sm">
                    {getWeatherIcon(card.forecast)}
                  </div>
                  <div>
                    <p className="font-bold text-base">{card.area}</p>
                    <p className="text-sm text-muted-foreground mt-1 leading-snug">{card.forecast}</p>
                  </div>
                </div>
              ) : (
                <div key={i} className="flex-1 border border-dashed border-border/60 rounded-2xl flex items-center justify-center text-muted-foreground text-sm">
                  Select a location
                </div>
              )
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
