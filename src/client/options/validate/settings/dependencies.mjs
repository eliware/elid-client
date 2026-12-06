import { ElidClientError } from "../../../errors/client-error.mjs";

export default function validateDependencies(options) {
  if (typeof (options.fetch ?? globalThis.fetch) !== "function") {
    throw new ElidClientError("invalid_configuration", "fetch must be a function.");
  }
  if (typeof (options.now ?? Date.now) !== "function") {
    throw new ElidClientError("invalid_configuration", "now must be a function.");
  }
  if (
    options.logger !== undefined &&
    (options.logger === null ||
      typeof options.logger !== "object" ||
      typeof options.logger.info !== "function" ||
      (options.logger.debug !== undefined && typeof options.logger.debug !== "function"))
  ) {
    throw new ElidClientError(
      "invalid_configuration",
      "logger must provide an info method and an optional debug method.",
    );
  }
  return {
    fetch: options.fetch ?? globalThis.fetch,
    now: options.now ?? Date.now,
    logger: options.logger,
  };
}
