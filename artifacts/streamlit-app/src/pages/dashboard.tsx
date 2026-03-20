import { motion } from "framer-motion";
import { RefreshCw, MapPin, Moon, Sun } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";

import { MrtPanel } from "@/components/panels/mrt-panel";
import { WeatherPanel } from "@/components/panels/weather-panel";
import { TrafficPanel } from "@/components/panels/traffic-panel";
import { NewsPanel } from "@/components/panels/news-panel";
import { GlobalNewsPanel } from "@/components/panels/global-news-panel";
import { ForexPanel } from "@/components/panels/forex-panel";
import { CommoditiesPanel } from "@/components/panels/commodities-panel";

const REFRESH_INTERVAL = 180;

function useAutoRefresh(onRefresh: () => void) {
  const reset = useCallback(() => {}, []);
  useEffect(() => {
    const id = setInterval(onRefresh, REFRESH_INTERVAL * 1000);
    return () => clearInterval(id);
  }, [onRefresh]);
  return { reset };
}

function useDarkMode() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  return { dark, toggle: () => setDark((d) => !d) };
}

export default function Dashboard() {
  const queryClient = useQueryClient();

  const handleGlobalRefresh = useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);

  useAutoRefresh(handleGlobalRefresh);
  const { dark, toggle: toggleDark } = useDarkMode();

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-12">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-inner">
              🦁
            </div>
            <h1 className="text-xl font-bold tracking-tight">SGInfoMon</h1>
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-muted/50 border border-border ml-2">
              <MapPin className="w-3 h-3 text-muted-foreground" />
              <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Singapore</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={toggleDark}
              variant="outline"
              size="sm"
              className="gap-2 shadow-sm rounded-full px-3"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span>
            </Button>

            <Button
              onClick={handleGlobalRefresh}
              variant="outline"
              size="sm"
              className="gap-2 shadow-sm rounded-full px-4"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Refresh All</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Live Overview</h2>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Real-time civic data, transport, and headlines at a glance.</p>
        </div>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={item} className="lg:col-span-2">
            <NewsPanel />
          </motion.div>
          <motion.div variants={item} className="lg:col-span-2">
            <GlobalNewsPanel />
          </motion.div>
          <motion.div variants={item} className="lg:col-span-2">
            <CommoditiesPanel />
          </motion.div>
          <motion.div variants={item}><MrtPanel /></motion.div>
          <motion.div variants={item}><WeatherPanel /></motion.div>
          <motion.div variants={item}><TrafficPanel /></motion.div>
          <motion.div variants={item}><ForexPanel /></motion.div>
        </motion.div>
      </main>
    </div>
  );
}
