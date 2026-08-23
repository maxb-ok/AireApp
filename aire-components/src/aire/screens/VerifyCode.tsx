import { Button } from '../primitives/Button';
import { CodeInput } from '../primitives/CodeInput';
import { ErrorNote } from '../primitives/ErrorNote';
import { cardBase, subtitle, title } from '../theme';

export function VerifyCode({
  email,
  code,
  onCodeChange,
  error,
  busy,
  onVerify,
  onResend,
  onBack,
  resendIn,
}: {
  email: string;
  code: string;
  onCodeChange: (v: string) => void;
  error?: string;
  busy?: boolean;
  onVerify: () => void;
  onResend: () => void;
  onBack: () => void;
  /** segundos restantes para poder reenviar; 0 o undefined = habilitado */
  resendIn?: number;
}) {
  return (
    <form
      className={`${cardBase} w-[440px] px-8 pb-8 pt-[30px]`}
      onSubmit={(e) => {
        e.preventDefault();
        onVerify();
      }}
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-[26px] h-[34px] self-start rounded-[9px] border border-white/[0.09] bg-white/[0.05] px-3.5 text-[13px] text-white/60 transition-colors hover:bg-white/[0.1]"
      >
        Back
      </button>
      <h1 className={title}>Check your mail</h1>
      <p className={subtitle}>Code sent to {email}. It expires in 10 minutes.</p>

      <CodeInput value={code} onChange={onCodeChange} invalid={!!error} />
      {error && <ErrorNote>{error}</ErrorNote>}

      <Button type="submit" disabled={busy} className="mt-[22px]">
        {busy ? 'Verifying…' : 'Verify'}
      </Button>

      <div className="mt-4 flex items-center justify-between text-[12.5px]">
        <span className="text-white/30">Nothing in your inbox? Check spam.</span>
        <button
          type="button"
          onClick={onResend}
          disabled={!!resendIn}
          className="text-[#9DB4FF] disabled:text-white/35"
        >
          {resendIn ? `Resend in 0:${String(resendIn).padStart(2, '0')}` : 'Resend code'}
        </button>
      </div>
    </form>
  );
}
