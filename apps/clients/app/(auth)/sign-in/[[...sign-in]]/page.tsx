'use client';

import type { Route } from 'next';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useAuth, useSession, useSignIn } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { AuthDisabled } from '@workspace/auth/components/auth-disabled';
import { AuthEmail } from '@workspace/auth/components/auth-email';
import { AuthHeader } from '@workspace/auth/components/auth-header';
import { signInSchema } from '@workspace/auth/schemas/sign-in';
import type { SignInFormType } from '@workspace/auth/schemas/sign-in';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';

import { env } from '@/env';

const isActive = env.NEXT_PUBLIC_SIGN_IN_ACTIVE;
const redirectPage = env.NEXT_PUBLIC_REDIRECT_PAGE;

const errorMessage = 'An internal error has occurred.';
const successMessage = 'You signed in successfully.';
const checkMessage = 'Please check your credentials.';
const emailMessage = 'A code has been sent to your email.';

export default function SignInPage() {
  const { push } = useRouter();
  const { isSignedIn, orgId, signOut } = useAuth();
  const { signIn, fetchStatus } = useSignIn();
  const { session } = useSession();
  const searchParams = useSearchParams();

  const [emailCode, setEmailCode] = useState('');
  const invitationAttempted = useRef(false);

  const clerkTicket = searchParams.get('__clerk_ticket');
  const clerkStatus = searchParams.get('__clerk_status');

  useEffect(() => {
    if (isSignedIn) push(redirectPage as Route);
    if (session && !orgId) push('/org-selection' as Route);
  }, [isSignedIn, session, orgId, push]);

  useEffect(() => {
    async function checkInvitation() {
      if (!clerkTicket || clerkStatus !== 'sign_in' || !signIn || invitationAttempted.current) return;
      invitationAttempted.current = true;
      if (isSignedIn) await signOut();
      const { error } = await signIn.ticket({ ticket: clerkTicket });
      if (error) {
        toast.error(errorMessage);
        return;
      }
      if (signIn.status === 'complete') {
        await signIn.finalize({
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
    checkInvitation();
  }, [clerkTicket, clerkStatus, signIn, isSignedIn, signOut, push]);

  const isLoading = fetchStatus === 'fetching';

  const signInForm = useForm<SignInFormType>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  // Sign In
  async function handleSubmit(data: SignInFormType) {
    const { error } = await signIn.password({
      emailAddress: data.email,
      password: data.password
    });
    if (error) {
      toast.error(checkMessage);
      return;
    }
    if (signIn.status === 'complete') {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) return;
          const url = decorateUrl(redirectPage);
          toast.success(successMessage);
          push(url as Route);
        }
      });
    } else if (signIn.status === 'needs_client_trust') {
      const emailCodeFactor = signIn.supportedSecondFactors.find((factor) => factor.strategy === 'email_code');
      if (emailCodeFactor) {
        await signIn.mfa
          .sendEmailCode()
          .then(() => toast.info(emailMessage))
          .catch(() => toast.error(errorMessage));
      } else {
        toast.error(errorMessage);
      }
    } else {
      toast.error(errorMessage);
    }
  }

  // Verify Email
  async function handleVerify(e: React.SubmitEvent) {
    e.preventDefault();
    const { error } = await signIn.mfa.verifyEmailCode({ code: emailCode });
    if (error) {
      toast.error(checkMessage);
      return;
    }
    if (signIn.status === 'complete') {
      await signIn.finalize({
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
    signIn.mfa
      .sendEmailCode()
      .then(() => toast.info(emailMessage))
      .catch(() => toast.error(errorMessage));
  }

  // Reset Process
  function handleReset() {
    signIn.reset().catch(() => toast.error(errorMessage));
  }

  // Disabled Card
  if (!isActive) {
    return (
      <AuthDisabled
        title="Access Disabled"
        description="Sign ins are not available at the moment"
      >
        Don&apos;t have an account? <FastLink href={'/sign-up' as Route}>Sign up</FastLink>
      </AuthDisabled>
    );
  }

  // Verify Email
  if (signIn.status === 'needs_client_trust') {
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
              {isLoading ? 'Signing In...' : 'Sign In'}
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

  // Sign In
  return (
    <form onSubmit={signInForm.handleSubmit(handleSubmit)}>
      <FieldGroup>
        <AuthHeader
          title="Welcome Back"
          description="Introduce your credentials to sign in"
        />
        <Controller
          control={signInForm.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                disabled={isLoading}
                placeholder="m@example.com"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={signInForm.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center">
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <span
                  className="ml-auto cursor-pointer text-sm underline-offset-4 select-none hover:underline"
                  onClick={() => toast.info('Contact support to reset your password.')}
                >
                  Forgot your password?
                </span>
              </div>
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
        <Field>
          <Button
            type="submit"
            className="font-semibold"
            disabled={isLoading}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </Button>
        </Field>
        <Field>
          <FieldDescription className="text-center select-none">
            Don&apos;t have an account? <FastLink href={'/sign-up' as Route}>Sign up</FastLink>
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
