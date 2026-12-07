# Request Schema Validation Gateway

Complete a validator for a decoded request that sends a short message to a channel. The model uses a fictional authentication context and runs entirely with local values. It does not listen on a port.

## Contract

- Accept only POST. The supplied byte count must be an integer from 0 through 8,192. A real HTTP adapter must measure bytes and stop reading before decoding a body beyond its limit. This lab receives the measured value and checks it again.
- Require a payload object with its own `channelId` and `message` keys. Both values must be nonblank strings. The message may have up to 280 JavaScript string units, including spaces. Characters outside the Basic Multilingual Plane can count as two units.
- Reject an extra key with a generic payload error. Report a missing required field once. Keep field names and messages stable and leave request values out of the error response.
- Require a nonblank authenticated user ID supplied by trusted middleware. The gateway verifies the presence of that context. Access to a particular channel belongs to the later authorization step.

## Work through one decision at a time

Open `starter/validationGateway.ts`. It already checks the method, byte count, object shape and presence of both keys. Complete the unsupported-field check and the rules for the present values. In `buildBoundaryDecision`, add an error for missing or blank authentication and derive acceptance from the final error list.

Start with `method: "POST"`, `path: "/messages"`, `bodySize: 48`, `authenticatedUserId: "student-1"` and `payload: { channelId: "practice", message: "Hello" }`. Predict the fields each changed case reports before running it. For a paired walkthrough, one person can make the prediction and the other can trace when the error is added.

| Change one field | Expected decision |
| --- | --- |
| Set the measured size to 8,192 | Accepted |
| Set the measured size to 8,193 | Rejected with `bodySize` |
| Remove `message` | Rejected with `message` |
| Make `message` the number 3 | Rejected with `message` |
| Add `priority: "normal"` | Rejected with `payload` |
| Set the authenticated ID to null | Rejected with `authenticatedUserId` |

Use Node 24 or later. For an exported workspace, save this example as `check.mjs` beside `validationGateway.ts` and run `node check.mjs`.

```js
import { buildBoundaryDecision } from "./validationGateway.ts";

const request = {
    method: "POST",
    path: "/messages",
    bodySize: 48,
    authenticatedUserId: "student-1",
    payload: { channelId: "practice", message: "Hello" },
};

console.log(buildBoundaryDecision(request));
console.log(buildBoundaryDecision({ ...request, bodySize: 8193 }));
```

The first output has `accepted: true` and an empty error list. The second has `accepted: false` and one `bodySize` error. Add an independent example that changes one input from the table. Submit the validator and a decision table explaining the expected error field in each case.

If working in the full course repository, run `node --test validationGateway.test.mjs` from this project directory to check the reference and verify which tasks the untouched starter leaves open.
