import type { Interaction, UseEveAgentReturn } from 'eve/react';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireSubmit, QuestionnaireTitle } from '@workspace/ui/components/questionnaire';

type Answer = { optionId: string } | { text: string };

interface RequestProps {
  request: Interaction['request'];
  disabled: boolean;
  preview?: React.ReactNode; // What the Approval Changes
  onAnswer: (answer: Answer) => void;
}

// Option or Written Answer
function RequestQuestion({ request, disabled, onAnswer }: RequestProps) {
  const options = request.options ?? [];

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const answer = String(new FormData(e.currentTarget).get('answer') ?? '').trim();
    if (!answer) return;
    onAnswer(options.some((option) => option.id === answer) ? { optionId: answer } : { text: answer });
  }

  return (
    <fieldset disabled={disabled}>
      <Questionnaire
        defaultItem="answer"
        items={[{ name: 'answer', required: true, choices: options.map((option) => ({ value: option.id })) }]}
        onSubmit={handleSubmit}
      >
        <QuestionnaireItem
          name="answer"
          required
        >
          <QuestionnaireTitle className="text-sm">{request.prompt}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {options.map((option) => (
              <QuestionnaireChoice
                key={option.id}
                value={option.id}
              >
                {option.label}
                {option.description && <QuestionnaireChoiceDescription>{option.description}</QuestionnaireChoiceDescription>}
              </QuestionnaireChoice>
            ))}
            {(request.allowFreeform || options.length === 0) && (
              <QuestionnaireInput
                aria-label="Answer"
                placeholder="Write an answer..."
              />
            )}
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnaireSubmit size="sm">Answer</QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </fieldset>
  );
}

// Approvals and Sign Ins
function RequestConfirm({ request, disabled, preview, onAnswer }: RequestProps) {
  const url = request.signIn?.url ?? request.link?.url;

  return (
    <div className="flex flex-col gap-3 text-sm">
      {request.title && <p className="font-medium">{request.title}</p>}
      <p className="whitespace-pre-line">{request.signIn?.instructions ?? (preview ? request.prompt.split('\n')[0] : request.prompt)}</p>
      {request.signIn?.userCode && <p className="font-mono font-medium">{request.signIn.userCode}</p>}
      {preview}
      <div className="flex gap-2">
        {url && (
          <Button
            size="sm"
            asChild
          >
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {request.link?.label ?? 'Sign In'}
            </a>
          </Button>
        )}
        {request.options?.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={option.style === 'primary' ? 'default' : 'outline'}
            disabled={disabled}
            onClick={() => onAnswer({ optionId: option.id })}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

interface AgentsRequestProps {
  agent: UseEveAgentReturn;
  interaction: Interaction;
  preview?: React.ReactNode;
}

export function AgentsRequest({ agent, interaction, preview }: AgentsRequestProps) {
  const { interactionId, request, answer } = interaction;

  const Request = request.kind === 'question' ? RequestQuestion : RequestConfirm;

  function handleAnswer(answer: Answer) {
    agent.respond([{ interactionId, ...answer }]).catch(showError);
  }

  return (
    <Request
      request={request}
      disabled={!!answer || agent.status === 'resuming'}
      preview={preview}
      onAnswer={handleAnswer}
    />
  );
}
