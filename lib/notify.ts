import { toast } from "sonner";

export const notify = {
  error(message: string) {
    toast.error(message);
  },
  fromError(error: unknown, fallback: string) {
    console.error(error);
    toast.error(fallback);
  },
};
