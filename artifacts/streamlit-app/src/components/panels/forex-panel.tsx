import { useGetForex } from "@workspace/api-client-react";
import { TrendingUp, TrendingDown, Minus, RefreshCw, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

function formatRate(code: string, rate: number): string {
  if (code === "JPY") return rate.toFixed(2);
  return rate.toFixed(4);
}

export function ForexPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetForex({
    query: { refetchInterval: 180000 }
  });

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-600">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <CardTitle>Forex</CardTitle>
            <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">1 SGD =</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data?.updatedAt && (
            <span className="text-[10px] text-muted-foreground font-mono hidden sm:block">
              {data.updatedAt}
            </span>
          )}
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-0">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="w-28 h-4" />
                    <Skeleton className="w-16 h-3" />
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <Skeleton className="w-20 h-5" />
                  <Skeleton className="w-14 h-3" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
            <DollarSign className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load forex rates.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/50">
            {data?.rates?.map((pair) => {
              const up = (pair.changePct ?? 0) > 0;
              const down = (pair.changePct ?? 0) < 0;
              const neutral = (pair.changePct ?? 0) === 0;
              return (
                <li key={pair.code} className="px-4 py-3 hover:bg-muted/10 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl leading-none">{pair.flag}</span>
                    <div>
                      <p className="font-semibold text-sm">{pair.name}</p>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5">{pair.code}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-base tabular-nums font-mono">
                      {formatRate(pair.code, pair.rate)}
                    </p>
                    <div className={`flex items-center justify-end gap-1 text-[11px] font-medium mt-0.5 ${
                      up ? "text-emerald-600 dark:text-emerald-400"
                      : down ? "text-red-500 dark:text-red-400"
                      : "text-muted-foreground"
                    }`}>
                      {up && <TrendingUp className="w-3 h-3" />}
                      {down && <TrendingDown className="w-3 h-3" />}
                      {neutral && <Minus className="w-3 h-3" />}
                      <span>
                        {up ? "+" : ""}{(pair.changePct ?? 0).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
