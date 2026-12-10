import { usePaginatedQuery } from "convex/react";
import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bell, Inbox } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Button } from "@/components/ui/button.tsx";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { cn } from "@/lib/utils.ts";

const PREVIEW_SIZE = 5;

export default function MessageNotifications() {
  const { results, status } = usePaginatedQuery(
    api.messages.list,
    {},
    { initialNumItems: PREVIEW_SIZE },
  );
  const messages = results.slice(0, PREVIEW_SIZE);
  const unreadCount = messages.filter((message) => message.read !== true).length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={
              unreadCount > 0
                ? `Messages, ${unreadCount} unread in latest ${PREVIEW_SIZE}`
                : "Messages"
            }
          />
        }
      >
        <Bell />
        <span>Messages</span>
        {unreadCount > 0 ? (
          <span className="min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center font-mono text-[10px] leading-none text-primary-foreground">
            {unreadCount}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(90vw,24rem)] gap-0 overflow-hidden border border-white/10 bg-card p-0"
      >
        <PopoverHeader className="border-b border-white/10 px-4 py-3">
          <PopoverTitle className="flex items-center justify-between">
            <span>Recent messages</span>
            {unreadCount > 0 ? (
              <span className="font-mono text-xs text-primary">
                {unreadCount} unread · latest {PREVIEW_SIZE}
              </span>
            ) : null}
          </PopoverTitle>
          <PopoverDescription>
            Latest messages sent through your contact form.
          </PopoverDescription>
        </PopoverHeader>

        <div className="max-h-96 overflow-y-auto">
          {status === "LoadingFirstPage" ? (
            <div className="space-y-2 p-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
              <Inbox className="size-5 text-muted-foreground" />
              <p className="text-sm font-medium">No messages yet</p>
              <p className="text-xs text-muted-foreground">
                New contact form messages will appear here.
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const unread = message.read !== true;
              return (
                <Link
                  key={message._id}
                  to="/inbox"
                  aria-label={`${unread ? "Unread" : "Read"} message from ${message.name}: ${message.topic}`}
                  className="flex gap-3 border-b border-white/5 px-4 py-3 transition-colors last:border-b-0 hover:bg-white/5"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      unread ? "bg-primary" : "bg-white/15",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm font-medium">
                        {message.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(message.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {message.email}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] tracking-wider text-primary uppercase">
                      {message.topic}
                    </span>
                    <span className="mt-1 block line-clamp-2 text-xs text-muted-foreground">
                      {message.body}
                    </span>
                  </span>
                </Link>
              );
            })
          )}
        </div>

        <Link
          to="/inbox"
          className="block border-t border-white/10 px-4 py-3 text-center text-xs font-medium text-primary transition-colors hover:bg-white/5"
        >
          View all messages
        </Link>
      </PopoverContent>
    </Popover>
  );
}
