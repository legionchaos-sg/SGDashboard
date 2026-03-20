import { useGetGlobalNews } from "@workspace/api-client-react";
import { Globe, ExternalLink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const ALL_SOURCES = ["BBC World", "BBC Business", "Bloomberg Markets", "Bloomberg Tech", "Al Jazeera", "Sky News", "CNN"];

const SOURCE_STYLES: Record<string, { active: string; inactive: string; dot: string }> = {
  "BBC World":         { active: "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800",               inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-red-500" },
  "BBC Business":      { active: "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800",               inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-red-500" },
  "Bloomberg Markets": { active: "bg-zinc-100 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-600",          inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-zinc-700 dark:bg-zinc-300" },
  "Bloomberg Tech":    { active: "bg-zinc-100 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-600",          inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-zinc-700 dark:bg-zinc-300" },
  "Al Jazeera":        { active: "bg-yellow-100 dark:bg-yellow-950/60 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-800", inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-yellow-500" },
  "Sky News":          { active: "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 border-sky-300 dark:border-sky-800",               inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-sky-500" },
  "CNN":               { active: "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-800",          inactive: "bg-muted/30 text-muted-foreground border-border opacity-40", dot: "bg-rose-600" },
};

const CARD_ACCENT: Record<string, string> = {
  "BBC World":         "border-l-red-500",
  "BBC Business":      "border-l-red-400",
  "Bloomberg Markets": "border-l-zinc-500",
  "Bloomberg Tech":    "border-l-zinc-400",
  "Al Jazeera":        "border-l-yellow-500",
  "Sky News":          "border-l-sky-500",
  "CNN":               "border-l-rose-600",
};

function SourceBadge({ source, active, onToggle }: { source: string; active: boolean; onToggle: () => void }) {
  const style = SOURCE_STYLES[source] ?? { active: "bg-muted text-foreground border-border", inactive: "opacity-40 bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" };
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

export function GlobalNewsPanel() {
  const [enabledSources, setEnabledSources] = useState<Set<string>>(new Set(ALL_SOURCES));
  const [limit, setLimit] = useState<5 | 10>(5);

  const { data, isLoading, isError, refetch, isFetching } = useGetGlobalNews({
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

  const filtered = (data?.articles ?? [])
    .filter((a) => enabledSources.has(a.source))
    .slice(0, limit);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-3 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600/10 rounded-lg text-blue-600">
              <Globe className="w-5 h-5" />
            </div>
            <CardTitle>Global Headlines</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {/* Top 5 / Top 10 toggle */}
            <div className="flex items-center rounded-lg border border-border overflow-hidden text-[11px] font-semibold">
              <button
                onClick={() => setLimit(5)}
                className={`px-3 py-1.5 transition-colors ${limit === 5 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50"}`}
              >
                Top 5
              </button>
              <button
                onClick={() => setLimit(10)}
                className={`px-3 py-1.5 transition-colors border-l border-border ${limit === 10 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted/50"}`}
              >
                Top 10
              </button>
            </div>
            <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8 shrink-0">
              <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Source toggles */}
        <div className="flex flex-wrap gap-1.5">
          {ALL_SOURCES.map((s) => (
            <SourceBadge key={s} source={s} active={enabledSources.has(s)} onToggle={() => toggleSource(s)} />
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
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="p-4 flex gap-4">
                <Skeleton className="w-16 h-4 rounded-full shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-full h-4" />
                  <Skeleton className="w-4/5 h-4" />
                  <Skeleton className="w-2/3 h-3" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Globe className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium">Could not load global news.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Globe className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium">No sources selected.</p>
            <p className="text-sm mt-1">Toggle at least one source above.</p>
          </div>
        ) : (
          <ol className="divide-y divide-border/50">
            {filtered.map((article, idx) => {
              const accent = CARD_ACCENT[article.source] ?? "border-l-muted";
              const style = SOURCE_STYLES[article.source];
              return (
                <li key={idx} className={`border-l-4 ${accent}`}>
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex gap-4 px-5 py-4 hover:bg-muted/20 transition-colors"
                  >
                    <span className="text-3xl font-black text-muted-foreground/20 leading-none select-none w-7 shrink-0 pt-0.5">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style?.active ?? "bg-muted text-foreground border-border"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${style?.dot ?? "bg-muted-foreground"}`} />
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
