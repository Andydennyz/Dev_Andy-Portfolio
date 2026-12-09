import { useState } from "react";
import { useMutation } from "convex/react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import type { Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";

type MessageRowProps = { message: Doc<"messages"> };

export default function MessageRow({ message }: MessageRowProps) {
  const [open, setOpen] = useState(false);
  const setRead = useMutation(api.messages.setRead);
  const remove = useMutation(api.messages.remove);
  const unread = message.read !== true;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && unread) {
      try {
        await setRead({ id: message._id, read: true });
      } catch {
        toast.error("Could not mark the message as read");
      }
    }
  };

  const onToggleRead = async () => {
    try {
      await setRead({ id: message._id, read: unread });
    } catch {
      toast.error("Could not update the message");
    }
  };

  const onDelete = async () => {
    try {
      await remove({ id: message._id });
      toast.success("Message deleted");
    } catch {
      toast.error("Could not delete the message");
    }
  };

  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.topic}`)}`;

  return (
    <article
      className={cn(
        "rounded-xl border bg-card/60 transition-colors",
        unread ? "border-primary/40" : "border-white/10",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-start gap-4 p-5 text-left"
      >
        <span
          className={cn(
            "mt-1.5 size-2 shrink-0 rounded-full",
            unread ? "bg-primary shadow-[0_0_10px_oklch(0.63_0.2_282)]" : "bg-white/15",
          )}
        />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className={cn("truncate", unread ? "font-semibold" : "text-foreground/85")}>
              {message.name}
              <span className="pl-2 font-mono text-xs font-normal text-muted-foreground">
                {message.email}
              </span>
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
            </span>
          </span>
          <span className="block font-mono text-[11px] tracking-[0.15em] text-primary uppercase">
            {message.topic}
          </span>
          <span className={cn("block text-sm text-muted-foreground", !open && "line-clamp-1")}>
            {message.body}
          </span>
        </span>
      </button>

      {open ? (
        <div className="flex flex-wrap gap-2 border-t border-white/10 px-5 py-3">
          <Button size="sm" render={<a href={replyHref} />} nativeButton={false}>
            <Reply /> Reply
          </Button>
          <Button size="sm" variant="secondary" onClick={onToggleRead}>
            {unread ? <MailOpen /> : <Mail />}
            {unread ? "Mark read" : "Mark unread"}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDelete} className="text-destructive hover:text-destructive">
            <Trash2 /> Delete
          </Button>
        </div>
      ) : null}
    </article>
  );
}
