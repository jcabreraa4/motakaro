'use client';

import type { Route } from 'next';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useAuth, useSession, useSignUp } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { AuthDisabled } from '@workspace/auth/components/auth-disabled';
import { AuthEmail } from '@workspace/auth/components/auth-email';
import { AuthHeader } from '@workspace/auth/components/auth-header';
import { signUpSchema } from '@workspace/auth/schemas/sign-up';
import type { SignUpFormType } from '@workspace/auth/schemas/sign-up';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';

import { env } from '@/env';

const isActive = env.NEXT_PUBLIC_SIGN_UP_ACTIVE;
const redirectPage = env.NEXT_PUBLIC_REDIRECT_PAGE;

const errorMessage = 'An internal error has occurred.';
const successMessage = 'You signed up successfully.';
const checkMessage = 'Please check your credentials.';
const emailMessage = 'A code has been sent to your email.';

export default function SignInPage() {
  const { push } = useRouter();
  const { isSignedIn, orgId } = useAuth();
  const { signUp, fetchStatus } = useSignUp();
  const { session } = useSession();
  const searchParams = useSearchParams();

  const [emailCode, setEmailCode] = useState('');

  const clerkTicket = searchParams.get('__clerk_ticket');
  const clerkStatus = searchParams.get('__clerk_status');

  useEffect(() => {
    if (isSignedIn) push(redirectPage as Route);
    if (session && !orgId) push('/org-selection' as Route);
  }, [isSignedIn, session, orgId, push]);

  const isLoading = fetchStatus === 'fetching';

  const signUpForm = useForm<SignUpFormType>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      surname: '',
      password: '',
      confirm: ''
    }
  });

  // Sign Up
  async function handleSubmit(data: SignUpFormType) {
    const { error } = await signUp.create({
      strategy: 'ticket',
      ticket: clerkTicket!,
      firstName: data.name,
      lastName: data.surname,
      password: data.password
    });
    if (error) {
      toast.error(errorMessage);
      return;
    }
    if (signUp.status === 'complete') {
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl(redirectPage);
          toast.success(successMessage);
          push(url as Route);
        }
      });
    } else if (signUp.status === 'missing_requirements') {
      if (signUp.unverifiedFields.includes('email_address')) {
        const { error: emailError } = await signUp.verifications.sendEmailCode();
        if (emailError) {
          toast.error(errorMessage);
        } else {
          toast.info(emailMessage);
        }
      }
    } else {
      toast.error(errorMessage);
    }
  }

  // Verify Email
  async function handleVerify(e: React.SubmitEvent) {
    e.preventDefault();
    const { error } = await signUp.verifications.verifyEmailCode({ code: emailCode });
    if (error) {
      toast.error(checkMessage);
      return;
    }
    if (signUp.status === 'complete') {
      await signUp.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl(redirectPage);
          toast.success(successMessage);
          push(url as Route);
        }
      });
    } else {
      toast.error(errorMessage);
    }
  }

  // Resend Email
  function handleEmail() {
    signUp.verifications
      .sendEmailCode()
      .then(() => toast.info(emailMessage))
      .catch(() => toast.error(errorMessage));
  }

  // Reset Process
  function handleReset() {
    signUp.reset().catch(() => toast.error(errorMessage));
  }

  // Disabled Card
  if (!isActive) {
    return (
      <AuthDisabled
        title="Access Disabled"
        description="Sign ups are not available at the moment"
      >
        Already have an account? <FastLink href={'/sign-in' as Route}>Sign in</FastLink>
      </AuthDisabled>
    );
  }

  // No Invitation
  if (!clerkTicket || !clerkStatus) {
    return (
      <AuthDisabled
        title="Access Restricted"
        description="Sign ups are only available with an invitation"
      >
        Already have an account? <FastLink href={'/sign-in' as Route}>Sign in</FastLink>
      </AuthDisabled>
    );
  }

  // Verify Email
  if (signUp.status === 'missing_requirements' && signUp.unverifiedFields.includes('email_address') && signUp.missingFields.length === 0) {
    return (
      <form onSubmit={handleVerify}>
        <FieldGroup>
          <AuthHeader
            title="Verify your Email"
            description="Introduce the code sent to your email address"
          />
          <AuthEmail
            value={emailCode}
            onChange={setEmailCode}
            onResend={handleEmail}
          />
          <Field>
            <Button
              type="submit"
              className="font-semibold"
              disabled={isLoading}
            >
              {isLoading ? 'Signing Up...' : 'Sign Up'}
            </Button>
          </Field>
          <Field>
            <FieldDescription className="text-center select-none">
              Did something go wrong?{' '}
              <span
                className="cursor-pointer underline underline-offset-4 hover:text-black dark:hover:text-white"
                onClick={handleReset}
              >
                Start over
              </span>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    );
  }

  // Sign Up
  return (
    <form onSubmit={signUpForm.handleSubmit(handleSubmit)}>
      <FieldGroup>
        <AuthHeader
          title="Create an Account"
          description="Introduce your credentials to sign up"
        />
        <div className="flex gap-3">
          <Controller
            control={signUpForm.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="name">First Name</FieldLabel>
                <Input
                  {...field}
                  id="name"
                  type="text"
                  disabled={isLoading}
                  placeholder="John"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={signUpForm.control}
            name="surname"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="surname">Last Name</FieldLabel>
                <Input
                  {...field}
                  id="surname"
                  type="text"
                  disabled={isLoading}
                  placeholder="Doe"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>
        <Controller
          control={signUpForm.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                {...field}
                id="password"
                type="password"
                disabled={isLoading}
                placeholder="••••••••••"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={signUpForm.control}
          name="confirm"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="confirm">Confirm Password</FieldLabel>
              <Input
                {...field}
                id="confirm"
                type="password"
                disabled={isLoading}
                placeholder="••••••••••"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button
            type="submit"
            className="font-semibold"
            disabled={isLoading}
          >
            {isLoading ? 'Signing Up...' : 'Sign Up'}
          </Button>
        </Field>
        <Field>
          <FieldDescription className="text-center select-none">
            Already have an account? <FastLink href={'/sign-in' as Route}>Sign in</FastLink>
          </FieldDescription>
        </Field>
      </FieldGroup>
      <div
        id="clerk-captcha"
        className="hidden"
      />
    </form>
  );
}
