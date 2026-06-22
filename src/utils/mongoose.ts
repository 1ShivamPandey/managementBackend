export const cleanJson = (_doc: unknown, ret: Record<string, unknown>) => {
  delete ret.__v;
  return ret;
};
