const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = input instanceof URL ? input : new URL(input);
  if (url.origin === 'https://api.resend.com' && url.pathname === '/emails') {
    const body = JSON.parse(init.body);
    const code = body.text.match(/verification code is (\d{6})\./)?.[1];
    if (!code) throw new Error('Test Resend mock did not receive a verification code.');
    process.stdout.write(`TEST_EMAIL_OTP:${code}\n`);
    return { ok: true };
  }
  return originalFetch(input, init);
};
