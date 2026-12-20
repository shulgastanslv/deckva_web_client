export type ChartKind = "bar" | "pie" | "line";

export type ChartRow = {
  label: string;
  value: number;
};

export type ChartSpec = {
  type: ChartKind;
  title: string;
  rows: ChartRow[];
};

export type LayoutKind = "columns" | "timeline" | "compare" | "icons" | "cards";

export type LayoutItem = {
  title: string;
  body: string;
};

export type LayoutSpec = {
  kind: LayoutKind;
  title: string;
  items: LayoutItem[];
};

export type MockupSpec = {
  mockupId: string;
  screenshot?: string;
};

export type InsertKind = "chart" | "layout" | "mockup";

export type InsertSpec = ChartSpec | LayoutSpec | MockupSpec;

export type InsertEdit = {
  kind: InsertKind;
  spec: InsertSpec;
};

export function parseChartRows(text: string): ChartRow[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.*?)[\s,;:]+(-?\d+(?:[.,]\d+)?)\s*$/);
      if (!match) return { label: line, value: 0 };
      return {
        label: match[1]!.trim() || line,
        value: Number(match[2]!.replace(",", ".")),
      };
    })
    .filter((row) => row.label)
    .slice(0, 8);
}

export function formatChartRows(rows: ChartRow[]): string {
  return rows.map((row) => `${row.label} ${row.value}`).join("\n");
}

export function parseLayoutItems(text: string): LayoutItem[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return {
        title: (title ?? "").trim(),
        body: rest.join("|").trim(),
      };
    })
    .filter((item) => item.title)
    .slice(0, 6);
}

export function formatLayoutItems(items: LayoutItem[]): string {
  return items
    .map((item) => (item.body ? `${item.title} | ${item.body}` : item.title))
    .join("\n");
}
