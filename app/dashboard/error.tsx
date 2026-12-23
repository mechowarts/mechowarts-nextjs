"use client";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <Empty role="alert">
      <EmptyHeader>
        <EmptyTitle>Couldn’t load this page</EmptyTitle>
        <EmptyDescription>
          Check your connection and try again. You can still use the menu to
          open another page.
        </EmptyDescription>
      </EmptyHeader>
      <Button onClick={reset}>Try again</Button>
    </Empty>
  );
}
