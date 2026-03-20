import { useGetCommodities } from "@workspace/api-client-react";
import { TrendingUp, TrendingDown, Minus, RefreshCw, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, string> = {
  "CL=F": "🛢️",
  "BZ=F": "🛢️",
  "GC=F": "🥇",
  "SI=F": "🥈",
};

const ACCENT: Record<string, string> = {
  "CL=F": "from-slate-100 to-slate-50 dark:from-slate-800/50 dark:to-slate-900/30 border-slate-200 dark:border-slate-700",
  "BZ=F": "from-stone-100 to-stone-50 dark:from-stone-800/50 dark:to-stone-900/30 border-stone-200 dark:border-stone-700",
  "GC=F": "from-yellow-50 to-amber-50 dark:from-yellow-950/40 dark:to-amber-950/20 border-yellow-200 dark:border-yellow-800",
  "SI=F": "from-slate-50 to-gray-50 dark:from-slate-900/40 dark:to-gray-900/20 border-slate-200 dark:border-slate-700",
};

export function CommoditiesPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetCommodities({
    query: { refetchInterval: 180000 }
  });

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <CardTitle>Commodities</CardTitle>
            <p className="text-[11px] text-muted-foreground mt-0.5">Crude Oil · Gold · Silver</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data?.updatedAt && (
            <span className="text-[10px] text-muted-foreground font-mono hidden sm:block">
              {new Date(data.updatedAt).toLocaleTimeString("en-SG", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-10 text-muted-foreground text-center">
            <BarChart3 className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load commodity prices.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {data?.commodities?.map((c) => {
              const up = (c.changePct ?? 0) > 0;
              const down = (c.changePct ?? 0) < 0;
              return (
                <div
                  key={c.symbol}
                  className={`bg-gradient-to-br ${ACCENT[c.symbol] ?? "from-muted/30 to-muted/10 border-border"} border rounded-xl p-4 flex flex-col gap-2`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl leading-none">{ICONS[c.symbol] ?? "📈"}</span>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      up   ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                      : down ? "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400"
                      : "bg-muted text-muted-foreground"
                    }`}>
                      {up && <TrendingUp className="w-3 h-3" />}
                      {down && <TrendingDown className="w-3 h-3" />}
                      {!up && !down && <Minus className="w-3 h-3" />}
                      {up ? "+" : ""}{(c.changePct ?? 0).toFixed(2)}%
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted-foreground font-medium">{c.name}</p>
                    <p className="font-bold text-xl tabular-nums font-mono leading-tight">
                      {c.price > 0 ? `$${c.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {c.currency} · {c.unit}
                      {c.change !== 0 && (
                        <span className={`ml-1.5 font-medium ${up ? "text-emerald-600 dark:text-emerald-400" : down ? "text-red-500 dark:text-red-400" : ""}`}>
                          {up ? "+" : ""}{c.change?.toFixed(2)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
