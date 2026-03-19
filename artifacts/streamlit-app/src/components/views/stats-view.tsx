import React from "react";
import { useGetDatasetStats } from "@workspace/api-client-react";
import { Card } from "@/components/ui-elements";
import { formatNumber } from "@/lib/utils";
import { Calculator, Maximize2, Minimize2, Activity, Sigma } from "lucide-react";

interface StatsViewProps {
  datasetName: string;
  column: string;
}

export function StatsView({ datasetName, column }: StatsViewProps) {
  if (!column) {
    return (
      <Card className="w-full h-[400px] flex items-center justify-center bg-card/50 border-dashed border-2">
        <div className="text-center text-muted-foreground">
          <p className="font-medium text-lg">No Column Selected</p>
          <p className="text-sm mt-2">Select a column in the sidebar to view its statistics.</p>
        </div>
      </Card>
    );
  }

  const { data, isLoading, isError } = useGetDatasetStats(datasetName, { column });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6 h-32 animate-pulse bg-muted/20" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="p-6 bg-destructive/10 text-destructive border-destructive/20">
        Could not load statistics for this column.
      </Card>
    );
  }

  const isNumeric = data.type === 'number';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{data.column}</h2>
          <p className="text-sm font-mono text-muted-foreground uppercase mt-1 tracking-wider">{data.type}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Valid Records</p>
          <p className="text-xl font-bold text-foreground">{formatNumber(data.count)}</p>
        </div>
      </div>

      {isNumeric ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Minimize2 />} title="Minimum" value={formatNumber(data.min!)} />
          <StatCard icon={<Maximize2 />} title="Maximum" value={formatNumber(data.max!)} />
          <StatCard icon={<Calculator />} title="Mean (Avg)" value={formatNumber(data.mean!)} />
          <StatCard icon={<Activity />} title="Median" value={formatNumber(data.median!)} />
          <StatCard icon={<Sigma />} title="Std Dev" value={formatNumber(data.stdDev!)} className="lg:col-span-2" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Count" value={formatNumber(data.count)} />
          <StatCard title="Unique Values" value={formatNumber(data.uniqueCount)} />
          <StatCard title="Null/Empty" value={formatNumber(data.nullCount)} />
        </div>
      )}

      {data.topValues && data.topValues.length > 0 && (
        <Card className="p-6 overflow-hidden">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            Top Values Frequency
          </h3>
          <div className="space-y-3">
            {data.topValues.map((tv, idx) => {
              const percentage = (tv.count / data.count) * 100;
              return (
                <div key={idx} className="relative group">
                  <div className="flex justify-between text-sm mb-1 z-10 relative">
                    <span className="font-medium text-foreground truncate pr-4">{tv.value || '(empty)'}</span>
                    <span className="text-muted-foreground font-mono">{tv.count} <span className="opacity-50">({percentage.toFixed(1)}%)</span></span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-primary/80 h-full rounded-full transition-all duration-1000 ease-out group-hover:bg-primary" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, className }: { title: string, value: string | number, icon?: React.ReactNode, className?: string }) {
  return (
    <Card className={cn("p-6 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-200", className)}>
      <div className="flex justify-between items-start mb-4">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {icon && <div className="text-primary/60 w-5 h-5">{icon}</div>}
      </div>
      <p className="text-3xl font-bold font-mono tracking-tight text-foreground">{value}</p>
    </Card>
  );
}
