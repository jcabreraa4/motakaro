import { useState } from 'react';

import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, LinkIcon, MailIcon, PhoneIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group';
import { Label } from '@workspace/ui/components/label';
import { Spinner } from '@workspace/ui/components/spinner';
import { cn } from '@workspace/ui/lib/utils';

const steps = [
  {
    description: 'Check how we can reach you.',
    fields: [
      { key: 'email', label: 'Email', type: 'email', placeholder: 'm@example.com', icon: MailIcon },
      { key: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 (555) 123-4567', icon: PhoneIcon }
    ]
  },
  {
    description: 'Add your profiles, so everyone knows who you are.',
    fields: [
      { key: 'linkedin', label: 'LinkedIn', type: 'url', placeholder: 'https://linkedin.com/in/username', icon: LinkIcon },
      { key: 'twitter', label: 'Twitter', type: 'url', placeholder: 'https://twitter.com/username', icon: LinkIcon }
    ]
  }
] as const;

interface PersonOnboardProps {
  person: { name: string; email: string; onboarded: boolean; phone?: string; twitter?: string; linkedin?: string };
  onUpdate: (data: { onboarded: boolean; phone: string; twitter: string; linkedin: string }) => Promise<unknown>;
}

// Shown Until Finished
export function PersonOnboard({ person, onUpdate }: PersonOnboardProps) {
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState({ phone: person.phone ?? '', twitter: person.twitter ?? '', linkedin: person.linkedin ?? '' });
  const [loading, setLoading] = useState(false);

  const { description, fields } = steps[step]!;
  const isLast = step === steps.length - 1;

  async function handleNext(e: React.SubmitEvent) {
    e.preventDefault();
    if (!isLast) return setStep(step + 1);

    setLoading(true);
    await onUpdate({ onboarded: true, ...info })
      .then(() => toast.success('Welcome to Motakaro.'))
      .catch(showError);
    setLoading(false);
  }

  return (
    <Dialog open={!person.onboarded}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <form
          noValidate
          onSubmit={handleNext}
          className="flex flex-col gap-6"
        >
          <div
            aria-hidden
            className="flex gap-1.5"
          >
            {steps.map((_, index) => (
              <span
                key={index}
                className={cn('h-1 flex-1 rounded-full bg-muted transition-colors', index <= step && 'bg-motakaro')}
              />
            ))}
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl">{person.name ? `Welcome, ${person.name}` : 'Welcome'}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            {fields.map(({ key, label, type, placeholder, icon: Icon }) => (
              <div
                key={key}
                className="flex flex-col gap-2"
              >
                <Label htmlFor={key}>{label}</Label>
                <InputGroup>
                  <InputGroupInput
                    id={key}
                    type={type}
                    disabled={key === 'email'}
                    placeholder={placeholder}
                    value={key === 'email' ? person.email : info[key]}
                    onChange={(e) => setInfo({ ...info, [key]: e.target.value })}
                  />
                  <InputGroupAddon>
                    <Icon />
                  </InputGroupAddon>
                </InputGroup>
              </div>
            ))}
          </div>
          <DialogFooter className="flex-row">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeftIcon />
                Back
              </Button>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? <Spinner /> : isLast ? <CheckIcon /> : <ArrowRightIcon />}
              {isLast ? 'Finish' : 'Continue'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
