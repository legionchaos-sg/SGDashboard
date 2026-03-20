import { useGetNews } from "@workspace/api-client-react";
import { Newspaper, ExternalLink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const ALL_SOURCES = ["CNA Singapore", "CNA Business", "Yahoo SG", "Shin Min Daily News", "Lianhe Zaobao"];

const SOURCE_STYLES: Record<string, { active: string; inactive: string; dot: string; accent: string }> = {
  "CNA Singapore":      { active: "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800",             inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-red-500",          accent: "border-l-red-500" },
  "CNA Business":       { active: "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800",             inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-red-500",          accent: "border-l-red-400" },
  "Yahoo SG":           { active: "bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 border-violet-300 dark:border-violet-800", inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-violet-500",   accent: "border-l-violet-500" },
  "Shin Min Daily News":{ active: "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-800", inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-amber-500",        accent: "border-l-amber-500" },
  "Lianhe Zaobao":      { active: "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800",       inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-blue-500",         accent: "border-l-blue-500" },
};

const DEFAULT_STYLE = { active: "bg-muted text-foreground border-border", inactive: "opacity-40 bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground", accent: "border-l-muted" };

function SourceToggle({ source, active, onToggle }: { source: string; active: boolean; onToggle: () => void }) {
  const style = SOURCE_STYLES[source] ?? DEFAULT_STYLE;
  return (
    <button
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all duration-150 cursor-pointer select-none ${active ? style.active : style.inactive}`}
      title={active ? `Hide ${source}` : `Show ${source}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot} ${active ? "" : "opacity-50"}`} />
      {source}
    </button>
  );
}

export function NewsPanel() {
  const [enabledSources, setEnabledSources] = useState<Set<string>>(new Set(ALL_SOURCES));

  const { data, isLoading, isError, refetch, isFetching } = useGetNews({
    query: { refetchInterval: 180000 }
  });

  function toggleSource(source: string) {
    setEnabledSources((prev) => {
      const next = new Set(prev);
      if (next.has(source)) {
        if (next.size === 1) return prev;
        next.delete(source);
      } else {
        next.add(source);
      }
      return next;
    });
  }

  // Top 5 per enabled source, interleaved
  const bySource: Record<string, any[]> = {};
  for (const src of ALL_SOURCES) {
    bySource[src] = (data?.articles ?? []).filter(a => a.source === src).slice(0, 5);
  }

  const filtered: any[] = [];
  const maxPerSource = 5;
  for (let i = 0; i < maxPerSource; i++) {
    for (const src of ALL_SOURCES) {
      if (!enabledSources.has(src)) continue;
      const article = bySource[src]?.[i];
      if (article) filtered.push({ ...article, _rank: i + 1 });
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-3 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600">
              <Newspaper className="w-5 h-5" />
            </div>
            <CardTitle>Singapore Headlines</CardTitle>
            <span className="text-xs text-muted-foreground font-medium ml-1">Top 5 per source</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8 shrink-0">
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_SOURCES.map((s) => (
            <SourceToggle key={s} source={s} active={enabledSources.has(s)} onToggle={() => toggleSource(s)} />
          ))}
          <button
            onClick={() => setEnabledSources(new Set(ALL_SOURCES))}
            className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-2 px-1 transition-colors"
          >
            All
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="divide-y divide-border/50">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 flex gap-3">
                <Skeleton className="w-20 h-4 rounded-full shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-full h-4" />
                  <Skeleton className="w-4/5 h-4" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Newspaper className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load news headlines.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Newspaper className="w-10 h-10 mb-2 opacity-20" />
            <p className="font-medium">No sources selected.</p>
            <p className="text-sm mt-1">Toggle at least one source above.</p>
          </div>
        ) : (
          <ol className="divide-y divide-border/50">
            {filtered.map((article, idx) => {
              const style = SOURCE_STYLES[article.source] ?? DEFAULT_STYLE;
              return (
                <li key={idx} className={`border-l-4 ${style.accent}`}>
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex gap-4 px-5 py-3.5 hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style.active}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                          {article.source}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {article.pubDate
                            ? new Date(article.pubDate).toLocaleDateString("en-SG", {
                                month: "short", day: "numeric",
                                hour: "2-digit", minute: "2-digit",
                              })
                            : "Recent"}
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-snug">
                        {article.title}
                        <ExternalLink className="inline-block w-3 h-3 ml-1 opacity-0 group-hover:opacity-60 transition-opacity align-middle" />
                      </h4>
                      {article.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1 leading-relaxed">
                          {article.description}
                        </p>
                      )}
                    </div>
                  </a>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
