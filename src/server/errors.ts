export type FailureCode = "not_configured" | "busy" | "unavailable";

/** A failure of an outside service, reduced to what the visitor needs to know. */
export class ServiceError extends Error {
  constructor(
    readonly code: FailureCode,
    message: string,
  ) {
    super(message);
  }
}
