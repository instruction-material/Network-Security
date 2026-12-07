// Store the proxy settings that affect transport and exposure risk
export interface ProxyConfig {
    tlsEnabled: boolean;
    redirectsHttpToHttps: boolean;
    forwardedHeaderPolicy: "ignore" | "trusted-proxies-only" | "any-peer";
    publicAppPort: number;
    internalAppPort: number;
    adminRoutePublic: boolean;
}

// Store one audit finding for the proxy configuration
export interface AuditFinding {
    severity: "low" | "medium" | "high";
    message: string;
}

/**
 * @brief Audit a proxy configuration for common boundary risks
 *
 * @param config Proxy configuration to audit
 *
 * @return Findings describing transport and exposure risks
 */
export function auditProxyConfig(config: ProxyConfig): AuditFinding[] {
    const findings: AuditFinding[] = [];

    // Require TLS at the public edge
    if (!config.tlsEnabled) {
        findings.push({
            severity: "high",
            message: "TLS is disabled on the public edge.",
        });
    }

    // Require public HTTP to redirect to HTTPS
    if (!config.redirectsHttpToHttps) {
        findings.push({
            severity: "medium",
            message:
                "Public HTTP should redirect cleanly to HTTPS to avoid mixed transport and weak entry paths.",
        });
    }

    if (config.forwardedHeaderPolicy === "any-peer") {
        findings.push({
            severity: "high",
            message: "Accept forwarded headers only from trusted proxies, or ignore them when they are unnecessary.",
        });
    }

    // Flag a shared port for review in this single-listener model
    if (config.publicAppPort === config.internalAppPort) {
        findings.push({
            severity: "medium",
            message:
                "Public and internal ports match. Verify that the listener bindings and access policies keep the internal service private.",
        });
    }

    // Flag public admin routes as high-risk exposure
    if (config.adminRoutePublic) {
        findings.push({
            severity: "high",
            message: "Admin routes should not be publicly exposed by default.",
        });
    }

    // Add a clean result when no configured risk checks failed
    if (findings.length === 0) {
        findings.push({
            severity: "low",
            message:
                "No issues were found by these checks. Confirm listener bindings and proxy policy before exposing the service.",
        });
    }

    return findings;
}
