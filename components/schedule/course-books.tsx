"use client";
import { useState } from "react";
import { ResourceRow, ResourceSection } from "./resource-section";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { changeCourseBookAction } from "@/lib/schedule/actions";
import type { courseBooks } from "@/db/schema";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";
type Book = typeof courseBooks.$inferSelect;
type Editor = {
  courseId: string;
  semesterId: string;
  seriesCode: string;
  expectedVersion: number;
};
export default function CourseBooks({
  books,
  editor,
}: {
  books: Book[];
  editor?: Editor;
}) {
  const [draft, setDraft] = useState<Book | "new" | null>(null);
  const book = draft === "new" ? null : draft;
  const action = useScheduleAction();
  function edit(value: Book | "new" | null) {
    if (action.pending) return;
    action.setError(null);
    setDraft(value);
  }
  function done() {
    setDraft(null);
  }
  return (
    <ResourceSection
      kind="book"
      count={books.length}
      onAdd={editor ? () => edit("new") : undefined}
    >
      {!draft && <ActionError error={action.error} />}
      {!books.length ? (
        <p className="text-muted-foreground text-sm">No books added yet.</p>
      ) : (
        <ul className="bg-card divide-y rounded-xl border">
          {books.map((row) => (
            <ResourceRow
              key={row.id}
              kind="book"
              title={row.title}
              url={row.url}
              details={
                row.author && (
                  <span className="text-muted-foreground text-xs wrap-anywhere">
                    {row.author}
                  </span>
                )
              }
              controls={
                editor
                  ? {
                      edit: () => edit(row),
                      pending: action.pending,
                      remove: () => {
                        if (window.confirm("Remove this book from the course?"))
                          void action.run(() =>
                            changeCourseBookAction({
                              ...editor,
                              remove: true,
                              id: row.id,
                            }),
                          );
                      },
                    }
                  : undefined
              }
            />
          ))}
        </ul>
      )}
      {editor && (
        <Dialog
          open={!!draft}
          onOpenChange={(value) => {
            if (!value) edit(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{book ? "Edit book" : "Add book"}</DialogTitle>
              <DialogDescription>
                Add a reading reference or link to a shared copy.
              </DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                void action.run(
                  () =>
                    changeCourseBookAction({
                      ...editor,
                      remove: false,
                      id: book?.id,
                      title: String(form.get("title")),
                      author: String(form.get("author")),
                      url: String(form.get("url")),
                    }),
                  done,
                );
              }}
            >
              <Label htmlFor="book-title">Title</Label>
              <Input
                id="book-title"
                name="title"
                required
                maxLength={200}
                defaultValue={book?.title}
              />
              <Label htmlFor="book-author">Author (optional)</Label>
              <Input
                id="book-author"
                name="author"
                maxLength={200}
                defaultValue={book?.author ?? ""}
              />
              <Label htmlFor="book-url">HTTPS link (optional)</Label>
              <Input
                id="book-url"
                name="url"
                type="url"
                maxLength={2048}
                placeholder="https://"
                defaultValue={book?.url ?? ""}
              />
              <ActionError error={action.error} />
              <div className="flex justify-end gap-2">
                <Button disabled={action.pending}>
                  {action.pending ? "Saving…" : "Save book"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </ResourceSection>
  );
}
