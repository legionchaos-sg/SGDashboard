import React, { useState, useEffect } from "react";
import { useListDatasets } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Database, LayoutDashboard, BarChart2, Table, LineChart, FileText, Settings, SlidersHorizontal, Search } from "lucide-react";

import { DataTableView } from "@/components/views/data-table-view";
import { ChartsView } from "@/components/views/charts-view";
import { StatsView } from "@/components/views/stats-view";
import { Select, Input, Label, Button } from "@/components/ui-elements";

export default function Dashboard() {
  const { data: datasetList, isLoading: datasetsLoading } = useListDatasets();

  // App State
  const [activeTab, setActiveTab] = useState<"table" | "charts" | "stats">("table");
  const [selectedDatasetName, setSelectedDatasetName] = useState<string>("");
  
  // Table State
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortColumn, setSortColumn] = useState<string>("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterColumn, setFilterColumn] = useState<string>("");
  const [filterValue, setFilterValue] = useState<string>("");

  // Chart State
  const [chartType, setChartType] = useState<"bar" | "line" | "scatter">("bar");
  const [xColumn, setXColumn] = useState<string>("");
  const [yColumn, setYColumn] = useState<string>("");
  const [colorColumn, setColorColumn] = useState<string>("");

  // Stats State
  const [statsColumn, setStatsColumn] = useState<string>("");

  const activeDataset = datasetList?.datasets.find(d => d.name === selectedDatasetName);

  // Auto-select first dataset and default columns on load
  useEffect(() => {
    if (datasetList?.datasets.length && !selectedDatasetName) {
      const first = datasetList.datasets[0];
      setSelectedDatasetName(first.name);
    }
  }, [datasetList, selectedDatasetName]);

  // Reset/Set defaults when dataset changes
  useEffect(() => {
    if (activeDataset) {
      setPage(1);
      setSortColumn("");
      setFilterColumn("");
      setFilterValue("");
      
      const numCols = activeDataset.columns.filter(c => c.type === 'number');
      const allCols = activeDataset.columns;
      
      if (allCols.length >= 2) {
        setXColumn(allCols[0].name);
        setYColumn(numCols.length > 0 ? numCols[0].name : allCols[1].name);
      }
      if (allCols.length > 0) {
        setStatsColumn(allCols[0].name);
      }
    }
  }, [activeDataset]);

  if (datasetsLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
        <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4 shadow-lg shadow-primary/20"></div>
        <h1 className="text-xl font-bold font-display animate-pulse">Initializing Dashboard...</h1>
      </div>
    );
  }

  if (!datasetList?.datasets || datasetList.datasets.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
        <img src={`${import.meta.env.BASE_URL}images/dashboard-empty.png`} alt="No data available" className="w-full max-w-md mb-8 rounded-2xl shadow-2xl opacity-90" />
        <h1 className="text-3xl font-bold mb-2">No Datasets Available</h1>
        <p className="text-muted-foreground max-w-md text-center">Connect a data source or upload a CSV via the API to start exploring your data with interactive visualizations.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/20">
      
      {/* SIDEBAR */}
      <aside className="w-80 flex-shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col h-full shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] z-20">
        
        {/* Brand / Title */}
        <div className="p-6 border-b border-sidebar-border bg-sidebar/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-3 text-primary mb-1">
            <LayoutDashboard className="w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight text-sidebar-foreground">DataExplorer</h1>
          </div>
          <p className="text-xs text-sidebar-foreground/60 font-medium">Interactive Analysis Studio</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
          
          {/* Global Config */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-sidebar-foreground/80 uppercase tracking-wider mb-2">
              <Database className="w-4 h-4" />
              <span>Source Data</span>
            </div>
            <div className="space-y-2">
              <Label>Active Dataset</Label>
              <Select 
                value={selectedDatasetName} 
                onChange={(e) => setSelectedDatasetName(e.target.value)}
                className="bg-white shadow-sm border-sidebar-border focus:ring-primary/30"
              >
                {datasetList.datasets.map(d => (
                  <option key={d.name} value={d.name}>{d.label}</option>
                ))}
              </Select>
            </div>
            {activeDataset && (
              <div className="bg-primary/5 rounded-xl p-3 border border-primary/10 flex justify-between items-center text-sm">
                <span className="text-muted-foreground font-medium">Total Rows</span>
                <span className="font-bold font-mono text-primary">{activeDataset.rowCount.toLocaleString()}</span>
              </div>
            )}
          </section>

          <hr className="border-sidebar-border/50" />

          {/* Contextual Controls based on active tab */}
          <AnimatePresence mode="wait">
            {activeTab === "table" && (
              <motion.section 
                key="table-controls"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-sidebar-foreground/80 uppercase tracking-wider mb-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Table Controls</span>
                </div>
                
                <div className="space-y-2">
                  <Label>Page Size</Label>
                  <Select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                    <option value={10}>10 rows</option>
                    <option value={20}>20 rows</option>
                    <option value={50}>50 rows</option>
                    <option value={100}>100 rows</option>
                  </Select>
                </div>

                <div className="p-4 rounded-xl bg-card border border-border shadow-sm space-y-4">
                  <h4 className="font-semibold text-sm flex items-center gap-2"><Search className="w-4 h-4"/> Quick Filter</h4>
                  <div className="space-y-2">
                    <Label className="text-xs">Column</Label>
                    <Select value={filterColumn} onChange={(e) => setFilterColumn(e.target.value)}>
                      <option value="">-- None --</option>
                      {activeDataset?.columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Value contains</Label>
                    <Input 
                      placeholder="e.g. 2024" 
                      value={filterValue} 
                      onChange={(e) => setFilterValue(e.target.value)}
                      disabled={!filterColumn}
                    />
                  </div>
                </div>
              </motion.section>
            )}

            {activeTab === "charts" && (
              <motion.section 
                key="chart-controls"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-sidebar-foreground/80 uppercase tracking-wider mb-2">
                  <Settings className="w-4 h-4" />
                  <span>Chart Configuration</span>
                </div>
                
                <div className="space-y-2">
                  <Label>Chart Type</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {['bar', 'line', 'scatter'].map(type => (
                      <button
                        key={type}
                        onClick={() => setChartType(type as any)}
                        className={`py-2 px-1 text-xs font-semibold capitalize rounded-lg border transition-all ${
                          chartType === type 
                            ? 'bg-primary text-primary-foreground border-primary shadow-md' 
                            : 'bg-card text-muted-foreground border-border hover:bg-muted'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>X-Axis Dimension</Label>
                  <Select value={xColumn} onChange={(e) => setXColumn(e.target.value)}>
                    {activeDataset?.columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Y-Axis Measure</Label>
                  <Select value={yColumn} onChange={(e) => setYColumn(e.target.value)}>
                    {activeDataset?.columns.map(c => <option key={c.name} value={c.name}>{c.name} ({c.type})</option>)}
                  </Select>
                </div>

                {chartType === 'scatter' && (
                  <div className="space-y-2">
                    <Label>Color Grouping (Optional)</Label>
                    <Select value={colorColumn} onChange={(e) => setColorColumn(e.target.value)}>
                      <option value="">-- None --</option>
                      {activeDataset?.columns.filter(c => c.type === 'string').map(c => 
                        <option key={c.name} value={c.name}>{c.name}</option>
                      )}
                    </Select>
                  </div>
                )}
              </motion.section>
            )}

            {activeTab === "stats" && (
              <motion.section 
                key="stats-controls"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-sidebar-foreground/80 uppercase tracking-wider mb-2">
                  <FileText className="w-4 h-4" />
                  <span>Column Analysis</span>
                </div>
                
                <div className="space-y-2">
                  <Label>Target Column</Label>
                  <Select value={statsColumn} onChange={(e) => setStatsColumn(e.target.value)}>
                    {activeDataset?.columns.map(c => <option key={c.name} value={c.name}>{c.name} ({c.type})</option>)}
                  </Select>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative z-10">
        
        {/* Top Header / Tabs */}
        <header className="h-20 px-8 flex items-center justify-between border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-20">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{activeDataset?.label || "Workspace"}</h2>
            <p className="text-sm text-muted-foreground font-medium hidden md:block">Data exploration and analysis</p>
          </div>

          <div className="flex p-1 bg-muted/50 rounded-xl border border-border/50">
            <TabButton 
              active={activeTab === 'table'} 
              onClick={() => setActiveTab('table')}
              icon={<Table className="w-4 h-4" />}
              label="Data Table"
            />
            <TabButton 
              active={activeTab === 'charts'} 
              onClick={() => setActiveTab('charts')}
              icon={<BarChart2 className="w-4 h-4" />}
              label="Visualizations"
            />
            <TabButton 
              active={activeTab === 'stats'} 
              onClick={() => setActiveTab('stats')}
              icon={<LineChart className="w-4 h-4" />}
              label="Statistics"
            />
          </div>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-1 overflow-y-auto p-8 no-scrollbar relative">
          
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            {selectedDatasetName ? (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {activeTab === 'table' && (
                  <DataTableView 
                    datasetName={selectedDatasetName}
                    page={page}
                    pageSize={pageSize}
                    sortColumn={sortColumn}
                    sortDir={sortDir}
                    filterColumn={filterColumn}
                    filterValue={filterValue}
                    onPageChange={setPage}
                    onSortChange={(col, dir) => {
                      setSortColumn(col);
                      setSortDir(dir);
                    }}
                  />
                )}

                {activeTab === 'charts' && (
                  <ChartsView 
                    datasetName={selectedDatasetName}
                    chartType={chartType}
                    xColumn={xColumn}
                    yColumn={yColumn}
                    colorColumn={colorColumn}
                  />
                )}

                {activeTab === 'stats' && (
                  <StatsView 
                    datasetName={selectedDatasetName}
                    column={statsColumn}
                  />
                )}
              </motion.div>
            ) : (
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-border rounded-2xl">
                <p className="text-muted-foreground text-lg">Please select a dataset to begin.</p>
              </div>
            )}
          </div>
        </div>
      </main>

    </div>
  );
}

// Sub-components
function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-5 py-2.5 text-sm font-semibold flex items-center gap-2 rounded-lg transition-colors duration-200 ${
        active 
          ? 'text-foreground' 
          : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
      }`}
    >
      {active && (
        <motion.div 
          layoutId="activeTab" 
          className="absolute inset-0 bg-background rounded-lg shadow-sm border border-border/50" 
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        <span className={active ? 'text-primary' : ''}>{icon}</span>
        {label}
      </span>
    </button>
  );
}
