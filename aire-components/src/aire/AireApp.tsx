import { useBreathSession } from './hooks/useBreathSession';
import { usePasswordlessAuth, type AuthResult } from './hooks/usePasswordlessAuth';
import { Complete } from './screens/Complete';
import { Home } from './screens/Home';
import { Session } from './screens/Session';
import { SignIn } from './screens/SignIn';
import { VerifyCode } from './screens/VerifyCode';
import { ACCENT, SCRIM_LINEAR, SCRIM_RADIAL } from './theme';

export function AireApp({
  backgroundUrl,
  accent = ACCENT,
  onSendCode,
  onVerify,
}: {
  backgroundUrl: string;
  accent?: string;
  onSendCode?: (email: string) => Promise<AuthResult>;
  onVerify?: (email: string, code: string) => Promise<AuthResult>;
}) {
  const auth = usePasswordlessAuth({ onSendCode, onVerify });
  const session = useBreathSession();
  const signedIn = auth.screen === 'authenticated';

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-12">
      <img src={backgroundUrl} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="pointer-events-none absolute inset-0" style={{ background: SCRIM_LINEAR }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: SCRIM_RADIAL }} />

      <main className="relative flex max-h-full w-full items-center justify-center">
        {!signedIn && auth.screen === 'signIn' && (
          <SignIn
            email={auth.email}
            onEmailChange={auth.changeEmail}
            error={auth.emailError}
            busy={auth.busy}
            onContinue={auth.sendCode}
          />
        )}
        {!signedIn && auth.screen === 'verify' && (
          <VerifyCode
            email={auth.email}
            code={auth.code}
            onCodeChange={auth.changeCode}
            error={auth.codeError}
            busy={auth.busy}
            onVerify={auth.verify}
            onResend={auth.resend}
            onBack={auth.back}
          />
        )}
        {signedIn && session.screen === 'home' && (
          <Home session={session} accent={accent} onSignOut={auth.signOut} />
        )}
        {signedIn && session.screen === 'session' && <Session session={session} accent={accent} />}
        {signedIn && session.screen === 'done' && <Complete session={session} />}
      </main>
    </div>
  );
}
