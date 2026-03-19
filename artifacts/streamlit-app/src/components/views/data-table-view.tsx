import React from "react";
import { useGetDataset } from "@workspace/api-client-react";
import { Card } from "@/components/ui-elements";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Hash, Type, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ColumnMeta } from "@workspace/api-client-react/src/generated/api.schemas";

interface DataTableViewProps {
  datasetName: string;
  page: number;
  pageSize: number;
  sortColumn: string;
  sortDir: "asc" | "desc";
  filterColumn: string;
  filterValue: string;
  onPageChange: (p: number) => void;
  onSortChange: (col: string, dir: "asc" | "desc") => void;
}

export function DataTableView({
  datasetName,
  page,
  pageSize,
  sortColumn,
  sortDir,
  filterColumn,
  filterValue,
  onPageChange,
  onSortChange,
}: DataTableViewProps) {
  
  const { data, isLoading, isError } = useGetDataset(datasetName, {
    page,
    pageSize,
    sortColumn: sortColumn || undefined,
    sortDir: sortColumn ? sortDir : undefined,
    filterColumn: filterColumn || undefined,
    filterValue: filterValue || undefined,
  });

  if (isLoading) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center bg-card/50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-r-transparent animate-spin"></div>
          <p className="text-muted-foreground font-medium">Loading dataset...</p>
        </div>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card className="w-full p-12 flex items-center justify-center bg-destructive/5 border-destructive/20 text-destructive">
        <div className="text-center">
          <p className="font-bold text-lg">Failed to load dataset</p>
          <p className="text-sm opacity-80 mt-1">Please try again or select a different dataset.</p>
        </div>
      </Card>
    );
  }

  const handleHeaderClick = (colName: string) => {
    if (sortColumn === colName) {
      onSortChange(colName, sortDir === "asc" ? "desc" : "asc");
    } else {
      onSortChange(colName, "asc");
    }
  };

  const getIconForType = (type: ColumnMeta["type"]) => {
    switch(type) {
      case 'number': return <Hash className="w-3.5 h-3.5 opacity-50" />;
      case 'date': return <Calendar className="w-3.5 h-3.5 opacity-50" />;
      case 'string':
      default: return <Type className="w-3.5 h-3.5 opacity-50" />;
    }
  };

  const formatCellData = (value: unknown, type: string) => {
    if (value === null || value === undefined) return <span className="text-muted-foreground/40 italic">null</span>;
    if (type === 'number' && typeof value === 'number') {
      return Number.isInteger(value) ? value : value.toFixed(4);
    }
    return String(value);
  };

  const totalPages = Math.ceil(data.total / pageSize);

  return (
    <Card className="flex flex-col overflow-hidden shadow-md">
      <div className="overflow-x-auto max-h-[700px] relative">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th className="px-6 py-4 font-semibold w-16 border-b border-border">#</th>
              {data.columns.map((col) => (
                <th 
                  key={col.name} 
                  className="px-6 py-4 font-semibold border-b border-border cursor-pointer hover:bg-muted/80 hover:text-foreground transition-colors group select-none whitespace-nowrap"
                  onClick={() => handleHeaderClick(col.name)}
                >
                  <div className="flex items-center gap-2">
                    {getIconForType(col.type)}
                    <span>{col.name}</span>
                    <span className="ml-1 text-primary">
                      {sortColumn === col.name ? (
                        sortDir === "asc" ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 opacity-0 group-hover:opacity-50 transition-opacity" />
                      )}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono text-sm divide-y divide-border/50">
            {data.rows.length === 0 ? (
              <tr>
                <td colSpan={data.columns.length + 1} className="px-6 py-12 text-center text-muted-foreground bg-card">
                  No data found matching your filters.
                </td>
              </tr>
            ) : (
              data.rows.map((row, idx) => (
                <tr key={idx} className="bg-card hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-3 text-muted-foreground border-r border-border/30">
                    {(page - 1) * pageSize + idx + 1}
                  </td>
                  {data.columns.map((col) => (
                    <td key={col.name} className="px-6 py-3 whitespace-nowrap">
                      {formatCellData(row[col.name], col.type)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/20">
        <span className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{Math.min((page - 1) * pageSize + 1, data.total)}</span> to <span className="font-semibold text-foreground">{Math.min(page * pageSize, data.total)}</span> of <span className="font-semibold text-foreground">{data.total}</span> entries
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="p-2 rounded-lg border border-input bg-card text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="px-4 py-2 text-sm font-medium bg-primary/10 text-primary rounded-lg">
            Page {page} of {totalPages || 1}
          </div>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-2 rounded-lg border border-input bg-card text-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  );
}
