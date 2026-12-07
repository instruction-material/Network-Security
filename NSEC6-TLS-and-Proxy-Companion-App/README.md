# TLS and Proxy Configuration Companion App

Audit a fixed proxy configuration before exposing a service. The exercise uses
ordinary TypeScript objects and runs without a network connection or server.

## Choose a forwarded-header policy

- `ignore` discards forwarded identity and scheme information when it is unnecessary.
- `trusted-proxies-only` uses forwarded values only when the immediate peer is a
  configured trusted proxy. That proxy replaces external forwarded values with
  information it determined at the edge.
- `any-peer` accepts forwarded values without restricting the sender. Report this
  policy as high severity.

A public HTTPS listener and an internal service also need appropriate interface
bindings and access policies. The worksheet compares port numbers as a review
check. Different port numbers alone do not establish separation.

## Run a worked comparison

With Node.js 24 or later, open a shell in the starter folder and run:

```sh
node --input-type=module <<'JS'
import { auditProxyConfig } from './proxyAudit.ts';

const edge = {
  tlsEnabled: true,
  redirectsHttpToHttps: true,
  forwardedHeaderPolicy: 'trusted-proxies-only',
  publicAppPort: 443,
  internalAppPort: 3000,
  adminRoutePublic: false,
};

console.log(auditProxyConfig(edge));
console.log(auditProxyConfig({ ...edge, forwardedHeaderPolicy: 'any-peer' }));
JS
```

After completing the starter, the first call reports one low-severity summary.
The second call reports one high-severity finding. Change the policy to
`ignore` and verify that a direct service can discard forwarded values without
a header-trust warning.

Complete the named TODOs, then check one setting at a time. Public HTTP without
a redirect and matching public and internal port numbers each require a
medium-severity review. Turning off TLS or exposing the admin route each
produces a high-severity finding. Combine two changes and verify both findings
appear. Record the input, predicted severity, actual output, and what the audit
cannot confirm about a running deployment.
