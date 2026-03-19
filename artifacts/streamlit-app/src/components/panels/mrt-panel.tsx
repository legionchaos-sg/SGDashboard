import { useGetMrtStatus } from "@workspace/api-client-react";
import { Train, CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function MrtPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useGetMrtStatus({
    query: { refetchInterval: 180000 } // Poll every 3m
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'delay': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'disrupted': return <AlertOctagon className="w-5 h-5 text-destructive" />;
      default: return <HelpCircle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Train className="w-5 h-5" />
          </div>
          <CardTitle>MRT Status</CardTitle>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-medium">
            {data?.updatedAt ? `Updated ${formatTime(data.updatedAt)}` : 'Live'}
          </span>
          <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} className="h-8 w-8">
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-0">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-6 rounded-md" />
                  <Skeleton className="w-32 h-5" />
                </div>
                <Skeleton className="w-6 h-6 rounded-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
            <AlertTriangle className="w-10 h-10 mb-2 opacity-20" />
            <p>Could not load MRT status.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/50">
            {data?.lines?.map((line) => (
              <li key={line.code} className="p-4 hover:bg-muted/10 transition-colors flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <span 
                    className="px-2 py-1 text-xs font-bold text-white rounded-md w-12 text-center shadow-sm"
                    style={{ backgroundColor: line.color || '#888' }}
                  >
                    {line.code}
                  </span>
                  <div>
                    <p className="font-semibold text-sm">{line.name}</p>
                    {line.message && (
                      <p className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate">{line.message}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground capitalize hidden sm:block">
                    {line.status}
                  </span>
                  <div className="bg-background rounded-full p-1 shadow-sm border border-border/50 group-hover:scale-110 transition-transform">
                    {getStatusIcon(line.status)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
