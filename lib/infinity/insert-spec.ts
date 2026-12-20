export type InsertKind = "mockup";

export type MockupSpec = {
  mockupId: string;
  screenshot?: string;
};

export type InsertEdit = {
  kind: InsertKind;
  spec: MockupSpec;
};
