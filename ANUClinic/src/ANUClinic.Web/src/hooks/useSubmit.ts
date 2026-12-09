import { useState } from "react";
import { ApiError } from "@/lib/api";

/**
 * Shared loading/error handling for the account forms.
 * `onError` can inspect an ApiError first; return true to skip showing its messages.
 */
export function useSubmit() {
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function submit(action: () => Promise<void>, onError?: (err: ApiError) => boolean | void) {
    setErrors([]);
    setLoading(true);
    try {
      await action();
    } catch (err) {
      if (err instanceof ApiError) {
        if (!onError?.(err)) setErrors(err.messages);
      } else {
        setErrors(["Something went wrong."]);
      }
    } finally {
      setLoading(false);
    }
  }

  return { errors, setErrors, loading, submit };
}
