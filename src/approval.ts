/** Reject ambiguous prompts rather than asking for approval of a truncated action. */
export function approvalText(params: object, hasUI: boolean, terminal: boolean, signal?: AbortSignal): string {
  signal?.throwIfAborted();
  const request = JSON.stringify(params);
  if (!hasUI || !terminal || request.length > 4096 || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(request)) {
    throw new Error('Web research requires a short, readable request in an interactive session.');
  }
  return request;
}

export function requireApproval(approved: boolean, signal?: AbortSignal): void {
  signal?.throwIfAborted();
  if (!approved) throw new Error('Web research was not approved.');
}
