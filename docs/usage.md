# Usage

Install `@eliware/elid-client` in a Node.js 26 or later server application. The package supports OAuth and OpenID Connect client operations for server-rendered applications and backends for frontend applications.

## Install the package

Run this command in the consuming application:

```sh
npm install @eliware/elid-client
```

Import the public API from the package root. The package uses native ESM and includes TypeScript declarations.
The published package includes source files, guides, examples, specifications, package metadata, and release notes.

## Configure a client

Create a separate elid client registration for each application. Store confidential client secrets in the application's approved secret store. Set the issuer, client ID, exact redirect URI, scopes, and optional resource through application runtime configuration.

Add the exact callback URI to the elid registration. Use HTTPS for callbacks except on `localhost` and `127.0.0.1`, where HTTP also works. Use the exact port and path from the client registration. Use a client secret only when elid registered the application as a confidential client. The library chooses a supported client authentication method from issuer metadata.

```js
import { createEliDClient } from "@eliware/elid-client";

const client = createEliDClient({
  issuer: process.env.ELID_ISSUER_URL,
  clientId: process.env.ELID_CLIENT_ID,
  clientSecret: process.env.ELID_CLIENT_SECRET || undefined,
  redirectUri: process.env.ELID_REDIRECT_URI,
  scopes: process.env.ELID_SCOPES.trim().split(/\s+/),
  resource: process.env.ELID_RESOURCE || undefined,
});
```

For a public client, omit `clientSecret`. Use HTTPS for deployed issuer and protocol endpoints. For local use, the client permits HTTP on loopback hosts. This includes IPv4-mapped IPv6 loopback addresses.

Include `openid` in the scopes for user sign-in. Omit `openid` for API access without user sign-in. OAuth-only transactions do not contain a nonce, and their token results do not contain ID Token or identity fields.

Set `ELID_SCOPES` to one or more space-separated scopes. Do not include an empty value. Set `ELID_RESOURCE` only when the API needs a resource indicator and elid advertises support for it. The issuer must support Authorization Code and PKCE S256.
Set `NODE_EXTRA_CA_CERTS` before Node.js starts when a local test issuer uses a private CA certificate.

| Environment variable  | Required | Default | Example                                  |
| --------------------- | -------- | ------- | ---------------------------------------- |
| `ELID_ISSUER_URL`     | Yes      | None    | `https://login.example.com`              |
| `ELID_CLIENT_ID`      | Yes      | None    | `example-web`                            |
| `ELID_CLIENT_SECRET`  | No       | Unset   | `<confidential-client-secret>`           |
| `ELID_REDIRECT_URI`   | Yes      | None    | `https://app.example.com/oauth/callback` |
| `ELID_SCOPES`         | Yes      | None    | `openid profile` or `api.read`           |
| `ELID_RESOURCE`       | No       | Unset   | `https://api.example.com/`               |
| `NODE_EXTRA_CA_CERTS` | No       | Unset   | `./certs/issuer-ca.pem`                  |

## Start a server-side sign-in

Call `createAuthorizationRequest()` before redirecting the user. Store the returned transaction in the application session store on the server. Do not store it in browser JavaScript or browser storage.

When the callback arrives, atomically consume the saved transaction. Pass its state and returned code to `exchangeAuthorizationCode()`. Pass a callback error in the `error` field. The client reports a denial as `ElidClientError` with code `authorization_error`.

Save the transaction before redirecting the user:

```js
const { authorizationUrl, transaction } = await client.createAuthorizationRequest();
await transactionStore.saveOnce(sessionId, transaction);
return redirect(authorizationUrl);
```

When handling the callback, load and delete the transaction before exchanging the code:

```js
const transaction = await transactionStore.consumeOnce(sessionId);
const tokens = await client.exchangeAuthorizationCode({
  code: request.query.code,
  state: request.query.state,
  error: request.query.error,
  transaction,
});

await applicationSessionStore.save(sessionId, {
  accessToken: tokens.accessToken,
  refreshToken: tokens.refreshToken,
  identity: tokens.identity,
  idTokenClaims: tokens.idTokenClaims,
  oidcNonce: transaction.nonce,
});
```

Use your framework's response and session APIs for the example functions. Store the transaction in server-side session state. Do not accept a transaction from the callback request.

For OpenID Connect, call `getUserInfo()` with the bearer access token and the subject from the verified ID Token when the issuer advertises a UserInfo endpoint. Keep the initial authentication nonce in server-side session state if you will refresh tokens. Pass it to `refreshTokens()` when the client uses the `openid` scope. A refreshed ID Token can omit `nonce`. If it contains `nonce`, the client checks that it matches the initial value.

Pass the saved `identity` to `refreshTokens()` too. The refreshed result keeps it when elid omits an ID Token. If elid returns an ID Token, the client rejects a subject that differs from the saved identity.

OAuth-only clients can refresh without a nonce. Save replacement tokens atomically. The refresh result can omit an ID Token. Keep the prior verified identity when that happens. Call `revokeToken()` when the application ends its session or stops using a token.

Token responses include a bearer `accessToken`. They can include a `refreshToken`, `expiresIn`, and granted `scope`. OpenID Connect responses can also include `idToken`, `idTokenClaims`, and `identity`. Each of these fields is optional.

## Add account actions

Call `getAccountActions()` to read the enabled actions from verified issuer metadata. Call
`createAccountRequest(action)` only for one returned action. Store its transaction using the same
one-use server storage as an ordinary sign-in. Keep the provider's account page and all credentials
with the provider.

Use a shared SQL store when an application runs multiple replicas. Save each transaction once with
its Snowflake ID, issuer, browser session, state, expiry, and used status. Consume it atomically
before processing a callback. A cancellation callback may return `access_denied` only when its
state matches the saved transaction. Reject expired, replayed, or browser-mismatched callbacks.

After password recovery, require a new sign-in. Check the expected subject with `getUserInfo()`
before protected actions and during session renewal. Close local sessions after confirmed
revocation. Check active WebSocket sessions again. If issuer checks fail, deny protected access until
they succeed.

If an account request expires or the browser changes, discard the transaction. Start a new sign-in
without forwarding the previous account request data. If the issuer advertises no account actions,
keep ordinary sign-in available.

## Return to the earlier version

The verified baseline is `@eliware/elid-client@27.0.0`. To return from 27.0.1, pin that version and
remove calls to `getAccountActions()` and `createAccountRequest()`. Keep ordinary sign-in on
`createAuthorizationRequest()`.

## Run the discovery example

Set `ELID_ISSUER_URL`, `ELID_CLIENT_ID`, `ELID_REDIRECT_URI`, and `ELID_SCOPES` in the process environment. Set `NODE_EXTRA_CA_CERTS` when the local issuer uses a private test CA.

Optionally set `ELID_CLIENT_SECRET` for a confidential client. Set `ELID_RESOURCE` when the issuer requires an audience-bound token.

Run the example from the application directory:

```sh
node node_modules/@eliware/elid-client/examples/discover.mjs
```

The example prints validated issuer and endpoint URLs. It does not print client secrets, tokens, or transaction values.
