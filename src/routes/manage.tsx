import {
  Authenticated,
  AuthLoading,
  useAction,
  useMutation,
  useQuery,
} from "convex/react";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api.js";
import type { FunctionArgs, FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel.js";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import { education, experience } from "@/lib/experience.ts";
import { projects } from "@/lib/projects.ts";
import { profile, stats } from "@/lib/profile.ts";
import { heroSignals, interests, skillDomains, strengths } from "@/lib/skills.ts";
import {
  ExistingArticleEditor,
  ExistingProjectEditor,
  ExperienceEditor,
  NewArticleEditor,
  NewProjectEditor,
  ProfileEditor,
  SkillsEditor,
  toProjectInput,
} from "./manage/-components/content-editors.tsx";
import MessageNotifications from "./manage/-components/message-notifications.tsx";

export const Route = createFileRoute("/manage")({
  head: () => ({
    meta: [
      { title: "Content Manager — Dennis Njoroge" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ContentManagerPage,
});

type ManagerContent = NonNullable<
  FunctionReturnType<typeof api.content.getManagerContent>
>;

function Gate({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <Card className="border-white/10 bg-card/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="size-4 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{action}</CardContent>
    </Card>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

function ManagerWorkspace({ content }: { content: ManagerContent }) {
  const saveSettings = useMutation(api.content.saveSettings);
  const saveProject = useMutation(api.content.saveProject);
  const publishAndroidRelease = useMutation(api.content.publishAndroidRelease);
  const syncLatestAndroidRelease = useAction(
    api.content.syncLatestAndroidRelease,
  );
  const deleteProject = useMutation(api.content.deleteProject);
  const saveExperience = useMutation(api.content.saveExperience);
  const saveSkillDomains = useMutation(api.content.saveSkillDomains);
  const saveArticle = useMutation(api.articles.saveArticle);
  const deleteArticle = useMutation(api.articles.deleteArticle);
  const generateUploadUrl = useMutation(api.content.generateUploadUrl);
  const articles = useQuery(api.articles.getManagerArticles, {});

  async function uploadImage(
    id: Id<"projects">,
    file: File,
    alt: string,
    caption: string,
  ) {
    const uploadUrl = await generateUploadUrl({});
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!response.ok) throw new Error("Image upload failed. Try again.");
    const result: unknown = await response.json();
    if (
      typeof result !== "object" ||
      result === null ||
      !("storageId" in result) ||
      typeof result.storageId !== "string"
    ) {
      throw new Error("Image upload returned an invalid storage ID.");
    }

    const project = content.projects.find((item) => item._id === id);
    if (!project) throw new Error("This project no longer exists. Refresh and try again.");
    const {
      _id: _ignoredId,
      androidRelease: _ignoredAndroidRelease,
      ...existing
    } = project;
    const images = [
      ...existing.images.map((image) =>
        image.type === "storage"
          ? {
              type: "storage" as const,
              storageId: image.storageId,
              alt: image.alt,
              caption: image.caption,
            }
          : image,
      ),
      {
        type: "storage" as const,
        storageId: result.storageId as Id<"_storage">,
        alt,
        caption,
      },
    ];
    await saveProject({ id, project: { ...existing, images } });
  }

  async function uploadAndroidRelease(
    id: Id<"projects">,
    file: File,
    versionCode: number,
    versionName: string,
    releaseNotes: string,
  ) {
    const uploadUrl = await generateUploadUrl({});
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": "application/vnd.android.package-archive" },
      body: file,
    });
    if (!response.ok) throw new Error("APK upload failed. Try again.");
    const result: unknown = await response.json();
    if (
      typeof result !== "object" ||
      result === null ||
      !("storageId" in result) ||
      typeof result.storageId !== "string"
    ) {
      throw new Error("APK upload returned an invalid storage ID.");
    }

    await publishAndroidRelease({
      id,
      release: {
        storageId: result.storageId as Id<"_storage">,
        versionCode,
        versionName,
        releaseNotes,
      },
    });
  }

  async function syncGitHubAndroidRelease() {
    const release = await syncLatestAndroidRelease({});
    toast.success(
      `Published ${release.versionName} (version code ${release.versionCode}) from GitHub.`,
    );
  }

  async function removeProject(id: Id<"projects">) {
    if (!window.confirm("Delete this project from your portfolio?")) return;
    await deleteProject({ id });
    toast.success("Project deleted and unpublished");
  }

  async function removeArticle(id: Id<"articles">) {
    if (!window.confirm("Delete this article? This cannot be undone.")) return;
    await deleteArticle({ id });
    toast.success("Article deleted");
  }

  return (
    <Tabs defaultValue="projects" className="gap-6">
      <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-5">
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="writing">Writing</TabsTrigger>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="experience">Experience</TabsTrigger>
        <TabsTrigger value="skills">Skills</TabsTrigger>
      </TabsList>

      <TabsContent value="projects" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Projects</h2>
            <p className="text-sm text-muted-foreground">
              {content.projects.filter((project) => project.visibility === "public").length} public · {content.projects.length} total
            </p>
          </div>
        </div>
        <NewProjectEditor
          key={content.projects.length}
          onSave={async (value) => {
            await saveProject({
              project: toProjectInput({ ...value, order: content.projects.length }),
            });
          }}
        />
        {content.projects.map((project) => (
          <ExistingProjectEditor
            key={project._id}
            project={project}
            onSave={(value) => saveProject({ id: project._id, project: toProjectInput(value) })}
            onDelete={() => removeProject(project._id)}
            onUpload={(file, alt, caption) => uploadImage(project._id, file, alt, caption)}
            onUploadAndroidRelease={(file, versionCode, versionName, releaseNotes) =>
              uploadAndroidRelease(
                project._id,
                file,
                versionCode,
                versionName,
                releaseNotes,
              )
            }
            onSyncGitHubRelease={
              project.slug === "mediadock"
                ? syncGitHubAndroidRelease
                : undefined
            }
          />
        ))}
      </TabsContent>

      <TabsContent value="writing" className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold">Technical writing</h2>
          <p className="text-sm text-muted-foreground">
            {articles?.filter((article) => article.visibility === "public").length ?? 0} public · {articles?.length ?? 0} total
          </p>
        </div>
        <NewArticleEditor
          onSave={(article) => saveArticle({ article })}
        />
        {articles === undefined ? (
          <PageSkeleton />
        ) : (
          articles.map((article) => (
            <ExistingArticleEditor
              key={article._id}
              article={article}
              onSave={(draft) => saveArticle({ id: article._id, article: draft })}
              onDelete={() => removeArticle(article._id)}
            />
          ))
        )}
      </TabsContent>

      <TabsContent value="profile">
        <ProfileEditor
          key={JSON.stringify(content.settings)}
          settings={content.settings}
          onSave={(settings) => saveSettings({ settings })}
        />
      </TabsContent>

      <TabsContent value="experience">
        <ExperienceEditor
          key={JSON.stringify(content.experience)}
          experience={content.experience}
          onSave={(items) => saveExperience({ experience: items })}
        />
      </TabsContent>

      <TabsContent value="skills">
        <SkillsEditor
          key={JSON.stringify(content.skillDomains)}
          skillDomains={content.skillDomains}
          onSave={(items) => saveSkillDomains({ skillDomains: items })}
        />
      </TabsContent>
    </Tabs>
  );
}

function OwnerManager() {
  const allowed = useQuery(api.messages.canViewInbox);
  const content = useQuery(api.content.getManagerContent, allowed ? {} : "skip");
  const initializeContent = useMutation(api.content.initialize);
  const { user } = useAuth();

  async function importContent() {
    await initializeContent(initialContent());
  }

  if (allowed === undefined) return <PageSkeleton />;
  if (!allowed) {
    return (
      <Gate
        title="Content manager is private"
        description="Only the portfolio owner can manage published content."
        action={<SignInButton variant="secondary" size="sm" />}
      />
    );
  }
  const toolbar = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Signed in as {user?.email ?? "portfolio owner"} · visibility controls what is public
      </p>
      <MessageNotifications />
    </div>
  );
  if (content === undefined) return <>{toolbar}<PageSkeleton /></>;
  if (content === null) {
    return (
      <>
        {toolbar}
        <Card className="border-white/10 bg-card/60">
          <CardHeader>
            <CardTitle>Import your current portfolio content</CardTitle>
            <CardDescription>
              This copies the existing projects, profile, experience and skills into Convex. It only runs once; after that, edits publish immediately.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InitializeButton onInitialize={importContent} />
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      {toolbar}
      <ManagerWorkspace content={content} />
    </>
  );
}

function InitializeButton({ onInitialize }: { onInitialize: () => Promise<unknown> }) {
  const [busy, setBusy] = useState(false);
  async function initialize() {
    setBusy(true);
    try {
      await onInitialize();
      toast.success("Current portfolio content imported and published");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not initialize content.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button onClick={() => void initialize()} disabled={busy}>
      <ArrowUpRight />
      {busy ? "Importing…" : "Import current content"}
    </Button>
  );
}

function initialContent(): FunctionArgs<typeof api.content.initialize> {
  return {
    settings: {
      profile: { ...profile, roles: [...profile.roles], languages: [...profile.languages] },
      stats: stats.map((stat) => ({ ...stat })),
      education: { ...education },
      heroSignals: heroSignals.map((signal) => ({ ...signal })),
      interests: [...interests],
      strengths: [...strengths],
    },
    projects: projects.map((project, order) => ({
      ...project,
      visibility: project.visibility ?? "public",
      order,
      images: project.images.map((image) => ({
        type: "url" as const,
        url: image.src,
        alt: image.alt,
        caption: image.caption,
      })),
    })),
    experience: experience.map((item) => ({
      ...item,
      tracks: item.tracks.map((track) => ({ ...track, points: [...track.points] })),
    })),
    skillDomains: skillDomains.map((domain) => ({
      ...domain,
      tools: [...domain.tools],
      signals: domain.signals.map((signal) => ({ ...signal })),
    })),
  };
}

function ContentManagerPage() {
  const { user } = useAuth();
  return (
    <section className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8">
      <div className="space-y-4 pb-10">
        <p className="font-mono text-xs tracking-[0.2em] text-primary">~/dennis/content</p>
        <h1 className="text-5xl font-semibold tracking-tight">Content manager</h1>
        <p className="max-w-2xl text-muted-foreground">
          Manage projects, technical articles, and portfolio details shown on the public site.
        </p>
      </div>
      {!user ? (
        <Gate
          title="Sign in to manage content"
          description="This workspace is only available to the portfolio owner."
          action={<SignInButton size="sm" />}
        />
      ) : (
        <>
          <AuthLoading>
            <PageSkeleton />
          </AuthLoading>
          <Authenticated>
            <OwnerManager />
          </Authenticated>
        </>
      )}
    </section>
  );
}
