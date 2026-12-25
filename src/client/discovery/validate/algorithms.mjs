import { ElidClientError } from "../../errors/client-error.mjs";

const allowedAlgorithms = new Set([
  "RS256",
  "RS384",
  "RS512",
  "PS256",
  "PS384",
  "PS512",
  "ES256",
  "ES384",
  "ES512",
  "EdDSA",
]);

export default function validateAlgorithms(algorithms) {
  if (
    !Array.isArray(algorithms) ||
    !algorithms.some((algorithm) => allowedAlgorithms.has(algorithm))
  ) {
    throw new ElidClientError(
      "unsupported_provider",
      "The issuer has no supported ID Token signing algorithm.",
    );
  }
  return Object.freeze(algorithms.filter((algorithm) => allowedAlgorithms.has(algorithm)));
}
