"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "./button";
import { NavigationPending } from "./navigation-loading";

export function FormSubmitButton({ pendingLabel, navigation, children, ...props }: ComponentProps<typeof Button> & { pendingLabel?: string; navigation?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <>
      {navigation && <NavigationPending pending={pending} />}
      <Button {...props} type="submit" loading={pending}>{pending && pendingLabel ? pendingLabel : children}</Button>
    </>
  );
}
