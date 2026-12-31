# API reference

The package exports `createEliDClient` and `ElidClientError` from its root. Its declarations also export `EliDClient`, `AccountAction`, `AuthorizationTransaction`, `EliDClientOptions`, and `TokenSet` types.

The published package includes `src/`, `docs/`, `examples/`, and `specs/`. It also includes the README, license, release notes, package metadata, and repository instructions.

## Create a client

```js
import { createEliDClient } from "@eliware/elid-client";

const client = createEliDClient({
  issuer: "https://login.example.com",
  clientId: "example-web",
  clientSecret: process.env.ELID_CLIENT_SECRET || undefined,
  redirectUri: "https://app.example.com/oauth/callback",
  scopes: ["openid", "profile"],
  resource: "https://api.example.com/",
});
```

| Option                  | Required | Description                                                                                                                                                                                        |
| ----------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `issuer`                | Yes      | The exact issuer URL from elid discovery.                                                                                                                                                          |
| `clientId`              | Yes      | The client ID registered for this application.                                                                                                                                                     |
| `clientSecret`          | No       | The secret for a confidential client. Keep it on the server.                                                                                                                                       |
| `redirectUri`           | Yes      | The exact registered callback URI without a query or fragment.                                                                                                                                     |
| `scopes`                | Yes      | Unique OAuth scope values. Include `openid` for user sign-in.                                                                                                                                      |
| `resource`              | No       | The API resource identifier. elid must advertise resource indicator support.                                                                                                                       |
| `timeoutMs`             | No       | The request timeout in milliseconds. The default is `5000`.                                                                                                                                        |
| `metadataCacheMs`       | No       | The issuer metadata cache period in milliseconds. The default is `300000`.                                                                                                                         |
| `clockToleranceSeconds` | No       | The allowed time difference between the current time and ID Token `iat`. The same limit applies to future issue times. The client does not extend ID Token expiration. The default is `5` seconds. |
| `maxIdTokenAgeSeconds`  | No       | The maximum age of an ID Token. The default is `86400` seconds.                                                                                                                                    |
| `fetch`                 | No       | A replacement Fetch function for controlled transports. The default is `globalThis.fetch`.                                                                                                         |
| `now`                   | No       | A clock that returns milliseconds since the Unix epoch. The default is `Date.now`.                                                                                                                 |
| `logger`                | No       | A logger object with `info` and optional `debug` methods. The default is `@eliware/common/log`.                                                                                                    |

Pass a logger from `@eliware/common/log` to enable debug records:

```js
import { createEliDClient } from "@eliware/elid-client";
import { createLogger } from "@eliware/common/log";

const logger = createLogger({ level: "debug", format: "json", timestamp: true });
const client = createEliDClient({
  issuer: "https://login.example.com",
  clientId: "example-web",
  redirectUri: "https://app.example.com/oauth/callback",
  scopes: ["openid", "profile"],
  logger,
});
```

Debug records describe operation progress and issuer metadata cache state. They omit credentials, tokens, authorization codes, and user claims.

Use HTTPS for the issuer and protocol endpoints in deployed applications. For local use, the client permits HTTP issuer and endpoint URLs on loopback hosts. Use HTTPS for callbacks except on `localhost` and `127.0.0.1`, where HTTP also works. Use the exact port and path from the client registration. Issuer and callback URLs cannot include query strings or fragments.

## Load issuer metadata

```js
const metadata = await client.discover();
console.log(metadata.issuer);
```

The client loads OpenID Connect discovery metadata from the configured issuer. It rejects an issuer mismatch, unsafe endpoint URL, or missing PKCE S256 support. It caches validated metadata and uses the advertised endpoints.

Set `metadataCacheMs` to `0` to disable metadata caching. The client rejects HTTP redirects for provider requests. It retries a GET once when the provider returns HTTP 502, 503, or 504. It does not retry token or revocation requests.

When you create an authorization request, the client checks the configured scopes against `scopes_supported` if the issuer lists it. If you set `resource`, the issuer must advertise `resource_parameter_supported` as `true`.

The client verifies ID Tokens with issuer JWKS. It rejects a token when `exp` is at or before the current time. Clock tolerance does not extend expiration. The JOSE verifier caches signing keys and refreshes them when the issuer changes signing keys.

`discover()` returns the validated metadata object. Its endpoint properties use standard names such as `authorization_endpoint`, `token_endpoint`, `userinfo_endpoint`, `jwks_uri`, and `revocation_endpoint`. The returned object is a copy. Do not modify it to change client behavior.

## Start authorization

```js
const { authorizationUrl, transaction } = await client.createAuthorizationRequest();
await sessionStore.save(sessionId, transaction);
return redirect(authorizationUrl);
```

The method creates random `state` and PKCE verifier values. When scopes include `openid`, it also creates a nonce. It returns the verifier in `transaction` so the application can store it server-side. Do not send the transaction to browser JavaScript or browser storage.

The result contains `authorizationUrl` and `transaction`. The transaction contains `state`, `codeVerifier`, `redirectUri`, and `scopes`. It can also contain `nonce` and `resource`. The nonce appears only when scopes include `openid`.

Store each transaction once in the application session store. Consume and delete it when the callback arrives. This library does not provide session storage or callback routes.

Use `getAccountActions()` to read supported actions from verified issuer metadata. Use `createAccountRequest(action)` to make an S256 PKCE request for an advertised action. Supported actions are `register`, `change_password`, and `forgot_password`. These helpers require the `openid` scope. Older issuers return no account actions and keep ordinary sign-in available. An unsupported or disabled action throws `ElidClientError` with code `unsupported_provider`.

## Send the authorization code

```js
const transaction = await sessionStore.consume(sessionId);
const tokens = await client.exchangeAuthorizationCode({
  code: request.query.code,
  state: request.query.state,
  transaction,
});
```

The client checks the returned state and the saved transaction before it sends the code. It sends the same redirect URI, PKCE verifier, and resource value. When scopes include `openid`, it requires and verifies an ID Token. It checks the signature, issuer, audience, `azp` claim, expiration, issue time, and nonce. It rejects ID Tokens older than `maxIdTokenAgeSeconds`.

If the callback contains an `error`, pass it in the `error` field. The method throws `ElidClientError` with code `authorization_error`. It sets `oauthCode` when the callback error is a string.

When scopes omit `openid`, the request omits the OIDC nonce. The client accepts a token response without an ID Token and returns no ID Token or identity fields. Use OAuth-only scopes for API access without user sign-in.

An OpenID Connect result includes the bearer access token, optional refresh token, ID Token claims, and stable identity pair:

```js
tokens.identity; // { issuer, subject }
```

Do not decode access tokens to identify users or infer audiences. Use the ID Token for sign-in claims. Use application policy to authorize users.

Authorization code submission and token refresh each return a `TokenSet` with these fields:

| Field           | Required | Description                                                                                |
| --------------- | -------- | ------------------------------------------------------------------------------------------ |
| `accessToken`   | Yes      | The bearer access token.                                                                   |
| `tokenType`     | Yes      | The token type, which is always `Bearer`.                                                  |
| `refreshToken`  | No       | A refresh token. The refresh method keeps the submitted value when no replacement arrives. |
| `expiresIn`     | No       | The token lifetime in seconds, when the issuer returns it.                                 |
| `scope`         | No       | The granted scopes, when the issuer returns them.                                          |
| `idToken`       | No       | The signed ID Token, when the issuer returns one.                                          |
| `idTokenClaims` | No       | The claims from a verified ID Token.                                                       |
| `identity`      | No       | The stable `{ issuer, subject }` identity from a verified ID Token.                        |

OAuth-only results omit `idToken`, `idTokenClaims`, and `identity`.

The client rejects empty token values with `invalid_token_response`. An issuer can omit an optional token field.

## Read UserInfo

```js
const claims = await client.getUserInfo(tokens.accessToken, tokens.identity.subject);
```

The method sends the access token to the discovered UserInfo endpoint. It checks that the returned `sub` matches the verified ID Token subject. Configure the client with the `openid` scope, and use UserInfo only when issuer metadata advertises the endpoint.

## Refresh and revoke tokens

```js
if (tokens.refreshToken) {
  const nextTokens = await client.refreshTokens({
    refreshToken: tokens.refreshToken,
    nonce: transaction.nonce,
    identity: tokens.identity,
  });
  await applicationSessionStore.saveTokens(sessionId, nextTokens);
}
```

The refresh method repeats the configured resource value. Use a replacement refresh token when elid returns one. Keep the submitted refresh token when the response omits a replacement.

If issuer metadata lists `grant_types_supported`, the list must include `refresh_token` for refresh calls. The client rejects refresh when metadata lists only other grants. When issuer metadata omits this optional field, the client attempts the refresh request.

For OpenID Connect clients, pass the initial authentication nonce. A refreshed ID Token can omit `nonce`. If it contains `nonce`, the client requires a match with the initial value. The client verifies its signature and claims.

Pass the prior verified `identity` when refreshing. If elid omits an ID Token, the result carries that identity forward. If elid returns an ID Token, the client checks its subject against the supplied identity. The supplied identity issuer must match the configured issuer.

OAuth-only clients can refresh without a nonce.

The response may omit an ID Token or refresh token. Keep the prior verified identity when the response omits an ID Token. Keep the submitted refresh token when the response omits a replacement. Save token updates atomically because elid may replace refresh tokens and reject replay.

Call `revokeToken()` when the application no longer needs a token. The method uses the discovered `revocation_endpoint`. The optional hint accepts `access_token` or `refresh_token`. The client reports `unsupported_provider` when the issuer does not advertise the endpoint.

```js
await client.revokeToken(tokens.accessToken, "access_token");
```

The client does not provide token introspection because resource servers own that operation.

## Errors

The client throws `ElidClientError` with a stable `code` and a safe message. It may include an HTTP `status` or an OAuth `oauthCode`. It does not include response descriptions or credentials.

Common error codes include:

| Code                                          | Meaning                                                          |
| --------------------------------------------- | ---------------------------------------------------------------- |
| `authorization_error`                         | The user or issuer declined the authorization request.           |
| `invalid_configuration`                       | A client option is missing or invalid.                           |
| `invalid_transaction` or `state_mismatch`     | The saved transaction does not match the callback.               |
| `issuer_mismatch` or `unsupported_provider`   | Issuer metadata does not match or omits needed protocol support. |
| `invalid_id_token` or `nonce_mismatch`        | An ID Token failed signature, claim, time, or nonce validation.  |
| `invalid_token_response`                      | A token response lacks required data or contains invalid values. |
| `oauth_error`                                 | elid returned an OAuth error. Check `oauthCode` and `status`.    |
| `request_timeout` or `network_error`          | A request timed out or could not contact elid.                   |
| `http_error` or `invalid_response`            | elid rejected the request or returned an invalid response.       |
| `invalid_argument`                            | A method received a missing or invalid argument.                 |
| `invalid_userinfo`                            | UserInfo did not contain the expected subject.                   |
| `unsupported_scope` or `unsupported_resource` | The issuer does not advertise the requested scope or resource.   |
| `client_secret_required`                      | The issuer requires a client secret.                             |
| `unsupported_client_authentication`           | The issuer does not support the configured client secret.        |

Process errors by `code`. Use `oauthCode` only for provider-specific details. Do not show raw error messages to end users.

Do not log authorization codes, tokens, client secrets, transaction verifiers, or user input.
