import React from "react";
import { 
  useGetBarChartData, 
  useGetLineChartData, 
  useGetScatterChartData 
} from "@workspace/api-client-react";
import { Card } from "@/components/ui-elements";
import { 
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ZAxis 
} from "recharts";

interface ChartsViewProps {
  datasetName: string;
  chartType: "bar" | "line" | "scatter";
  xColumn: string;
  yColumn: string;
  colorColumn: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 backdrop-blur-md border border-border p-4 rounded-xl shadow-xl">
        <p className="font-semibold text-foreground mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={`item-${index}`} className="text-sm flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground">{entry.name}:</span>
            <span className="font-mono font-medium text-foreground">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function ChartsView({ datasetName, chartType, xColumn, yColumn, colorColumn }: ChartsViewProps) {
  
  if (!xColumn || !yColumn) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center bg-card/50 border-dashed border-2">
        <div className="text-center text-muted-foreground">
          <p className="font-medium text-lg">Incomplete Configuration</p>
          <p className="text-sm mt-2">Please select X and Y columns in the sidebar to render the chart.</p>
        </div>
      </Card>
    );
  }

  // We conditionally fetch based on chart type to save network calls
  const isBar = chartType === "bar";
  const isLine = chartType === "line";
  const isScatter = chartType === "scatter";

  const { data: barData, isLoading: barLoading } = useGetBarChartData(
    { dataset: datasetName, xColumn, yColumn, limit: 50 }, 
    { query: { enabled: isBar } }
  );
  
  const { data: lineData, isLoading: lineLoading } = useGetLineChartData(
    { dataset: datasetName, xColumn, yColumn }, 
    { query: { enabled: isLine } }
  );
  
  const { data: scatterData, isLoading: scatterLoading } = useGetScatterChartData(
    { dataset: datasetName, xColumn, yColumn, colorColumn: colorColumn || undefined }, 
    { query: { enabled: isScatter } }
  );

  const isLoading = (isBar && barLoading) || (isLine && lineLoading) || (isScatter && scatterLoading);
  const data = isBar ? barData : isLine ? lineData : scatterData;

  if (isLoading) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center bg-card/50">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-r-transparent animate-spin"></div>
      </Card>
    );
  }

  if (!data || !data.data || data.data.length === 0) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center bg-card/50">
        <p className="text-muted-foreground">No data available for the selected columns.</p>
      </Card>
    );
  }

  const primaryColor = "hsl(var(--primary))";
  const gridColor = "hsl(var(--border) / 0.5)";
  const textColor = "hsl(var(--muted-foreground))";

  return (
    <Card className="w-full h-[600px] p-6 shadow-md bg-card">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-foreground capitalize">{chartType} Chart</h3>
        <p className="text-sm text-muted-foreground">{yColumn} by {xColumn}</p>
      </div>
      
      <div className="w-full h-[480px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart data={data.data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey={data.xKey} stroke={textColor} fontSize={12} tickMargin={12} angle={-45} textAnchor="end" />
              <YAxis stroke={textColor} fontSize={12} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted) / 0.4)'}} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey={data.yKey} fill={primaryColor} radius={[4, 4, 0, 0]} maxBarSize={60} />
            </BarChart>
          ) : chartType === "line" ? (
            <LineChart data={data.data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey={data.xKey} stroke={textColor} fontSize={12} tickMargin={12} />
              <YAxis stroke={textColor} fontSize={12} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}k` : val} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey={data.yKey} stroke={primaryColor} strokeWidth={3} dot={{ r: 4, fill: primaryColor, strokeWidth: 2, stroke: 'hsl(var(--card))' }} activeDot={{ r: 6 }} />
            </LineChart>
          ) : (
            <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis type="number" dataKey={data.xKey} name={xColumn} stroke={textColor} fontSize={12} tickMargin={12} />
              <YAxis type="number" dataKey={data.yKey} name={yColumn} stroke={textColor} fontSize={12} />
              <ZAxis dataKey="z" range={[60, 60]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {/* If colorColumn is set, we'd ideally group data, but for now map single array.
                  In a real advanced app, backend would group scatter data by colorKey. */}
              <Scatter name={`${yColumn} vs ${xColumn}`} data={data.data} fill={primaryColor} />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
