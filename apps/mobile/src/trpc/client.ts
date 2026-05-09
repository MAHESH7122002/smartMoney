import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@smart-money/api";

export const trpc = createTRPCReact<AppRouter>();

