import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num === null || num === undefined) return "-";
  if (Math.abs(num) >= 1000000) {
    return (num / 1000000).toFixed(2) + "M";
  }
  if (Math.abs(num) >= 1000) {
    return (num / 1000).toFixed(2) + "k";
  }
  
  // Format to 2 decimal places if it's a float, otherwise show whole number
  return Number.isInteger(num) ? num.toString() : num.toFixed(2);
}
