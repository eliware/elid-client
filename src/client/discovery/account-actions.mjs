const supportedActions = new Set(["register", "change_password", "forgot_password"]);

export default function getAccountActions(metadata) {
  const advertised = metadata.elid_account_actions_supported;
  if (!Array.isArray(advertised) || advertised.some((action) => typeof action !== "string")) {
    return [];
  }
  return [...new Set(advertised.filter((action) => supportedActions.has(action)))];
}
