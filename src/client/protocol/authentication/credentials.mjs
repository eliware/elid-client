function encodeBasicValue(value) {
  return new URLSearchParams({ value }).toString().slice("value=".length);
}

export default function createClientCredentials(config, method) {
  if (method === "client_secret_basic") {
    const credentials = `${encodeBasicValue(config.clientId)}:${encodeBasicValue(config.clientSecret)}`;
    return {
      headers: { authorization: `Basic ${Buffer.from(credentials).toString("base64")}` },
      parameters: {},
    };
  }
  if (method === "client_secret_post") {
    return {
      headers: {},
      parameters: { client_id: config.clientId, client_secret: config.clientSecret },
    };
  }
  return { headers: {}, parameters: { client_id: config.clientId } };
}
