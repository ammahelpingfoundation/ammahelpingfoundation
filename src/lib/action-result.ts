export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: string };

export function actionError(error: unknown, fallback: string): ActionResult {
  const message =
    error instanceof Error && error.message ? error.message : fallback;
  return { ok: false, error: message };
}
