import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "./actions";

/**
 * useActionState without React's automatic form reset, so long forms keep what
 * the user typed when the server returns validation errors. The submit button's
 * name/value (e.g. intent=submit) is included in the FormData.
 */
export function useFormAction(action: (prev: FormState, formData: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState(action, { ok: false });
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(formData));
  }
  return [state, onSubmit, pending] as const;
}
