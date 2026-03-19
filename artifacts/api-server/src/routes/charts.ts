import { Router, type IRouter } from "express";
import {
  GetBarChartDataResponse,
  GetLineChartDataResponse,
  GetScatterChartDataResponse,
} from "@workspace/api-zod";
import { DATASETS } from "../data/datasets.js";

const router: IRouter = Router();

router.get("/bar", (req, res) => {
  const dataset = String(req.query["dataset"] ?? "");
  const xColumn = String(req.query["xColumn"] ?? "");
  const yColumn = String(req.query["yColumn"] ?? "");
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query["limit"] ?? "20"), 10) || 20));

  const ds = DATASETS[dataset];
  if (!ds) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }

  const aggregated: Record<string, number> = {};
  for (const row of ds.rows) {
    const key = String(row[xColumn] ?? "unknown");
    const val = Number(row[yColumn] ?? 0);
    aggregated[key] = (aggregated[key] ?? 0) + val;
  }

  const data = Object.entries(aggregated)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k, v]) => ({ [xColumn]: k, [yColumn]: parseFloat(v.toFixed(2)) }));

  const result = GetBarChartDataResponse.parse({ data, xKey: xColumn, yKey: yColumn });
  res.json(result);
});

router.get("/line", (req, res) => {
  const dataset = String(req.query["dataset"] ?? "");
  const xColumn = String(req.query["xColumn"] ?? "");
  const yColumn = String(req.query["yColumn"] ?? "");

  const ds = DATASETS[dataset];
  if (!ds) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }

  const data = ds.rows.map((row) => ({
    [xColumn]: row[xColumn],
    [yColumn]: typeof row[yColumn] === "number"
      ? parseFloat(Number(row[yColumn]).toFixed(4))
      : row[yColumn],
  }));

  const result = GetLineChartDataResponse.parse({ data, xKey: xColumn, yKey: yColumn });
  res.json(result);
});

router.get("/scatter", (req, res) => {
  const dataset = String(req.query["dataset"] ?? "");
  const xColumn = String(req.query["xColumn"] ?? "");
  const yColumn = String(req.query["yColumn"] ?? "");
  const colorColumn = req.query["colorColumn"] ? String(req.query["colorColumn"]) : undefined;

  const ds = DATASETS[dataset];
  if (!ds) {
    res.status(404).json({ error: "Dataset not found" });
    return;
  }

  const data = ds.rows.map((row) => {
    const point: Record<string, unknown> = {
      [xColumn]: row[xColumn],
      [yColumn]: row[yColumn],
    };
    if (colorColumn) {
      point[colorColumn] = row[colorColumn];
    }
    return point;
  });

  const result = GetScatterChartDataResponse.parse({
    data,
    xKey: xColumn,
    yKey: yColumn,
    colorKey: colorColumn,
  });
  res.json(result);
});

export default router;
