import assert from "node:assert/strict";
import test from "node:test";

import { buildBoundaryDecision } from "./solution/validationGateway.ts";
import { buildBoundaryDecision as starterDecision } from "./starter/validationGateway.ts";

const valid = {
    method: "POST",
    path: "/messages",
    bodySize: 48,
    authenticatedUserId: "student-1",
    payload: { channelId: "practice", message: "Hello" },
};

function assertDecision(patch, ...fields) {
    const result = buildBoundaryDecision({ ...valid, ...patch });
    assert.equal(result.accepted, fields.length === 0);
    assert.deepEqual(result.errors.map(error => error.field), fields);
}

test("accepts an ordinary request and exact size and length limits", () => {
    assertDecision({});
    assertDecision({ bodySize: 8192 });
    assertDecision({ payload: { ...valid.payload, message: "a".repeat(280) } });
});

test("reports the method and byte count independently", () => {
    assertDecision({ method: "GET", bodySize: 8193 }, "method", "bodySize");
    for (const bodySize of [-1, 1.5, NaN]) {
        assertDecision({ bodySize }, "bodySize");
    }
});

test("requires a payload object and its own required keys", () => {
    assertDecision({ payload: null }, "payload");
    assertDecision({ payload: [] }, "payload");
    assertDecision({ payload: { channelId: "practice" } }, "message");
    assertDecision({ payload: Object.create(valid.payload) }, "channelId", "message");
});

test("rejects unsupported keys and invalid values without echoing input", () => {
    const payload = { ...valid.payload, priority: "sample value" };
    const result = buildBoundaryDecision({ ...valid, payload });
    assert.deepEqual(result.errors, [
        { field: "payload", message: "The payload contains an unsupported field." },
    ]);
    assertDecision({ payload: { channelId: "  ", message: 3 } }, "channelId", "message");
    assertDecision({ payload: { ...valid.payload, message: "a".repeat(281) } }, "message");
});

test("requires trusted authentication context and reports the field", () => {
    assertDecision({ authenticatedUserId: null }, "authenticatedUserId");
    assertDecision({ authenticatedUserId: " " }, "authenticatedUserId");
});

test("the starter preserves the basic checks and leaves the stated work open", () => {
    assert.equal(starterDecision(valid).accepted, true);
    assert.equal(starterDecision({ ...valid, bodySize: 8193 }).accepted, false);
    assert.equal(starterDecision({ ...valid, payload: { ...valid.payload, message: 3 } }).accepted, true);
    assert.equal(starterDecision({ ...valid, payload: { ...valid.payload, priority: "normal" } }).accepted, true);
    assert.deepEqual(starterDecision({ ...valid, authenticatedUserId: null }).errors, []);
});
