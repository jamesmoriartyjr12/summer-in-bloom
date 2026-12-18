import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { livePresentationsAgree, presentationFor } from "../../content/presentations";
import { BUILT_PRESENTATION_KEYS } from "../../content/presentations/keys";
import { presentationToOpen, storedPresentationKey } from "./presentation";

const fixture = ["sample"] as const;

describe("presentation door", () => {
  it("opens pricing for a blank, null, or unknown key", () => {
    assert.equal(presentationToOpen(null, fixture), null);
    assert.equal(presentationToOpen(undefined, fixture), null);
    assert.equal(presentationToOpen("", fixture), null);
    assert.equal(presentationToOpen("   ", fixture), null);
    assert.equal(presentationToOpen("missing", fixture), null);
  });

  it("opens a presentation named in the registry", () => {
    assert.equal(presentationToOpen("sample", fixture), "sample");
    assert.equal(presentationToOpen("Sample", fixture), "sample");
  });

  it("keeps the live list and the components in step", () => {
    assert.equal(livePresentationsAgree(), true);
    for (const key of BUILT_PRESENTATION_KEYS) {
      assert.notEqual(presentationFor(key), null);
    }
    assert.equal(presentationFor("missing"), null);
    assert.equal(presentationToOpen("ritrova"), "ritrova");
    assert.equal(presentationToOpen("not-a-deck"), null);
  });

  it("stores a short name, and rejects anything else", () => {
    assert.deepEqual(storedPresentationKey("Ritrova"), { ok: true, value: "ritrova" });
    assert.deepEqual(storedPresentationKey(""), { ok: true, value: null });
    assert.deepEqual(storedPresentationKey("   "), { ok: true, value: null });
    assert.deepEqual(storedPresentationKey(null), { ok: true, value: null });
    assert.equal(storedPresentationKey("ritrova!").ok, false);
    assert.equal(storedPresentationKey("a name").ok, false);
    assert.equal(storedPresentationKey("a".repeat(65)).ok, false);
  });
});
