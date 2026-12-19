"use client";

/**
 * Studio canvas UI lives in the Fabric-backed infinity store.
 * Re-export so domain imports can use `@/store/studio`.
 */
export { useInfinityStore as useStudioStore } from "@/store/useInfinityStore";
export { useInfinityStore } from "@/store/useInfinityStore";
