export type ActionOk<T extends object = object> = { success: true } & T;
export type ActionErr = { success: false; error: string };
export type ActionResult<T extends object = object> = ActionOk<T> | ActionErr;

export function actionError(error: string): ActionErr {
  return { success: false, error };
}

export function actionOk(): ActionOk;
export function actionOk<T extends object>(data: T): ActionOk<T>;
export function actionOk<T extends object>(data?: T): ActionOk<T> {
  return { success: true, ...(data ?? ({} as T)) };
}

export function unwrapAction<T extends object>(
  result: ActionResult<T>,
): T {
  if (result.success === false) {
    throw new Error(result.error);
  }
  const { success, ...data } = result;
  void success;
  return data as T;
}
