import { test } from "node:test";
import assert from "node:assert/strict";
import { toPublicProperty } from "@/lib/propertyMapper";

const report = [
  "Based on the provided CRM data, here is the report:",
  "**VERIFIED CRM INFORMATION**",
  "* Quoted Rent: 68; Achievable Rent: 60; 48-month lock-in.",
  "**PROPERTY DESCRIPTION**",
  "A glass office tower. The security deposit is 6 months. Two floors are free.",
].join("\n");

test("only the cleaned description of approved AI text leaves the server", () => {
  const result = toPublicProperty({ id: "1", aiApproved: true, aiAttributes: report });
  assert.equal(result.aiAttributes, "A glass office tower. Two floors are free.");
});

test("AI text that is not approved is not published", () => {
  const result = toPublicProperty({ id: "1", aiApproved: false, aiAttributes: report });
  assert.equal("aiAttributes" in result, false);
});

test("AI text in an unknown shape is not published", () => {
  const result = toPublicProperty({ id: "1", aiApproved: true, aiAttributes: "Achievable Rent: 60" });
  assert.equal("aiAttributes" in result, false);
});

test("a JSON description is published without private sentences", () => {
  const raw = JSON.stringify({ description: "Bright floors near the metro. Lock-in is 36 months." });
  const result = toPublicProperty({ id: "1", aiApproved: true, aiAttributes: raw });
  assert.equal(result.aiAttributes, "Bright floors near the metro.");
});
