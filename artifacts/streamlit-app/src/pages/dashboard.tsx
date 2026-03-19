import { motion } from "framer-motion";
import { RefreshCw, MapPin, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";

import { MrtPanel } from "@/components/panels/mrt-panel";
import { WeatherPanel } from "@/components/panels/weather-panel";
import { TrafficPanel } from "@/components/panels/traffic-panel";
import { NewsPanel } from "@/components/panels/news-panel";
import { GlobalNewsPanel } from "@/components/panels/global-news-panel";

const REFRESH_INTERVAL = 180; // seconds

function useCountdown(onExpire: () => void) {
  const [seconds, setSeconds] = useState(REFRESH_INTERVAL);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          onExpire();
          return REFRESH_INTERVAL;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [onExpire]);

  const reset = useCallback(() => setSeconds(REFRESH_INTERVAL), []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return { display: `${mm}:${ss}`, seconds, reset };
}

export default function Dashboard() {
  const queryClient = useQueryClient();

  const handleGlobalRefresh = useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);

  const { display, seconds, reset } = useCountdown(handleGlobalRefresh);

  const handleManualRefresh = () => {
    handleGlobalRefresh();
    reset();
  };

  const progress = ((REFRESH_INTERVAL - seconds) / REFRESH_INTERVAL) * 100;
  const isNearRefresh = seconds <= 15;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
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

          <div className="flex items-center gap-3">
            {/* Countdown badge */}
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
              isNearRefresh
                ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-400"
                : "bg-muted/40 border-border text-muted-foreground"
            }`}>
              <Clock className={`w-3 h-3 ${isNearRefresh ? "animate-pulse" : ""}`} />
              <span>Refreshing in <span className="font-mono font-bold tabular-nums">{display}</span></span>
            </div>

            {/* Progress ring (mobile) */}
            <div className="sm:hidden relative w-8 h-8">
              <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-border" />
                <circle
                  cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5"
                  className={isNearRefresh ? "text-amber-500" : "text-primary"}
                  strokeDasharray={`${2 * Math.PI * 12}`}
                  strokeDashoffset={`${2 * Math.PI * 12 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono font-bold">
                {Math.ceil(seconds / 60)}m
              </span>
            </div>

            <Button
              onClick={handleManualRefresh}
              variant="outline"
              size="sm"
              className="gap-2 shadow-sm rounded-full px-4"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Refresh All</span>
            </Button>
          </div>
        </div>

        {/* Thin progress bar under header */}
        <div className="h-0.5 bg-border/30 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${isNearRefresh ? "bg-amber-400" : "bg-primary/50"}`}
            style={{ width: `${100 - progress}%` }}
          />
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
          <motion.div variants={item}><MrtPanel /></motion.div>
          <motion.div variants={item}><WeatherPanel /></motion.div>
          <motion.div variants={item}><TrafficPanel /></motion.div>
          <motion.div variants={item}><NewsPanel /></motion.div>
          <motion.div variants={item} className="lg:col-span-2">
            <GlobalNewsPanel />
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
