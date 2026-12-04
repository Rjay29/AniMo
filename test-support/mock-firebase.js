const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = input instanceof URL ? input : new URL(input);
  if (url.origin === 'https://identitytoolkit.googleapis.com'
    && url.pathname === '/v1/accounts:lookup') {
    const { idToken } = JSON.parse(init.body);
    const payload = idToken.split('.')[1];
    if (!payload) return { ok: false, status: 400 };
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return {
      ok: true,
      status: 200,
      json: async () => ({
        users: [{
          localId: claims.sub,
          email: claims.email,
          emailVerified: claims.email_verified,
          phoneNumber: claims.phone_number
        }]
      })
    };
  }
  return originalFetch(input, init);
};
