import { useGetGlobalNews } from "@workspace/api-client-react";
import { Globe, ExternalLink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const SOURCE_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  "BBC World":          { bg: "bg-red-100 dark:bg-red-950/40",     text: "text-red-700 dark:text-red-400",     dot: "bg-red-500" },
  "BBC Business":       { bg: "bg-red-100 dark:bg-red-950/40",     text: "text-red-700 dark:text-red-400",     dot: "bg-red-500" },
  "Bloomberg Markets":  { bg: "bg-black/5 dark:bg-white/5",        text: "text-gray-700 dark:text-gray-300",   dot: "bg-gray-800 dark:bg-gray-300" },
  "Bloomberg Tech":     { bg: "bg-black/5 dark:bg-white/5",        text: "text-gray-700 dark:text-gray-300",   dot: "bg-gray-800 dark:bg-gray-300" },
  "Al Jazeera":         { bg: "bg-yellow-100 dark:bg-yellow-950/40", text: "text-yellow-700 dark:text-yellow-400", dot: "bg-yellow-500" },
  "Sky News":           { bg: "bg-sky-100 dark:bg-sky-950/40",     text: "text-sky-700 dark:text-sky-400",     dot: "bg-sky-500" },
};

const DEFAULT_STYLE = { bg: "bg-muted/50", text: "text-muted-foreground", dot: "bg-muted-foreground" };

function SourceBadge({ source }: { source: string }) {
  const style = SOURCE_STYLES[source] ?? DEFAULT_STYLE;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${style.bg} ${style.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {source}
    </span>
  );
}

export function GlobalNewsPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetGlobalNews({
    query: { refetchInterval: 180000 }
  });

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600/10 rounded-lg text-blue-600">
            <Globe className="w-5 h-5" />
          </div>
          <CardTitle>Global Headlines</CardTitle>
          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            {["BBC World", "Bloomberg Markets", "Al Jazeera", "Sky News"].map((s) => (
              <SourceBadge key={s} source={s} />
            ))}
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8 shrink-0">
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-background p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-20 h-4 rounded-full" />
                  <Skeleton className="w-16 h-3" />
                </div>
                <Skeleton className="w-full h-5" />
                <Skeleton className="w-5/6 h-5" />
                <Skeleton className="w-full h-4" />
                <Skeleton className="w-3/4 h-4" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Globe className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium">Could not load global news.</p>
            <p className="text-sm mt-1">Check your connection and try again.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border/50">
            {data?.articles?.map((article, idx) => (
              <a
                key={idx}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-background p-4 hover:bg-muted/20 transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <SourceBadge source={article.source} />
                  <span className="text-[10px] text-muted-foreground font-mono shrink-0">
                    {article.pubDate
                      ? new Date(article.pubDate).toLocaleDateString("en-SG", {
                          month: "short", day: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })
                      : "Recent"}
                  </span>
                </div>
                <h4 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-3 flex-1">
                  {article.title}
                  <ExternalLink className="inline-block w-3 h-3 ml-1 opacity-0 group-hover:opacity-60 transition-opacity align-middle" />
                </h4>
                {article.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {article.description}
                  </p>
                )}
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
