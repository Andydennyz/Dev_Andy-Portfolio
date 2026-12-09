import { Authenticated, AuthLoading, usePaginatedQuery, useQuery } from "convex/react";
import { createFileRoute } from "@tanstack/react-router";
import { Inbox, Lock } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { Eyebrow } from "@/components/site/section-heading.tsx";
import { Button } from "@/components/ui/button.tsx";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import MessageRow from "./-components/message-row.tsx";

export const Route = createFileRoute("/inbox/")({
  head: () => ({
    meta: [{ title: "Inbox — Dennis Njoroge" }, { name: "robots", content: "noindex" }],
  }),
  component: InboxPage,
});

function InboxSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-xl" />
      ))}
    </div>
  );
}

function Gate({ title, description, action }: { title: string; description: string; action: React.ReactNode }) {
  return (
    <Empty className="rounded-xl border border-white/10 bg-card/50">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Lock />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{action}</EmptyContent>
    </Empty>
  );
}

function MessageList() {
  const { results, status, loadMore } = usePaginatedQuery(
    api.messages.list,
    {},
    { initialNumItems: 25 },
  );

  if (status === "LoadingFirstPage") return <InboxSkeleton />;

  if (status === "Exhausted" && results.length === 0) {
    return (
      <Empty className="rounded-xl border border-white/10 bg-card/50">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>No messages yet</EmptyTitle>
          <EmptyDescription>
            When someone uses the contact form, their message will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const unread = results.filter((m) => m.read !== true).length;

  return (
    <div className="space-y-3">
      <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
        {results.length} loaded · <span className="text-primary">{unread} unread</span>
      </p>
      {results.map((message) => (
        <MessageRow key={message._id} message={message} />
      ))}
      {status === "CanLoadMore" ? (
        <Button variant="secondary" onClick={() => loadMore(25)} className="w-full">
          Load older messages
        </Button>
      ) : null}
    </div>
  );
}

function OwnerInbox() {
  const allowed = useQuery(api.messages.canViewInbox);
  if (allowed === undefined) return <InboxSkeleton />;
  if (!allowed) {
    return (
      <Gate
        title="This inbox is private"
        description="Only the portfolio owner can read messages. You're signed in with a different account."
        action={<SignInButton variant="secondary" size="sm" />}
      />
    );
  }
  return <MessageList />;
}

function InboxPage() {
  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-4xl px-5 pt-12 pb-24 sm:px-8">
      <div className="space-y-4 pb-10">
        <Eyebrow>~/dennis/inbox</Eyebrow>
        <h1 className="text-5xl font-semibold tracking-tight">Inbox</h1>
        <p className="text-muted-foreground">Messages sent through your contact form.</p>
      </div>

      {!user ? (
        <Gate
          title="Sign in to view messages"
          description="This page is only for the portfolio owner."
          action={<SignInButton size="sm" />}
        />
      ) : (
        <>
          <AuthLoading>
            <InboxSkeleton />
          </AuthLoading>
          <Authenticated>
            <OwnerInbox />
          </Authenticated>
        </>
      )}
    </section>
  );
}
