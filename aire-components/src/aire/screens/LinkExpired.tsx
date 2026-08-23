import { Button } from '../primitives/Button';
import { cardBase, subtitle } from '../theme';

export function LinkExpired({ onSendNew, onUseCode }: { onSendNew: () => void; onUseCode: () => void }) {
  return (
    <div className={`${cardBase} w-[440px] px-8 pb-8 pt-[34px]`}>
      <div className="mb-6 flex size-10 items-center justify-center rounded-full border border-[rgba(255,138,138,0.5)] text-[17px] font-semibold text-[#FF8A8A]">
        !
      </div>
      <h1 className="text-2xl font-semibold tracking-[-0.7px] text-white">This link expired</h1>
      <p className={subtitle}>Magic links last 10 minutes. Send yourself a new one, or ask for a fresh code.</p>
      <Button className="mt-6" onClick={onSendNew}>Send a new link</Button>
      <Button variant="glass" className="mt-2 w-full" onClick={onUseCode}>Use a code instead</Button>
    </div>
  );
}
