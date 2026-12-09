export class ApiError extends Error {
  status: number;
  errors: string[];

  constructor(status: number, message: string, errors: string[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }

  get messages(): string[] {
    return this.errors.length ? this.errors : [this.message];
  }
}

type Problem = {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
};

export async function api<T = void>(
  url: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(`/api${url}`, {
    method: options.method ?? "GET",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    let problem: Problem | null = null;
    try {
      problem = await res.json();
    } catch {
      // response had no JSON body  
      console.error("Failed to parse error response as JSON.");
    }
    const errors = problem?.errors ? Object.values(problem.errors).flat() : [];
    throw new ApiError(
      res.status,
      problem?.detail ?? problem?.title ?? "Something went wrong.",
      errors
    );
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}