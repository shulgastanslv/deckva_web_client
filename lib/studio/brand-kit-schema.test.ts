import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  brandColorsSchema,
  createBrandKitSchema,
  DEFAULT_BRAND_COLORS,
} from "./brand-kit-schema";

describe("brand-kit-schema", () => {
  it("accepts default colors", () => {
    const parsed = brandColorsSchema.safeParse(DEFAULT_BRAND_COLORS);
    assert.equal(parsed.success, true);
  });

  it("rejects bad create name", () => {
    assert.equal(createBrandKitSchema.safeParse({ name: "" }).success, false);
    assert.equal(
      createBrandKitSchema.safeParse({ name: "My brand" }).success,
      true,
    );
  });
});
