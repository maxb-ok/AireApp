import { useCallback, useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_ATTEMPTS = 3;
const DEMO_CODE = '424242';

export type AuthResult = { ok: boolean; error?: string };
export type AuthScreen = 'signIn' | 'verify' | 'expired' | 'authenticated';

export function usePasswordlessAuth(
  opts: {
    onSendCode?: (email: string) => Promise<AuthResult>;
    onVerify?: (email: string, code: string) => Promise<AuthResult>;
  } = {},
) {
  const [screen, setScreen] = useState<AuthScreen>('signIn');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);

  const changeEmail = useCallback((value: string) => {
    setEmail(value);
    setEmailError('');
  }, []);

  const changeCode = useCallback((value: string) => {
    setCode(value.replace(/\D/g, '').slice(0, 6));
    setCodeError('');
  }, []);

  const sendCode = useCallback(async () => {
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError("That doesn't look like an email address.");
      return;
    }
    setBusy(true);
    const res = opts.onSendCode ? await opts.onSendCode(email.trim()) : { ok: true };
    setBusy(false);
    if (!res.ok) {
      setEmailError(res.error ?? "We couldn't send that. Try again.");
      return;
    }
    setCode('');
    setCodeError('');
    setAttempts(0);
    setScreen('verify');
  }, [email, opts]);

  const verify = useCallback(async () => {
    if (code.length < 6) {
      setCodeError('Enter all six digits.');
      return;
    }
    setBusy(true);
    const res = opts.onVerify
      ? await opts.onVerify(email.trim(), code)
      : { ok: code === DEMO_CODE };
    setBusy(false);
    if (res.ok) {
      setCode('');
      setCodeError('');
      setScreen('authenticated');
      return;
    }
    const used = attempts + 1;
    setAttempts(used);
    const left = MAX_ATTEMPTS - used;
    setCodeError(
      res.error ??
        (left > 0
          ? `Wrong code. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`
          : 'Too many attempts. Request a new code.'),
    );
  }, [attempts, code, email, opts]);

  const resend = useCallback(async () => {
    setCode('');
    setCodeError('');
    setAttempts(0);
    if (opts.onSendCode) await opts.onSendCode(email.trim());
  }, [email, opts]);

  return {
    screen, setScreen,
    email, changeEmail, emailError,
    code, changeCode, codeError,
    attempts, locked: attempts >= MAX_ATTEMPTS,
    busy, sendCode, verify, resend,
    back: () => { setScreen('signIn'); setCode(''); setCodeError(''); },
    signOut: () => { setScreen('signIn'); setEmail(''); setCode(''); setCodeError(''); },
  };
}
