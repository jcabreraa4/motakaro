import { useState } from 'react';
import { createPortal } from 'react-dom';

import { PhoneIcon, PlusIcon } from 'lucide-react';

import { useAccountStore } from '@workspace/auth/store/account-store';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';

const contactFields = [
  { key: 'phone', label: 'Phone', noun: 'phone', placeholder: '+1 (555) 123-4567' },
  { key: 'twitter', label: 'Twitter', noun: 'Twitter', placeholder: 'https://twitter.com/username' },
  { key: 'linkedin', label: 'LinkedIn', noun: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' }
] as const;

type Contact = Partial<Record<(typeof contactFields)[number]['key'], string>>;

interface ContactRowProps {
  label: string;
  noun: string; // As Clerk Writes It
  value?: string;
  placeholder: string;
  onSave: (value: string) => Promise<unknown>;
}

function ContactRow({ label, noun, value = '', placeholder, onSave }: ContactRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);

  const action = `${value ? 'Update' : 'Add'} ${noun}`;

  function handleEdit() {
    setDraft(value);
    setIsEditing(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await onSave(draft.trim())
      .then(() => setIsEditing(false))
      .catch(showError);
    setLoading(false);
  }

  return (
    <div className="flex flex-col gap-2 border-t py-4 md:flex-row md:gap-6">
      <span className="w-44 shrink-0 font-medium md:mt-2">{label}</span>
      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-1 flex-col gap-4 rounded-lg border bg-card px-5 py-4 shadow-xs"
        >
          <span className="font-semibold">{action}</span>
          <Input
            autoFocus
            aria-label={label}
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            className="h-8 md:text-[13px]"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(false)}
              className="text-[13px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading || draft.trim() === value}
              className="text-[13px]"
            >
              Save
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pr-1">
          {value && <span className="truncate pl-2.5">{value}</span>}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEdit}
            className="text-[13px]"
          >
            {!value && <PlusIcon />}
            {action}
          </Button>
        </div>
      )}
    </div>
  );
}

interface AccountContactProps {
  person: Contact;
  onUpdate: (data: Contact) => Promise<unknown>;
}

// Drawn Inside Clerk, with Its Style
export function AccountContact({ person, onUpdate }: AccountContactProps) {
  const { icon, page } = useAccountStore();

  return (
    <>
      {icon && createPortal(<PhoneIcon className="size-4" />, icon)}
      {page &&
        createPortal(
          <section className="text-[13px]/[18px]">
            <h1 className="mb-4 text-[17px]/6 font-semibold">Contact details</h1>
            {contactFields.map(({ key, label, noun, placeholder }) => (
              <ContactRow
                key={key}
                label={label}
                noun={noun}
                value={person[key]}
                placeholder={placeholder}
                onSave={(value) => onUpdate({ [key]: value })}
              />
            ))}
          </section>,
          page
        )}
    </>
  );
}
