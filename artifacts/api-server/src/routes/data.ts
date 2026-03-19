import { Router, type IRouter } from "express";
import {
  ListDatasetsResponse,
  GetDatasetResponse,
  GetDatasetStatsResponse,
} from "@workspace/api-zod";
import { DATASETS } from "../data/datasets.js";

const router: IRouter = Router();

router.get("/datasets", (_req, res) => {
  const datasets = Object.values(DATASETS).map((ds) => ({
    name: ds.name,
    label: ds.label,
    rowCount: ds.rows.length,
    columns: ds.columns,
  }));
  const data = ListDatasetsResponse.parse({ datasets });
  res.json(data);
});

router.get("/datasets/:name", (req, res) => {
  const { name } = req.params;
  const ds = DATASETS[name];
  if (!ds) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }

  const page = Math.max(1, parseInt(String(req.query["page"] ?? "1"), 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(String(req.query["pageSize"] ?? "20"), 10) || 20));
  const filterColumn = req.query["filterColumn"] ? String(req.query["filterColumn"]) : undefined;
  const filterValue = req.query["filterValue"] ? String(req.query["filterValue"]) : undefined;
  const sortColumn = req.query["sortColumn"] ? String(req.query["sortColumn"]) : undefined;
  const sortDir = req.query["sortDir"] === "desc" ? "desc" : "asc";

  let rows = [...ds.rows];

  if (filterColumn && filterValue) {
    const lv = filterValue.toLowerCase();
    rows = rows.filter((r) => {
      const val = r[filterColumn];
      return val !== undefined && String(val).toLowerCase().includes(lv);
    });
  }

  if (sortColumn) {
    rows.sort((a, b) => {
      const av = a[sortColumn];
      const bv = b[sortColumn];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const as = String(av);
      const bs = String(bv);
      return sortDir === "asc" ? as.localeCompare(bs) : bs.localeCompare(as);
    });
  }

  const total = rows.length;
  const start = (page - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  const data = GetDatasetResponse.parse({
    rows: pageRows,
    total,
    page,
    pageSize,
    columns: ds.columns,
  });
  res.json(data);
});

router.get("/datasets/:name/stats", (req, res) => {
  const { name } = req.params;
  const ds = DATASETS[name];
  if (!ds) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }

  const column = req.query["column"] ? String(req.query["column"]) : ds.columns[0]?.name ?? "";
  const colMeta = ds.columns.find((c) => c.name === column);

  const values = ds.rows.map((r) => r[column]);
  const nonNull = values.filter((v) => v !== null && v !== undefined);
  const nullCount = values.length - nonNull.length;
  const uniqueValues = [...new Set(nonNull.map(String))];

  let min: number | undefined;
  let max: number | undefined;
  let mean: number | undefined;
  let median: number | undefined;
  let stdDev: number | undefined;

  if (colMeta?.type === "number") {
    const nums = nonNull.map(Number).filter((n) => !isNaN(n));
    if (nums.length > 0) {
      min = Math.min(...nums);
      max = Math.max(...nums);
      mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const sorted = [...nums].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      median = sorted.length % 2 === 0
        ? ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
        : (sorted[mid] ?? 0);
      const variance = nums.reduce((acc, v) => acc + (v - (mean ?? 0)) ** 2, 0) / nums.length;
      stdDev = Math.sqrt(variance);
    }
  }

  const valueCounts: Record<string, number> = {};
  for (const v of nonNull) {
    const key = String(v);
    valueCounts[key] = (valueCounts[key] ?? 0) + 1;
  }
  const topValues = Object.entries(valueCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([value, count]) => ({ value, count }));

  const stats: Record<string, unknown> = {
    column,
    type: colMeta?.type ?? "string",
    count: nonNull.length,
    nullCount,
    uniqueCount: uniqueValues.length,
    topValues,
  };

  if (min !== undefined) stats["min"] = parseFloat(min.toFixed(4));
  if (max !== undefined) stats["max"] = parseFloat(max.toFixed(4));
  if (mean !== undefined) stats["mean"] = parseFloat(mean.toFixed(4));
  if (median !== undefined) stats["median"] = parseFloat(median.toFixed(4));
  if (stdDev !== undefined) stats["stdDev"] = parseFloat(stdDev.toFixed(4));

  const data = GetDatasetStatsResponse.parse(stats);
  res.json(data);
});

export default router;
