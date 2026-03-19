import { useGetNews } from "@workspace/api-client-react";
import { Newspaper, ExternalLink, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function NewsPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetNews({
    query: { refetchInterval: 180000 } // Poll every 3m
  });

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600">
            <Newspaper className="w-5 h-5" />
          </div>
          <CardTitle>Singapore Headlines</CardTitle>
        </div>
        <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-0">
        {isLoading ? (
          <div className="p-4 space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-16 h-4" />
                  <Skeleton className="w-24 h-4" />
                </div>
                <Skeleton className="w-full h-5" />
                <Skeleton className="w-3/4 h-5" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
            <Newspaper className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load news headlines.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {data?.articles?.map((article, idx) => (
              <a 
                key={idx} 
                href={article.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block p-4 hover:bg-muted/10 transition-colors group"
              >
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span className="text-primary/80 uppercase tracking-wider">{article.source}</span>
                    <span>•</span>
                    <span>{article.pubDate ? new Date(article.pubDate).toLocaleDateString('en-SG', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent'}</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
                </div>
                <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                  {article.title}
                </h4>
                {article.description && (
                  <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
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
