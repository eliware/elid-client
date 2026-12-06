import validateClientOptions from "./settings/client.mjs";
import validateDependencies from "./settings/dependencies.mjs";

export default function validateClientSettings(options) {
  return { ...validateClientOptions(options), ...validateDependencies(options) };
}
