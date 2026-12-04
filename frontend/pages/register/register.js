// Account Registration And Verification
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  const status = document.getElementById('authStatus');
  const accountType = document.getElementById('accountType');
  const applicantType = document.getElementById('applicantType');
  const farmerFields = document.getElementById('farmerFields');
  const otpCode = document.getElementById('otpCode');
  const otpStatus = document.getElementById('otpStatus');
  const contactInput = document.getElementById('contact');
  const sendOtpButton = document.getElementById('sendOtpButton');
  const verifyOtpButton = document.getElementById('verifyOtpButton');
  const emailForSignInKey = 'aniMoEmailForSignIn';
  const challengeForSignInKey = 'aniMoOtpChallengeId';
  let challengeId = '';
  let verifiedContact = '';
  let phoneConfirmation = null;
  let firebaseAuth = null;
  let firebaseAuthSdk = null;
  let recaptchaVerifier = null;
  let pendingEmailLink = '';
  let pendingFirebaseIdToken = '';

  // Form Mode
  document.querySelectorAll('[data-account-type]').forEach((choice) => {
    choice.addEventListener('click', () => {
      accountType.value = choice.dataset.accountType;
      document.querySelectorAll('[data-account-type]').forEach((item) => {
        const selected = item === choice;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      farmerFields.hidden = accountType.value !== 'farmer';
      ['farmerName', 'farmerLocation', 'farmerSpecialty'].forEach((name) => {
        form.elements[name].required = accountType.value === 'farmer';
      });
      document.getElementById('registerHeading').textContent = accountType.value === 'farmer'
        ? 'Apply as a farmer' : 'Create a buyer account';
    });
  });
  // Verification State
  function updateVerificationLabels() {
    const contact = contactInput.value.trim();
    sendOtpButton.textContent = !contact
      ? 'Send verification'
      : contact.includes('@')
        ? 'Send verification link'
        : 'Send SMS code';
  }

  contactInput.addEventListener('input', () => {
    updateVerificationLabels();
    if (pendingEmailLink) return;
    const savedEmail = localStorage.getItem(emailForSignInKey);
    if (savedEmail && contactInput.value.trim().toLowerCase() !== savedEmail) {
      localStorage.removeItem(emailForSignInKey);
      localStorage.removeItem(challengeForSignInKey);
    }
    challengeId = '';
    verifiedContact = '';
    phoneConfirmation = null;
    otpCode.hidden = true;
    document.getElementById('verifyOtpButton').hidden = true;
    document.getElementById('recaptchaContainer').hidden = true;
    otpStatus.textContent = '';
  });
  updateVerificationLabels();

  async function getFirebaseAuth(config) {
    if (!firebaseAuthSdk) {
      const [appSdk, authSdk] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js')
      ]);
      firebaseAuthSdk = { ...appSdk, ...authSdk };
    }
    const app = firebaseAuthSdk.getApps().find((entry) => entry.name === '[DEFAULT]')
      || firebaseAuthSdk.initializeApp(config);
    firebaseAuth = firebaseAuthSdk.getAuth(app);
    await firebaseAuthSdk.setPersistence(firebaseAuth, firebaseAuthSdk.inMemoryPersistence);
    return firebaseAuth;
  }

  async function getFirebaseConfig() {
    const result = await window.aniMoApi('/api/auth/firebase-config');
    return result.firebaseConfig;
  }

  function getChallengeIdFromEmailLink(url) {
    const linkUrl = new URL(url);
    const directId = linkUrl.searchParams.get('challengeId');
    if (directId) return directId;
    const continueUrl = linkUrl.searchParams.get('continueUrl');
    if (!continueUrl) return '';
    return new URL(continueUrl).searchParams.get('challengeId') || '';
  }

  async function initializeEmailLink() {
    const emailLinkUrl = window.location.href;
    if (!new URL(emailLinkUrl).searchParams.has('oobCode')) return;
    const auth = await getFirebaseAuth(await getFirebaseConfig());
    if (!firebaseAuthSdk.isSignInWithEmailLink(auth, emailLinkUrl)) return;
    pendingEmailLink = emailLinkUrl;
    challengeId = getChallengeIdFromEmailLink(emailLinkUrl)
      || localStorage.getItem(challengeForSignInKey)
      || '';
    if (!challengeId) throw new Error('This verification link is missing its registration request. Start again from the registration page.');
    const savedEmail = localStorage.getItem(emailForSignInKey);
    if (savedEmail) contactInput.value = savedEmail;
    otpCode.hidden = true;
    verifyOtpButton.hidden = false;
    verifyOtpButton.textContent = 'Complete email verification';
    otpStatus.textContent = savedEmail
      ? 'Email verification link recognized. Continue to verify your address.'
      : 'Enter the email address that received this link, then complete verification.';
  }

  // One Time Code Request
  sendOtpButton.addEventListener('click', async () => {
    const contact = contactInput.value.trim();
    otpStatus.classList.remove('error');
    otpStatus.textContent = contact.includes('@')
      ? 'Requesting a verification link…'
      : 'Requesting a verification code…';
    if (!form.elements.privacyNoticeAccepted.checked) {
      otpStatus.textContent = 'Read and accept the Privacy Notice before requesting verification.';
      otpStatus.classList.add('error');
      return;
    }
    sendOtpButton.disabled = true;
    try {
      const result = await window.aniMoApi('/api/auth/otp/send', {
        method: 'POST',
        body: JSON.stringify({
          contact,
          privacyNoticeAccepted: true,
          privacyNoticeVersion: '2026-12-04'
        })
      });
      if (contactInput.value.trim() !== contact) {
        otpStatus.textContent = 'The contact changed while the request was in progress. Request a new code.';
        otpStatus.classList.add('error');
        return;
      }
      challengeId = result.challengeId;
      verifiedContact = '';
      phoneConfirmation = null;
      pendingEmailLink = '';
      let successMessage = result.notice;
      if (result.channel === 'email') {
        const auth = await getFirebaseAuth(result.firebaseConfig);
        const actionCodeSettings = {
          url: new URL(`/pages/register/register.html?challengeId=${encodeURIComponent(challengeId)}`, window.location.origin).toString(),
          handleCodeInApp: true
        };
        await firebaseAuthSdk.sendSignInLinkToEmail(auth, result.contact, actionCodeSettings);
        localStorage.setItem(emailForSignInKey, result.contact);
        localStorage.setItem(challengeForSignInKey, challengeId);
        otpCode.hidden = true;
        verifyOtpButton.hidden = true;
      } else if (result.channel === 'phone') {
        const container = document.getElementById('recaptchaContainer');
        container.hidden = false;
        const auth = await getFirebaseAuth(result.firebaseConfig);
        if (recaptchaVerifier) recaptchaVerifier.clear();
        recaptchaVerifier = new firebaseAuthSdk.RecaptchaVerifier(auth, 'recaptchaContainer', { size: 'normal' });
        phoneConfirmation = await firebaseAuthSdk.signInWithPhoneNumber(auth, result.contact, recaptchaVerifier);
        successMessage = 'Firebase sent a verification code. Enter it below.';
        localStorage.removeItem(emailForSignInKey);
        localStorage.removeItem(challengeForSignInKey);
        otpCode.hidden = false;
        verifyOtpButton.hidden = false;
      }
      otpStatus.textContent = successMessage;
    } catch (error) {
      const firebaseError = error.code === 'auth/invalid-phone-number'
        ? 'Enter a valid Philippine mobile number.'
        : error.code === 'auth/too-many-requests'
          ? 'Firebase temporarily blocked verification requests. Try again later.'
          : error.code?.startsWith('auth/')
            ? 'Firebase could not send the verification. Check the Firebase Authentication configuration and try again.'
            : error.message || 'Could not start contact verification.';
      otpStatus.textContent = firebaseError;
      otpStatus.classList.add('error');
    } finally {
      sendOtpButton.disabled = false;
    }
  });

  // One Time Code Verification
  verifyOtpButton.addEventListener('click', async () => {
    verifyOtpButton.disabled = true;
    otpStatus.classList.remove('error');
    try {
      let verificationBody;
      if (pendingEmailLink) {
        const email = contactInput.value.trim() || localStorage.getItem(emailForSignInKey) || '';
        if (!email) throw new Error('Enter the email address that received this link.');
        if (!pendingFirebaseIdToken) {
          const auth = await getFirebaseAuth(await getFirebaseConfig());
          const credential = await firebaseAuthSdk.signInWithEmailLink(auth, email, pendingEmailLink);
          pendingFirebaseIdToken = await credential.user.getIdToken();
          await firebaseAuthSdk.signOut(auth);
        }
        verificationBody = { challengeId, firebaseIdToken: pendingFirebaseIdToken };
      } else if (phoneConfirmation) {
        const code = document.getElementById('otpValue').value.trim();
        const credential = await phoneConfirmation.confirm(code);
        const firebaseIdToken = await credential.user.getIdToken();
        await firebaseAuthSdk.signOut(firebaseAuth);
        verificationBody = { challengeId, firebaseIdToken };
      } else {
        throw new Error('Request an email link or SMS code before verifying.');
      }
      const result = await window.aniMoApi('/api/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify(verificationBody)
      });
      verifiedContact = result.contact;
      if (pendingEmailLink) {
        localStorage.removeItem(emailForSignInKey);
        localStorage.removeItem(challengeForSignInKey);
        pendingEmailLink = '';
        pendingFirebaseIdToken = '';
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      otpStatus.textContent = `Verified ${result.contact}.`;
    } catch (error) {
      const firebaseError = error.code === 'auth/invalid-verification-code'
        ? 'The SMS verification code is incorrect.'
        : error.code === 'auth/code-expired'
          ? 'The SMS verification code expired. Request a new one.'
          : error.code === 'auth/expired-action-code' || error.code === 'auth/invalid-action-code'
            ? 'This email verification link expired or was already used. Request a new link.'
          : error.code?.startsWith('auth/')
            ? 'Firebase could not verify this contact. Check the details and try again.'
            : error.message || 'Could not verify this code.';
      otpStatus.textContent = firebaseError;
      otpStatus.classList.add('error');
    } finally {
      verifyOtpButton.disabled = false;
    }
  });

  // Local File Encoding
  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
      reader.readAsDataURL(file);
    });
  }

  // Profile Image Preparation
  async function prepareProfilePicture(file) {
    if (!file) return null;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      throw new Error('Choose a JPG, PNG, or WebP profile picture under 5 MB.');
    }
    const source = await readFile(file);
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare the profile picture.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.8);
  }

  // Registration Submission
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!challengeId || !verifiedContact) {
      status.textContent = 'Verify your email address or Philippine mobile number before continuing.';
      status.classList.add('error');
      return;
    }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    status.classList.remove('error');
    status.textContent = 'Creating your account…';
    try {
      const body = {
        accountType: accountType.value,
        username: form.elements.username.value,
        displayName: form.elements.displayName.value,
        contact: document.getElementById('contact').value,
        password: form.elements.password.value,
        termsAccepted: form.elements.termsAccepted.checked,
        termsVersion: '2026-12-04',
        privacyNoticeAccepted: form.elements.privacyNoticeAccepted.checked,
        privacyNoticeVersion: '2026-12-04',
        otpChallengeId: challengeId,
        profilePicture: form.elements.profilePicture.files[0]
          ? await prepareProfilePicture(form.elements.profilePicture.files[0])
          : null
      };
      if (accountType.value === 'farmer') {
        body.applicantType = applicantType.value;
        body.farmerProfile = {
          name: form.elements.farmerName.value,
          location: form.elements.farmerLocation.value,
          specialty: form.elements.farmerSpecialty.value,
          story: form.elements.farmerStory.value
        };
      }
      status.textContent = 'Creating your account…';
      const result = await window.aniMoApi('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(body)
      });
      if (result.pending) {
        status.classList.remove('error');
        status.textContent = result.message;
        form.reset();
        return;
      }
      window.location.assign('/pages/home/home.html');
    } catch (error) {
      status.textContent = error.message || 'Could not create account. Please try again.';
      status.classList.add('error');
    } finally {
      submit.disabled = false;
    }
  });

  initializeEmailLink().catch((error) => {
    otpStatus.textContent = error.message || 'Could not open this email verification link.';
    otpStatus.classList.add('error');
  });
});
