"use client";

import { useEffect } from "react";

export default function PlaidOAuthRedirect() {
  useEffect(() => {
    // This lets Plaid resume the OAuth flow automatically
    if (window.opener) {
      window.opener.postMessage(
        {
          type: "plaid_oauth_redirect",
          url: window.location.href,
        },
        "*"
      );
      window.close();
    }
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>Connecting your bank...</h1>
      <p>You can close this window if it doesn't close automatically.</p>
    </div>
  );
}
