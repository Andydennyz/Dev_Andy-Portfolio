import { Authenticated, AuthLoading, useMutation, useQuery } from "convex/react";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, Lock, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api.js";
import type { FunctionArgs, FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel.js";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Input } from "@/components/ui/input.tsx";
import { SignInButton } from "@/components/ui/signin.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { useAuth } from "@/hooks/use-auth.ts";
import { education, experience } from "@/lib/experience.ts";
import { projects } from "@/lib/projects.ts";
import { profile, stats } from "@/lib/profile.ts";
import { heroSignals, interests, skillDomains, strengths } from "@/lib/skills.ts";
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
type ManagerProject = ManagerContent["projects"][number];
type ProjectDraft = Omit<ManagerProject, "_id">;

const EMPTY_PROJECT: ProjectDraft = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  category: "software",
  status: "in-development",
  featured: false,
  year: new Date().getFullYear(),
  technologies: [],
  highlights: [],
  codename: "",
  images: [],
  links: [],
  order: 0,
};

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

function JsonEditor<T>({
  title,
  description,
  value,
  onSave,
}: {
  title: string;
  description: string;
  value: T;
  onSave: (value: T) => Promise<unknown>;
}) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    let parsed: T;
    try {
      parsed = JSON.parse(text) as T;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The JSON is invalid.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave(parsed);
      toast.success(`${title} saved and published`);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not save this content.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-white/10 bg-card/60">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          aria-label={`${title} JSON`}
          className="min-h-80 resize-y font-mono text-xs leading-relaxed"
        />
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button onClick={() => void save()} disabled={saving}>
          <Save />
          {saving ? "Saving…" : "Save and publish"}
        </Button>
      </CardContent>
    </Card>
  );
}

function toProjectInput(project: ProjectDraft) {
  return {
    ...project,
    images: project.images.map((image) =>
      image.type === "storage"
        ? {
            type: "storage" as const,
            storageId: image.storageId,
            alt: image.alt,
            caption: image.caption,
          }
        : {
            type: "url" as const,
            url: image.url,
            alt: image.alt,
            caption: image.caption,
          },
    ),
  };
}

function ProjectEditor({
  project,
  onSave,
  onDelete,
  onUpload,
}: {
  project: ManagerProject;
  onSave: (id: Id<"projects">, project: ProjectDraft) => Promise<unknown>;
  onDelete: (id: Id<"projects">) => Promise<unknown>;
  onUpload: (id: Id<"projects">, file: File, alt: string, caption: string) => Promise<void>;
}) {
  const { _id, ...draft } = project;
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }
    if (!alt.trim()) {
      toast.error("Add descriptive alt text before uploading an image.");
      return;
    }
    setUploading(true);
    try {
      await onUpload(_id, file, alt, caption);
      setAlt("");
      setCaption("");
      toast.success("Project image uploaded and published");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not upload this image.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-white/10 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{project.name}</h3>
          <p className="font-mono text-xs text-muted-foreground">/{project.slug}</p>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => void onDelete(_id)}
          aria-label={`Delete ${project.name}`}
        >
          <Trash2 /> Delete
        </Button>
      </div>

      <JsonEditor<ProjectDraft>
        key={JSON.stringify(draft)}
        title="Project details"
        description="Edit every project field. Images use type=url with a URL or type=storage with a Convex storageId."
        value={draft}
        onSave={(value) => onSave(_id, value)}
      />

      <div className="space-y-3 rounded-lg border border-dashed border-white/15 p-4">
        <p className="text-sm font-medium">Upload image to Convex storage</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input value={alt} onChange={(event) => setAlt(event.target.value)} placeholder="Image description (alt text)" />
          <Input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Gallery caption" />
        </div>
        <Input
          type="file"
          accept="image/*"
          disabled={uploading}
          aria-label={`Upload image for ${project.name}`}
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
        />
        <div className="flex flex-wrap gap-3">
          {project.images.map((image, index) => (
            <div key={`${image.type}-${index}`} className="flex items-center gap-2 text-xs text-muted-foreground">
              {image.type === "storage" && image.previewUrl ? (
                <img src={image.previewUrl} alt={image.alt} className="size-10 rounded object-cover" />
              ) : null}
              <span>{image.caption || image.alt}</span>
            </div>
          ))}
        </div>
        {uploading ? <p className="text-xs text-muted-foreground">Uploading…</p> : null}
      </div>
    </div>
  );
}

function ManagerWorkspace({ content }: { content: ManagerContent }) {
  const saveSettings = useMutation(api.content.saveSettings);
  const saveProject = useMutation(api.content.saveProject);
  const deleteProject = useMutation(api.content.deleteProject);
  const saveExperience = useMutation(api.content.saveExperience);
  const saveSkillDomains = useMutation(api.content.saveSkillDomains);
  const generateUploadUrl = useMutation(api.content.generateUploadUrl);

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
    const { _id: _ignoredId, ...existing } = project;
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

  async function removeProject(id: Id<"projects">) {
    if (!window.confirm("Delete this project from your portfolio?")) return;
    try {
      await deleteProject({ id });
      toast.success("Project deleted and unpublished");
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "Could not delete the project.");
    }
  }

  return (
    <Tabs defaultValue="projects" className="gap-6">
      <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-4">
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="experience">Experience</TabsTrigger>
        <TabsTrigger value="skills">Skills</TabsTrigger>
      </TabsList>

      <TabsContent value="projects" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Projects</h2>
            <p className="text-sm text-muted-foreground">{content.projects.length} published</p>
          </div>
        </div>
        <JsonEditor<ProjectDraft>
          key={content.projects.length}
          title="Add a project"
          description="Create a project with a lowercase, hyphenated slug and its details. You can upload images after creating it."
          value={EMPTY_PROJECT}
          onSave={async (value) => {
            await saveProject({
              project: toProjectInput({ ...value, order: content.projects.length }),
            });
          }}
        />
        {content.projects.map((project) => (
          <ProjectEditor
            key={project._id}
            project={project}
            onSave={(id, value) => saveProject({ id, project: toProjectInput(value) })}
            onDelete={removeProject}
            onUpload={uploadImage}
          />
        ))}
      </TabsContent>

      <TabsContent value="profile">
        <JsonEditor
          key={JSON.stringify(content.settings)}
          title="Profile and education"
          description="Contact details, public biography, statistics, hero signals, interests, strengths and education."
          value={content.settings}
          onSave={(settings) => saveSettings({ settings })}
        />
      </TabsContent>

      <TabsContent value="experience">
        <JsonEditor
          key={JSON.stringify(content.experience)}
          title="Experience"
          description="Edit your work history and contribution tracks. Changes publish immediately."
          value={content.experience}
          onSave={(items) => saveExperience({ experience: items })}
        />
      </TabsContent>

      <TabsContent value="skills">
        <JsonEditor
          key={JSON.stringify(content.skillDomains)}
          title="Skills"
          description="Edit skill domains, proficiency signals and tool lists."
          value={content.skillDomains}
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
        Signed in as {user?.email ?? "portfolio owner"} · saves publish immediately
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
          Manage the projects and portfolio details shown on the public site.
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
