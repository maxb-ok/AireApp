import { Button } from '../primitives/Button';
import { ErrorNote } from '../primitives/ErrorNote';
import { Field } from '../primitives/Field';
import { cardBase, subtitle, title } from '../theme';

export function SignIn({
  email,
  onEmailChange,
  error,
  busy,
  onContinue,
}: {
  email: string;
  onEmailChange: (v: string) => void;
  error?: string;
  busy?: boolean;
  onContinue: () => void;
}) {
  return (
    <form
      className={`${cardBase} w-[440px] px-8 pb-8 pt-[34px]`}
      onSubmit={(e) => {
        e.preventDefault();
        onContinue();
      }}
    >
      <div className="mb-8 flex size-11 items-center justify-center rounded-full border border-white/30">
        <span className="size-4 rounded-full bg-white/[0.65]" />
      </div>
      <h1 className={title}>Sign in to Aire</h1>
      <p className={subtitle}>We send a magic link and a 6-digit code. Use whichever is closer.</p>

      <Field
        label="Email"
        type="email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        placeholder="you@email.com"
        invalid={!!error}
      />
      {error && <ErrorNote>{error}</ErrorNote>}

      <Button type="submit" disabled={busy} className="mt-5">
        {busy ? 'Sending…' : 'Continue'}
      </Button>
      <p className="mt-4 text-[12.5px] leading-[1.5] text-white/30">
        No password. By continuing you accept the{' '}
        <a href="/terms" className="text-[#9DB4FF] hover:text-[#C6D2FF]">terms</a>.
      </p>
    </form>
  );
}
