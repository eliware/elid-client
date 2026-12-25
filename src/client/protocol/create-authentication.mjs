import createClientCredentials from "./authentication/credentials.mjs";
import selectClientAuthentication from "./authentication/select.mjs";

export default function createClientAuthentication(config, metadata) {
  const method = selectClientAuthentication(config, metadata);
  return createClientCredentials(config, method);
}
