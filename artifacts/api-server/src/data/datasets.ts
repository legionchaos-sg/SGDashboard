export type ColumnType = "string" | "number" | "boolean" | "date";

export interface ColumnMeta {
  name: string;
  type: ColumnType;
}

export interface Dataset {
  name: string;
  label: string;
  columns: ColumnMeta[];
  rows: Record<string, unknown>[];
}

const salesData: Dataset = {
  name: "sales",
  label: "Sales Data",
  columns: [
    { name: "month", type: "string" },
    { name: "region", type: "string" },
    { name: "product", type: "string" },
    { name: "revenue", type: "number" },
    { name: "units", type: "number" },
    { name: "profit", type: "number" },
    { name: "margin", type: "number" },
  ],
  rows: [
    { month: "Jan", region: "North", product: "Widget A", revenue: 42000, units: 210, profit: 12600, margin: 30 },
    { month: "Jan", region: "South", product: "Widget B", revenue: 35000, units: 175, profit: 8750, margin: 25 },
    { month: "Jan", region: "East", product: "Gadget X", revenue: 61000, units: 305, profit: 21350, margin: 35 },
    { month: "Jan", region: "West", product: "Widget A", revenue: 29000, units: 145, profit: 7250, margin: 25 },
    { month: "Feb", region: "North", product: "Gadget X", revenue: 55000, units: 275, profit: 19250, margin: 35 },
    { month: "Feb", region: "South", product: "Widget A", revenue: 38000, units: 190, profit: 11400, margin: 30 },
    { month: "Feb", region: "East", product: "Widget B", revenue: 47000, units: 235, profit: 11750, margin: 25 },
    { month: "Feb", region: "West", product: "Gadget X", revenue: 68000, units: 340, profit: 23800, margin: 35 },
    { month: "Mar", region: "North", product: "Widget B", revenue: 52000, units: 260, profit: 13000, margin: 25 },
    { month: "Mar", region: "South", product: "Gadget X", revenue: 73000, units: 365, profit: 25550, margin: 35 },
    { month: "Mar", region: "East", product: "Widget A", revenue: 44000, units: 220, profit: 13200, margin: 30 },
    { month: "Mar", region: "West", product: "Widget B", revenue: 39000, units: 195, profit: 9750, margin: 25 },
    { month: "Apr", region: "North", product: "Gadget X", revenue: 81000, units: 405, profit: 28350, margin: 35 },
    { month: "Apr", region: "South", product: "Widget A", revenue: 46000, units: 230, profit: 13800, margin: 30 },
    { month: "Apr", region: "East", product: "Widget B", revenue: 53000, units: 265, profit: 13250, margin: 25 },
    { month: "Apr", region: "West", product: "Gadget X", revenue: 77000, units: 385, profit: 26950, margin: 35 },
    { month: "May", region: "North", product: "Widget A", revenue: 49000, units: 245, profit: 14700, margin: 30 },
    { month: "May", region: "South", product: "Widget B", revenue: 41000, units: 205, profit: 10250, margin: 25 },
    { month: "May", region: "East", product: "Gadget X", revenue: 88000, units: 440, profit: 30800, margin: 35 },
    { month: "May", region: "West", product: "Widget A", revenue: 34000, units: 170, profit: 10200, margin: 30 },
    { month: "Jun", region: "North", product: "Widget B", revenue: 58000, units: 290, profit: 14500, margin: 25 },
    { month: "Jun", region: "South", product: "Gadget X", revenue: 95000, units: 475, profit: 33250, margin: 35 },
    { month: "Jun", region: "East", product: "Widget A", revenue: 62000, units: 310, profit: 18600, margin: 30 },
    { month: "Jun", region: "West", product: "Widget B", revenue: 45000, units: 225, profit: 11250, margin: 25 },
  ],
};

const populationData: Dataset = {
  name: "population",
  label: "World Population",
  columns: [
    { name: "country", type: "string" },
    { name: "continent", type: "string" },
    { name: "population2020", type: "number" },
    { name: "population2023", type: "number" },
    { name: "gdpPerCapita", type: "number" },
    { name: "lifeExpectancy", type: "number" },
    { name: "urbanRate", type: "number" },
  ],
  rows: [
    { country: "China", continent: "Asia", population2020: 1411100000, population2023: 1425671000, gdpPerCapita: 12720, lifeExpectancy: 77.1, urbanRate: 64.6 },
    { country: "India", continent: "Asia", population2020: 1380004385, population2023: 1428627663, gdpPerCapita: 2389, lifeExpectancy: 70.8, urbanRate: 35.9 },
    { country: "USA", continent: "Americas", population2020: 331449281, population2023: 339996563, gdpPerCapita: 80030, lifeExpectancy: 79.1, urbanRate: 82.7 },
    { country: "Indonesia", continent: "Asia", population2020: 273523615, population2023: 277534122, gdpPerCapita: 4788, lifeExpectancy: 71.5, urbanRate: 58.6 },
    { country: "Pakistan", continent: "Asia", population2020: 220892331, population2023: 231402117, gdpPerCapita: 1505, lifeExpectancy: 67.3, urbanRate: 36.7 },
    { country: "Brazil", continent: "Americas", population2020: 212559417, population2023: 215313498, gdpPerCapita: 8917, lifeExpectancy: 75.9, urbanRate: 87.8 },
    { country: "Nigeria", continent: "Africa", population2020: 206139589, population2023: 223804632, gdpPerCapita: 2184, lifeExpectancy: 55.2, urbanRate: 52.7 },
    { country: "Bangladesh", continent: "Asia", population2020: 164689383, population2023: 170170000, gdpPerCapita: 2688, lifeExpectancy: 74.3, urbanRate: 39.4 },
    { country: "Russia", continent: "Europe", population2020: 145934462, population2023: 144444359, gdpPerCapita: 12194, lifeExpectancy: 73.2, urbanRate: 74.9 },
    { country: "Ethiopia", continent: "Africa", population2020: 114963588, population2023: 126527060, gdpPerCapita: 1020, lifeExpectancy: 67.8, urbanRate: 22.3 },
    { country: "Mexico", continent: "Americas", population2020: 128932753, population2023: 128455567, gdpPerCapita: 10948, lifeExpectancy: 75.1, urbanRate: 80.8 },
    { country: "Japan", continent: "Asia", population2020: 125700000, population2023: 124516000, gdpPerCapita: 42119, lifeExpectancy: 84.3, urbanRate: 91.8 },
    { country: "Germany", continent: "Europe", population2020: 83190556, population2023: 84482267, gdpPerCapita: 48717, lifeExpectancy: 81.1, urbanRate: 77.5 },
    { country: "France", continent: "Europe", population2020: 67413000, population2023: 68170228, gdpPerCapita: 42850, lifeExpectancy: 82.3, urbanRate: 81.0 },
    { country: "UK", continent: "Europe", population2020: 67026292, population2023: 67736802, gdpPerCapita: 46371, lifeExpectancy: 81.3, urbanRate: 84.2 },
    { country: "Tanzania", continent: "Africa", population2020: 59734218, population2023: 63298550, gdpPerCapita: 1136, lifeExpectancy: 66.0, urbanRate: 35.9 },
    { country: "South Africa", continent: "Africa", population2020: 59308690, population2023: 60414495, gdpPerCapita: 6001, lifeExpectancy: 64.1, urbanRate: 67.4 },
    { country: "Canada", continent: "Americas", population2020: 38005238, population2023: 38781292, gdpPerCapita: 55522, lifeExpectancy: 82.4, urbanRate: 81.9 },
    { country: "Australia", continent: "Oceania", population2020: 25499884, population2023: 26177413, gdpPerCapita: 65366, lifeExpectancy: 83.5, urbanRate: 86.2 },
    { country: "Argentina", continent: "Americas", population2020: 45195777, population2023: 45773884, gdpPerCapita: 13722, lifeExpectancy: 76.7, urbanRate: 92.5 },
  ],
};

const tempData: Dataset = {
  name: "temperature",
  label: "Global Temperature Anomalies",
  columns: [
    { name: "year", type: "number" },
    { name: "anomaly", type: "number" },
    { name: "fiveYearAvg", type: "number" },
    { name: "period", type: "string" },
  ],
  rows: Array.from({ length: 50 }, (_, i) => {
    const year = 1974 + i;
    const base = (i / 50) * 1.2 - 0.1;
    const noise = (Math.sin(i * 0.7) * 0.15 + Math.cos(i * 1.3) * 0.1);
    const anomaly = parseFloat((base + noise).toFixed(3));
    return {
      year,
      anomaly,
      fiveYearAvg: parseFloat((base + 0.05).toFixed(3)),
      period: year < 1990 ? "Pre-1990" : year < 2010 ? "1990–2009" : "2010–present",
    };
  }),
};

export const DATASETS: Record<string, Dataset> = {
  sales: salesData,
  population: populationData,
  temperature: tempData,
};
