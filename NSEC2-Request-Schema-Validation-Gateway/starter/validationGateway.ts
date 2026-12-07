export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface BoundaryRequest {
    method: HttpMethod;
    path: string;
    bodySize: number;
    authenticatedUserId: string | null;
    payload: unknown;
}

export interface ValidationError {
    field: string;
    message: string;
}

export interface BoundaryDecision {
    accepted: boolean;
    errors: ValidationError[];
}

const MAX_BODY_SIZE = 8_192;
const REQUIRED_FIELDS = ["channelId", "message"];

export function validateBoundaryRequest(
    request: BoundaryRequest,
): ValidationError[] {
    const errors: ValidationError[] = [];

    if (request.method !== "POST")
        errors.push({
            field: "method",
            message: "Only POST is allowed for this boundary.",
        });

    if (
        !Number.isSafeInteger(request.bodySize) ||
        request.bodySize < 0 ||
        request.bodySize > MAX_BODY_SIZE
    )
        errors.push({
            field: "bodySize",
            message: "Body size must be a whole number from 0 to 8192 bytes.",
        });

    const payload = request.payload;
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
        errors.push({
            field: "payload",
            message: "The payload must be an object.",
        });
        return errors;
    }

    const fields = payload as Record<string, unknown>;

    // TODO: reject unsupported fields with a generic payload error.
    for (const field of REQUIRED_FIELDS) {
        if (!(Object.hasOwn(fields, field)))
            errors.push({
                field,
                message: "TODO: require a more specific schema rule.",
            });
    }

    // TODO: check the type, blank values and message length for present fields.
    return errors;
}

export function buildBoundaryDecision(
    request: BoundaryRequest,
): BoundaryDecision {
    const errors = validateBoundaryRequest(request);

    // TODO: treat a blank user ID as missing and add an error for missing authentication.
    return {
        accepted: errors.length === 0 && request.authenticatedUserId !== null,
        errors,
    };
}
