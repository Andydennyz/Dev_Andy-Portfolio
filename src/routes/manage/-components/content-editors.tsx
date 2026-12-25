import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@/convex/_generated/dataModel.js";
import { api } from "@/convex/_generated/api.js";
import { Button } from "@/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import ProjectShareActions from "@/components/projects/project-share-actions.tsx";
import MarkdownContent from "@/components/writing/markdown-content.tsx";

type ManagerContent = NonNullable<
  FunctionReturnType<typeof api.content.getManagerContent>
>;
type ManagerArticle = FunctionReturnType<
  typeof api.articles.getManagerArticles
>[number];
export type ArticleDraft = Omit<
  ManagerArticle,
  "_id" | "createdAt" | "updatedAt" | "publishedAt"
>;
type ManagerProject = ManagerContent["projects"][number];
export type ProjectDraft = Omit<ManagerProject, "_id">;
type Settings = ManagerContent["settings"];
type ExperienceItem = ManagerContent["experience"][number];
type SkillDomain = ManagerContent["skillDomains"][number];
type ProjectImage = ManagerProject["images"][number];

export const EMPTY_PROJECT: ProjectDraft = {
  slug: "",
  socialImage: "",
  visibility: "public",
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
  androidRelease: undefined,
  order: 0,
};

export const EMPTY_ARTICLE: ArticleDraft = {
  slug: "",
  title: "",
  excerpt: "",
  bodyMarkdown: "",
  tags: [],
  visibility: "draft",
};

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
      {hint ? (
        <span className="text-xs font-normal text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-white/10 pb-3">
      <h3 className="font-semibold">{title}</h3>
      {description ? (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

function SaveActions<T>({
  title,
  value,
  onSave,
}: {
  title: string;
  value: T;
  onSave: (value: T) => Promise<unknown>;
}) {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await onSave(value);
      toast.success(`${title} saved and published`);
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : `Could not save ${title.toLowerCase()}.`,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Button onClick={() => void save()} disabled={saving}>
      <Save />
      {saving ? "Saving…" : "Save and publish"}
    </Button>
  );
}

function TextListEditor({
  label,
  value,
  onChange,
  placeholder,
  hint = "Enter one item per line.",
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  const [text, setText] = useState(() => value.join("\n"));
  const lastEmitted = useRef(value);
  useEffect(() => {
    if (value !== lastEmitted.current) {
      setText(value.join("\n"));
      lastEmitted.current = value;
    }
  }, [value]);
  return (
    <Field label={label} hint={hint}>
      <Textarea
        value={text}
        onChange={(event) => {
          const nextText = event.target.value;
          const nextValue = nextText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
          setText(nextText);
          lastEmitted.current = nextValue;
          onChange(nextValue);
        }}
        placeholder={placeholder}
        className="min-h-24 resize-y"
      />
    </Field>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <Field label={label}>
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </Field>
  );
}

function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-9 items-center gap-2 text-sm font-medium">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-primary"
      />
      {label}
    </label>
  );
}

function EditorCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="border-white/10 bg-card/60">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="space-y-6">{children}</CardContent>
    </Card>
  );
}

function ProjectForm({
  initialValue,
  title,
  description,
  onSave,
  onDelete,
  onUpload,
  onUploadAndroidRelease,
  onSyncGitHubRelease,
}: {
  initialValue: ProjectDraft;
  title: string;
  description: string;
  onSave: (value: ProjectDraft) => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
  onUpload?: (file: File, alt: string, caption: string) => Promise<void>;
  onUploadAndroidRelease?: (
    file: File,
    versionCode: number,
    versionName: string,
    releaseNotes: string,
  ) => Promise<void>;
  onSyncGitHubRelease?: () => Promise<void>;
}) {
  const [project, setProject] = useState(initialValue);
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [releaseVersionCode, setReleaseVersionCode] = useState(
    (initialValue.androidRelease?.versionCode ?? 0) + 1,
  );
  const [releaseVersionName, setReleaseVersionName] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [uploadingRelease, setUploadingRelease] = useState(false);
  const [syncingGitHubRelease, setSyncingGitHubRelease] = useState(false);

  function update<K extends keyof ProjectDraft>(
    key: K,
    value: ProjectDraft[K],
  ) {
    setProject((current) => ({ ...current, [key]: value }));
  }

  function updateImage(index: number, patch: Partial<ProjectImage>) {
    update(
      "images",
      project.images.map((image, imageIndex) =>
        imageIndex === index ? ({ ...image, ...patch } as ProjectImage) : image,
      ),
    );
  }

  async function upload(file?: File) {
    if (!file || !onUpload) return;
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
      await onUpload(file, alt, caption);
      setAlt("");
      setCaption("");
      toast.success("Project image uploaded and published");
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not upload this image.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function uploadAndroidRelease(file?: File) {
    if (!file || !onUploadAndroidRelease) return;
    if (!file.name.toLowerCase().endsWith(".apk")) {
      toast.error("Choose an Android APK file.");
      return;
    }
    if (!Number.isSafeInteger(releaseVersionCode) || releaseVersionCode < 1) {
      toast.error("Version code must be a positive whole number.");
      return;
    }
    if (!releaseVersionName.trim()) {
      toast.error("Enter the release version name.");
      return;
    }
    setUploadingRelease(true);
    try {
      await onUploadAndroidRelease(
        file,
        releaseVersionCode,
        releaseVersionName.trim(),
        releaseNotes,
      );
      setReleaseVersionCode((current) => current + 1);
      setReleaseVersionName("");
      setReleaseNotes("");
      toast.success("Android release uploaded and published");
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not publish this Android release.",
      );
    } finally {
      setUploadingRelease(false);
    }
  }

  async function syncGitHubRelease() {
    if (!onSyncGitHubRelease) return;
    setSyncingGitHubRelease(true);
    try {
      await onSyncGitHubRelease();
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : "Could not fetch the latest GitHub release.",
      );
    } finally {
      setSyncingGitHubRelease(false);
    }
  }

  return (
    <EditorCard title={title} description={description}>
      <section className="space-y-4">
        <SectionHeading
          title="Project details"
          description="These details appear on your project page and portfolio."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project name">
            <Input
              value={project.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="e.g. MediaDock"
            />
          </Field>
          <Field
            label="URL slug"
            hint="Use lowercase letters, numbers, and hyphens."
          >
            <Input
              value={project.slug}
              onChange={(event) => update("slug", event.target.value)}
              placeholder="e.g. media-dock"
            />
          </Field>
          <Field label="Short tagline">
            <Input
              value={project.tagline}
              onChange={(event) => update("tagline", event.target.value)}
            />
          </Field>
          <Field label="Codename" hint="Optional internal label.">
            <Input
              value={project.codename}
              onChange={(event) => update("codename", event.target.value)}
            />
          </Field>
          <Field
            label="Custom social preview image URL"
            hint="Optional absolute image URL. Leave empty to use the first project image."
          >
            <Input
              type="url"
              value={project.socialImage}
              onChange={(event) => update("socialImage", event.target.value)}
              placeholder="https://example.com/project-preview.jpg"
            />
          </Field>
          <Field label="Category">
            <select
              value={project.category}
              onChange={(event) =>
                update(
                  "category",
                  event.target.value as ProjectDraft["category"],
                )
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="software">Software</option>
              <option value="web-development">Web development</option>
              <option value="infrastructure">Infrastructure</option>
              <option value="research">Research</option>
            </select>
          </Field>
          <Field label="Status">
            <select
              value={project.status}
              onChange={(event) =>
                update("status", event.target.value as ProjectDraft["status"])
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="live">Live</option>
              <option value="in-development">In development</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <Field
            label="Visibility"
            hint="Public is listed, unlisted is link-only, and drafts are private."
          >
            <select
              value={project.visibility}
              onChange={(event) =>
                update(
                  "visibility",
                  event.target.value as ProjectDraft["visibility"],
                )
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="public">Public — listed</option>
              <option value="unlisted">Unlisted — direct link only</option>
              <option value="draft">Draft — private</option>
            </select>
          </Field>
          <NumberField
            label="Year"
            value={project.year}
            onChange={(year) => update("year", year)}
            min={1900}
            max={3000}
          />
          <CheckField
            label="Feature this project"
            checked={project.featured}
            onChange={(featured) => update("featured", featured)}
          />
        </div>
        <Field label="Description">
          <Textarea
            value={project.description}
            onChange={(event) => update("description", event.target.value)}
            className="min-h-32 resize-y"
          />
        </Field>
      </section>

      <section className="space-y-4">
        <SectionHeading
          title="Technologies and highlights"
          description="Add one technology or highlight per line."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextListEditor
            label="Technologies"
            value={project.technologies}
            onChange={(value) => update("technologies", value)}
            placeholder={"React\nTypeScript"}
          />
          <TextListEditor
            label="Highlights"
            value={project.highlights}
            onChange={(value) => update("highlights", value)}
            placeholder={"Built a responsive interface\nIntegrated the API"}
          />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionHeading
            title="Project links"
            description="Add GitHub, live site, or documentation links."
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update("links", [
                ...project.links,
                { label: "", url: "", type: "live" },
              ])
            }
          >
            <Plus /> Add link
          </Button>
        </div>
        <div className="space-y-3">
          {project.links.map((link, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-lg border border-white/10 p-3 sm:grid-cols-[1fr_2fr_1fr_auto]"
            >
              <Field label="Link label">
                <Input
                  value={link.label}
                  onChange={(event) =>
                    update(
                      "links",
                      project.links.map((item, i) =>
                        i === index
                          ? { ...item, label: event.target.value }
                          : item,
                      ),
                    )
                  }
                  placeholder="GitHub Repository"
                />
              </Field>
              <Field label="URL">
                <Input
                  type="url"
                  value={link.url}
                  onChange={(event) =>
                    update(
                      "links",
                      project.links.map((item, i) =>
                        i === index
                          ? { ...item, url: event.target.value }
                          : item,
                      ),
                    )
                  }
                  placeholder="https://"
                />
              </Field>
              <Field label="Link type">
                <select
                  value={link.type}
                  onChange={(event) =>
                    update(
                      "links",
                      project.links.map((item, i) =>
                        i === index
                          ? {
                              ...item,
                              type: event.target.value as typeof item.type,
                            }
                          : item,
                      ),
                    )
                  }
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="live">Live site</option>
                  <option value="github">GitHub</option>
                  <option value="docs">Documentation</option>
                </select>
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove link"
                onClick={() =>
                  update(
                    "links",
                    project.links.filter((_, i) => i !== index),
                  )
                }
              >
                <Trash2 />
              </Button>
            </div>
          ))}
          {project.links.length === 0 ? (
            <p className="text-sm text-muted-foreground">No links added yet.</p>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionHeading
            title="Project images"
            description="Add an image URL or upload an image to storage."
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update("images", [
                ...project.images,
                { type: "url", url: "", alt: "", caption: "" },
              ])
            }
          >
            <Plus /> Add image URL
          </Button>
        </div>
        {project.images.map((image, index) => (
          <div
            key={`${image.type}-${index}`}
            className="grid gap-3 rounded-lg border border-white/10 p-3 sm:grid-cols-[auto_1fr_auto]"
          >
            {image.type === "storage" && image.previewUrl ? (
              <img
                src={image.previewUrl}
                alt={image.alt}
                className="size-16 rounded object-cover"
              />
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              {image.type === "url" ? (
                <Field label="Image URL">
                  <Input
                    type="url"
                    value={image.url}
                    onChange={(event) =>
                      updateImage(index, { url: event.target.value })
                    }
                    placeholder="https://"
                  />
                </Field>
              ) : (
                <p className="self-center text-xs text-muted-foreground">
                  Uploaded image
                </p>
              )}
              <Field label="Alt text">
                <Input
                  value={image.alt}
                  onChange={(event) =>
                    updateImage(index, { alt: event.target.value })
                  }
                  placeholder="Describe the image"
                />
              </Field>
              <Field label="Caption">
                <Input
                  value={image.caption}
                  onChange={(event) =>
                    updateImage(index, { caption: event.target.value })
                  }
                  placeholder="Optional caption"
                />
              </Field>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove image"
              onClick={() =>
                update(
                  "images",
                  project.images.filter((_, i) => i !== index),
                )
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        {project.images.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No project images added yet.
          </p>
        ) : null}
        {onUpload ? (
          <div className="space-y-3 rounded-lg border border-dashed border-white/15 p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <ImagePlus className="size-4" /> Upload an image
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Image description (alt text)">
                <Input
                  value={alt}
                  onChange={(event) => setAlt(event.target.value)}
                  placeholder="Describe the image"
                />
              </Field>
              <Field label="Gallery caption">
                <Input
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  placeholder="Optional caption"
                />
              </Field>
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
            {uploading ? (
              <p className="text-xs text-muted-foreground">Uploading…</p>
            ) : null}
          </div>
        ) : null}
      </section>

      {onUploadAndroidRelease && project.category === "software" ? (
        <section className="space-y-4">
          <SectionHeading
            title="Android app release"
            description="Upload an APK to publish it on this project's page and update manifest."
          />
          {project.androidRelease ? (
            <p className="rounded-md border border-white/10 bg-background/40 p-3 text-sm text-muted-foreground">
              Current release: {project.androidRelease.versionName} (version
              code {project.androidRelease.versionCode}). Manifest:{" "}
              <code>/api/updates/{project.slug}</code>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              No Android release has been published for this project yet.
            </p>
          )}
          {onSyncGitHubRelease ? (
            <div className="space-y-2 rounded-lg border border-white/10 bg-background/40 p-4">
              <Button
                type="button"
                variant="secondary"
                disabled={syncingGitHubRelease || uploadingRelease}
                onClick={() => void syncGitHubRelease()}
              >
                <RefreshCw />
                {syncingGitHubRelease
                  ? "Fetching and publishing…"
                  : "Fetch latest GitHub release"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Imports the latest Astrid_Downloader APK and release notes.
                Version name comes from the release tag; version code comes
                from its release notes.
              </p>
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Android version code" hint="Must exceed the installed app's code and every published release.">
              <Input
                type="number"
                min={1}
                step={1}
                value={releaseVersionCode}
                onChange={(event) => setReleaseVersionCode(Number(event.target.value))}
              />
            </Field>
            <Field label="Android version name">
              <Input
                value={releaseVersionName}
                onChange={(event) => setReleaseVersionName(event.target.value)}
                placeholder="e.g. 1.0.11"
              />
            </Field>
          </div>
          <Field label="Release notes">
            <Textarea
              value={releaseNotes}
              onChange={(event) => setReleaseNotes(event.target.value)}
              className="min-h-20 resize-y"
              maxLength={5000}
              placeholder="Improvements and fixes"
            />
          </Field>
          <Input
            type="file"
            accept=".apk,application/vnd.android.package-archive"
            disabled={uploadingRelease}
            aria-label={`Upload Android APK for ${project.name}`}
            onChange={(event) => {
              void uploadAndroidRelease(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
          {uploadingRelease ? (
            <p className="text-xs text-muted-foreground">
              Uploading and publishing APK…
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        {onDelete ? (
          <Button
            variant="destructive"
            onClick={async () => {
              try {
                await onDelete();
              } catch (reason) {
                toast.error(
                  reason instanceof Error
                    ? reason.message
                    : "Could not delete the project.",
                );
              }
            }}
          >
            <Trash2 /> Delete project
          </Button>
        ) : (
          <span />
        )}
        <SaveActions title="Project" value={project} onSave={onSave} />
      </div>
    </EditorCard>
  );
}

export function NewProjectEditor({
  onSave,
}: {
  onSave: (project: ProjectDraft) => Promise<unknown>;
}) {
  return (
    <details className="group rounded-xl border border-white/10 bg-card/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <div>
          <h3 className="font-semibold">Add a project</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a project with an easy-to-fill form.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-sm font-medium">
          <Plus className="size-4" /> New project
        </span>
      </summary>
      <div className="border-t border-white/10 p-4 sm:p-5">
        <ProjectForm
          title="New project"
          description="Fill in the details below. You can upload images after creating the project."
          initialValue={EMPTY_PROJECT}
          onSave={onSave}
        />
      </div>
    </details>
  );
}

export function ExistingProjectEditor({
  project,
  onSave,
  onDelete,
  onUpload,
  onUploadAndroidRelease,
  onSyncGitHubRelease,
}: {
  project: ManagerProject;
  onSave: (project: ProjectDraft) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  onUpload: (file: File, alt: string, caption: string) => Promise<void>;
  onUploadAndroidRelease: (
    file: File,
    versionCode: number,
    versionName: string,
    releaseNotes: string,
  ) => Promise<void>;
  onSyncGitHubRelease?: () => Promise<void>;
}) {
  const { _id, ...draft } = project;
  return (
    <details
      data-project-id={_id}
      className="group rounded-xl border border-white/10 bg-card/40"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{project.name}</h3>
          <p className="font-mono text-xs text-muted-foreground">
            /{project.slug}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-white/10 px-2.5 py-1">
            {project.status.replace("-", " ")}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 ${
              project.visibility === "public"
                ? "border-emerald-400/30 text-emerald-300"
                : project.visibility === "unlisted"
                  ? "border-amber-400/30 text-amber-200"
                  : "border-white/10"
            }`}
          >
            {project.visibility}
          </span>
          {project.featured ? (
            <span className="rounded-full border border-primary/30 px-2.5 py-1 text-primary">
              Featured
            </span>
          ) : null}
          <span className="text-sm">Edit</span>
        </div>
      </summary>
      <div className="border-t border-white/10 p-4 sm:p-5">
        {project.visibility === "draft" ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Draft projects are private and do not have a public page yet.
          </p>
        ) : (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <p className="text-sm text-muted-foreground">
              Share this {project.visibility === "unlisted" ? "direct-only" : "public"} project page.
            </p>
            <ProjectShareActions
              title={project.name}
              text={project.tagline}
              url={`/projects/${project.slug}`}
            />
          </div>
        )}
        <ProjectForm
          key={JSON.stringify(draft)}
          title="Edit project"
          description="Changes are published when you save."
          initialValue={draft}
          onSave={onSave}
          onDelete={onDelete}
          onUpload={onUpload}
          onUploadAndroidRelease={onUploadAndroidRelease}
          onSyncGitHubRelease={onSyncGitHubRelease}
        />
      </div>
    </details>
  );
}

export function ProfileEditor({
  settings,
  onSave,
}: {
  settings: Settings;
  onSave: (value: Settings) => Promise<unknown>;
}) {
  const [value, setValue] = useState(settings);
  const updateProfile = (patch: Partial<Settings["profile"]>) =>
    setValue((current) => ({
      ...current,
      profile: { ...current.profile, ...patch },
    }));
  const updateEducation = (patch: Partial<Settings["education"]>) =>
    setValue((current) => ({
      ...current,
      education: { ...current.education, ...patch },
    }));
  const updateArrayItem = <T,>(items: T[], index: number, patch: Partial<T>) =>
    items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    );

  return (
    <EditorCard
      title="Profile and education"
      description="Edit the personal details, biography, and supporting information shown on your portfolio."
    >
      <section className="space-y-4">
        <SectionHeading title="Personal details" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <Input
              value={value.profile.firstName}
              onChange={(event) =>
                updateProfile({ firstName: event.target.value })
              }
            />
          </Field>
          <Field label="Last name">
            <Input
              value={value.profile.lastName}
              onChange={(event) =>
                updateProfile({ lastName: event.target.value })
              }
            />
          </Field>
          <Field label="Handle">
            <Input
              value={value.profile.handle}
              onChange={(event) =>
                updateProfile({ handle: event.target.value })
              }
            />
          </Field>
          <Field label="Location">
            <Input
              value={value.profile.location}
              onChange={(event) =>
                updateProfile({ location: event.target.value })
              }
            />
          </Field>
          <Field label="Base">
            <Input
              value={value.profile.base}
              onChange={(event) => updateProfile({ base: event.target.value })}
            />
          </Field>
          <NumberField
            label="Since"
            value={value.profile.since}
            onChange={(since) => updateProfile({ since })}
            min={1900}
            max={3000}
          />
          <Field label="Email">
            <Input
              type="email"
              value={value.profile.email}
              onChange={(event) => updateProfile({ email: event.target.value })}
            />
          </Field>
          <Field label="Phone">
            <Input
              value={value.profile.phone}
              onChange={(event) => updateProfile({ phone: event.target.value })}
            />
          </Field>
          <Field label="WhatsApp URL">
            <Input
              type="url"
              value={value.profile.whatsapp}
              onChange={(event) =>
                updateProfile({ whatsapp: event.target.value })
              }
            />
          </Field>
          <Field label="GitHub URL">
            <Input
              type="url"
              value={value.profile.github}
              onChange={(event) =>
                updateProfile({ github: event.target.value })
              }
            />
          </Field>
          <Field label="Photo URL">
            <Input
              type="url"
              value={value.profile.photoUrl}
              onChange={(event) =>
                updateProfile({ photoUrl: event.target.value })
              }
            />
          </Field>
          <Field label="CV URL">
            <Input
              type="url"
              value={value.profile.cvUrl}
              onChange={(event) => updateProfile({ cvUrl: event.target.value })}
            />
          </Field>
        </div>
        <TextListEditor
          label="Roles"
          value={value.profile.roles}
          onChange={(roles) => updateProfile({ roles })}
        />
        <TextListEditor
          label="Languages"
          value={value.profile.languages}
          onChange={(languages) => updateProfile({ languages })}
        />
        <Field label="Biography">
          <Textarea
            value={value.profile.summary}
            onChange={(event) => updateProfile({ summary: event.target.value })}
            className="min-h-28 resize-y"
          />
        </Field>
        <Field label="Career objective">
          <Textarea
            value={value.profile.objective}
            onChange={(event) =>
              updateProfile({ objective: event.target.value })
            }
            className="min-h-28 resize-y"
          />
        </Field>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Education" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Degree">
            <Input
              value={value.education.degree}
              onChange={(event) =>
                updateEducation({ degree: event.target.value })
              }
            />
          </Field>
          <Field label="School">
            <Input
              value={value.education.school}
              onChange={(event) =>
                updateEducation({ school: event.target.value })
              }
            />
          </Field>
          <Field label="Period">
            <Input
              value={value.education.period}
              onChange={(event) =>
                updateEducation({ period: event.target.value })
              }
            />
          </Field>
          <Field label="Location">
            <Input
              value={value.education.location}
              onChange={(event) =>
                updateEducation({ location: event.target.value })
              }
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionHeading title="Portfolio statistics" />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setValue((current) => ({
                ...current,
                stats: [...current.stats, { value: "", label: "" }],
              }))
            }
          >
            <Plus /> Add stat
          </Button>
        </div>
        {value.stats.map((stat, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
            <Field label="Value">
              <Input
                value={stat.value}
                onChange={(event) =>
                  setValue((current) => ({
                    ...current,
                    stats: updateArrayItem(current.stats, index, {
                      value: event.target.value,
                    }),
                  }))
                }
              />
            </Field>
            <Field label="Label">
              <Input
                value={stat.label}
                onChange={(event) =>
                  setValue((current) => ({
                    ...current,
                    stats: updateArrayItem(current.stats, index, {
                      label: event.target.value,
                    }),
                  }))
                }
              />
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove statistic"
              onClick={() =>
                setValue((current) => ({
                  ...current,
                  stats: current.stats.filter((_, i) => i !== index),
                }))
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </section>

      <SignalList
        title="Hero signals"
        items={value.heroSignals}
        onChange={(heroSignals) =>
          setValue((current) => ({ ...current, heroSignals }))
        }
      />
      <TextListEditor
        label="Interests"
        value={value.interests}
        onChange={(interests) =>
          setValue((current) => ({ ...current, interests }))
        }
      />
      <TextListEditor
        label="Strengths"
        value={value.strengths}
        onChange={(strengths) =>
          setValue((current) => ({ ...current, strengths }))
        }
      />
      <SaveActions
        title="Profile and education"
        value={value}
        onSave={onSave}
      />
    </EditorCard>
  );
}

function SignalList({
  title,
  items,
  onChange,
}: {
  title: string;
  items: Array<{ name: string; level: number }>;
  onChange: (items: Array<{ name: string; level: number }>) => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionHeading
          title={title}
          description="Set a signal name and its level from 0 to 100."
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, { name: "", level: 50 }])}
        >
          <Plus /> Add signal
        </Button>
      </div>
      {items.map((item, index) => (
        <div key={index} className="grid gap-3 sm:grid-cols-[2fr_1fr_auto]">
          <Field label="Name">
            <Input
              value={item.name}
              onChange={(event) =>
                onChange(
                  items.map((entry, i) =>
                    i === index
                      ? { ...entry, name: event.target.value }
                      : entry,
                  ),
                )
              }
            />
          </Field>
          <NumberField
            label="Level"
            value={item.level}
            onChange={(level) =>
              onChange(
                items.map((entry, i) =>
                  i === index ? { ...entry, level } : entry,
                ),
              )
            }
            min={0}
            max={100}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove ${title.toLowerCase()} item`}
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
    </section>
  );
}

export function ExperienceEditor({
  experience,
  onSave,
}: {
  experience: ManagerContent["experience"];
  onSave: (items: ManagerContent["experience"]) => Promise<unknown>;
}) {
  const [items, setItems] = useState(experience);
  function update(index: number, patch: Partial<ExperienceItem>) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  }
  return (
    <EditorCard
      title="Experience"
      description="Manage your work history and contribution areas."
    >
      <div className="space-y-4">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setItems((current) => [
              ...current,
              {
                company: "",
                role: "",
                period: "",
                location: "",
                current: false,
                summary: "",
                tracks: [],
              },
            ])
          }
        >
          <Plus /> Add experience
        </Button>
        {items.map((item, index) => (
          <details
            key={index}
            className="rounded-lg border border-white/10 p-4"
          >
            <summary className="cursor-pointer font-medium">
              {item.company || "New experience"}
              {item.role ? ` · ${item.role}` : ""}
            </summary>
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Company">
                  <Input
                    value={item.company}
                    onChange={(event) =>
                      update(index, { company: event.target.value })
                    }
                  />
                </Field>
                <Field label="Role">
                  <Input
                    value={item.role}
                    onChange={(event) =>
                      update(index, { role: event.target.value })
                    }
                  />
                </Field>
                <Field label="Period">
                  <Input
                    value={item.period}
                    onChange={(event) =>
                      update(index, { period: event.target.value })
                    }
                  />
                </Field>
                <Field label="Location">
                  <Input
                    value={item.location}
                    onChange={(event) =>
                      update(index, { location: event.target.value })
                    }
                  />
                </Field>
              </div>
              <CheckField
                label="Current position"
                checked={item.current}
                onChange={(current) => update(index, { current })}
              />
              <Field label="Summary">
                <Textarea
                  value={item.summary}
                  onChange={(event) =>
                    update(index, { summary: event.target.value })
                  }
                  className="min-h-24 resize-y"
                />
              </Field>
              <div className="flex items-center justify-between gap-3">
                <SectionHeading title="Contribution areas" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    update(index, {
                      tracks: [...item.tracks, { title: "", points: [] }],
                    })
                  }
                >
                  <Plus /> Add area
                </Button>
              </div>
              {item.tracks.map((track, trackIndex) => (
                <div
                  key={trackIndex}
                  className="space-y-3 rounded-lg border border-white/10 p-3"
                >
                  <div className="flex items-end gap-2">
                    <Field label="Area title">
                      <Input
                        value={track.title}
                        onChange={(event) =>
                          update(index, {
                            tracks: item.tracks.map((entry, i) =>
                              i === trackIndex
                                ? { ...entry, title: event.target.value }
                                : entry,
                            ),
                          })
                        }
                      />
                    </Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove contribution area"
                      onClick={() =>
                        update(index, {
                          tracks: item.tracks.filter(
                            (_, i) => i !== trackIndex,
                          ),
                        })
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <TextListEditor
                    label="What you did"
                    value={track.points}
                    onChange={(points) =>
                      update(index, {
                        tracks: item.tracks.map((entry, i) =>
                          i === trackIndex ? { ...entry, points } : entry,
                        ),
                      })
                    }
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="destructive"
                onClick={() =>
                  setItems((current) => current.filter((_, i) => i !== index))
                }
              >
                <Trash2 /> Remove experience
              </Button>
            </div>
          </details>
        ))}
      </div>
      <SaveActions title="Experience" value={items} onSave={onSave} />
    </EditorCard>
  );
}

export function SkillsEditor({
  skillDomains,
  onSave,
}: {
  skillDomains: ManagerContent["skillDomains"];
  onSave: (items: ManagerContent["skillDomains"]) => Promise<unknown>;
}) {
  const [items, setItems] = useState(skillDomains);
  function update(index: number, patch: Partial<SkillDomain>) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  }
  return (
    <EditorCard
      title="Skills"
      description="Edit skill areas, proficiency levels, and tools."
    >
      <div className="space-y-4">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setItems((current) => [
              ...current,
              {
                id: "",
                title: "",
                path: "",
                blurb: "",
                signals: [],
                tools: [],
              },
            ])
          }
        >
          <Plus /> Add skill area
        </Button>
        {items.map((item, index) => (
          <details
            key={index}
            className="rounded-lg border border-white/10 p-4"
          >
            <summary className="cursor-pointer font-medium">
              {item.title || "New skill area"}
            </summary>
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Area title">
                  <Input
                    value={item.title}
                    onChange={(event) =>
                      update(index, { title: event.target.value })
                    }
                  />
                </Field>
                <Field label="ID" hint="Short unique identifier.">
                  <Input
                    value={item.id}
                    onChange={(event) =>
                      update(index, { id: event.target.value })
                    }
                  />
                </Field>
                <Field label="Display path">
                  <Input
                    value={item.path}
                    onChange={(event) =>
                      update(index, { path: event.target.value })
                    }
                    placeholder="~/skills/dev"
                  />
                </Field>
                <Field label="Description">
                  <Textarea
                    value={item.blurb}
                    onChange={(event) =>
                      update(index, { blurb: event.target.value })
                    }
                    className="min-h-20 resize-y"
                  />
                </Field>
              </div>
              <SignalList
                title="Proficiency signals"
                items={item.signals}
                onChange={(signals) => update(index, { signals })}
              />
              <TextListEditor
                label="Tools and technologies"
                value={item.tools}
                onChange={(tools) => update(index, { tools })}
              />
              <Button
                type="button"
                variant="destructive"
                onClick={() =>
                  setItems((current) => current.filter((_, i) => i !== index))
                }
              >
                <Trash2 /> Remove skill area
              </Button>
            </div>
          </details>
        ))}
      </div>
      <SaveActions title="Skills" value={items} onSave={onSave} />
    </EditorCard>
  );
}

export function toProjectInput(project: ProjectDraft) {
  const { androidRelease: _ignoredAndroidRelease, ...fields } = project;
  return {
    ...fields,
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

function slugFromTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ArticleForm({
  initialValue,
  onSave,
  onDelete,
  isNew = false,
}: {
  initialValue: ArticleDraft;
  onSave: (article: ArticleDraft) => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
  isNew?: boolean;
}) {
  const [article, setArticle] = useState(initialValue);
  const [slugIsManual, setSlugIsManual] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await onSave(article);
      toast.success(
        article.visibility === "draft"
          ? "Article draft saved"
          : article.visibility === "unlisted"
            ? "Unlisted article saved"
            : "Article published",
      );
      if (isNew) {
        setArticle(EMPTY_ARTICLE);
        setSlugIsManual(false);
      }
    } catch (reason) {
      toast.error(
        reason instanceof Error ? reason.message : "Could not save this article.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Article title">
          <Input
            maxLength={120}
            value={article.title}
            onChange={(event) => {
              const title = event.target.value;
              setArticle((current) => ({
                ...current,
                title,
                ...(slugIsManual ? {} : { slug: slugFromTitle(title) }),
              }));
            }}
            placeholder="e.g. Debugging WireGuard routes"
          />
        </Field>
        <Field
          label="URL slug"
          hint="Lowercase letters, numbers, and hyphens."
        >
          <Input
            value={article.slug}
            onChange={(event) => {
              setSlugIsManual(true);
              setArticle((current) => ({
                ...current,
                slug: event.target.value,
              }));
            }}
            placeholder="debugging-wireguard-routes"
          />
        </Field>
      </div>

      <Field label="Short summary" hint="Up to 300 characters; used in article cards and link previews.">
        <Textarea
          maxLength={300}
          value={article.excerpt}
          onChange={(event) =>
            setArticle((current) => ({
              ...current,
              excerpt: event.target.value,
            }))
          }
          className="min-h-20 resize-y"
          placeholder="What will a reader learn from this writeup?"
        />
      </Field>

      <TextListEditor
        label="Tags"
        value={article.tags}
        onChange={(tags) =>
          setArticle((current) => ({ ...current, tags }))
        }
        placeholder={"Networking\nLinux\nSecurity labs"}
        hint="Enter up to 12 tags, one per line."
      />

      <Field
        label="Article body (Markdown)"
        hint="Supports headings, links, lists, blockquotes, and fenced code blocks. Raw HTML is not rendered."
      >
        <Textarea
          maxLength={30_000}
          value={article.bodyMarkdown}
          onChange={(event) =>
            setArticle((current) => ({
              ...current,
              bodyMarkdown: event.target.value,
            }))
          }
          className="min-h-80 resize-y font-mono text-sm"
          placeholder={"## What I observed\n\nWrite your notes here...\n\n```bash\nip route\n```"}
        />
      </Field>

      <details className="rounded-lg border border-white/10 p-4">
        <summary className="cursor-pointer font-medium">Preview Markdown</summary>
        <div className="mt-5">
          <MarkdownContent source={article.bodyMarkdown} />
        </div>
      </details>

      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-4">
        <div className="w-full sm:max-w-xs">
          <Field label="Visibility">
            <select
              value={article.visibility}
              onChange={(event) =>
                setArticle((current) => ({
                  ...current,
                  visibility: event.target.value as ArticleDraft["visibility"],
                }))
              }
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="draft">Draft — private</option>
              <option value="unlisted">Unlisted — share by link</option>
              <option value="public">Public — listed</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onDelete ? (
            <Button
              variant="destructive"
              onClick={async () => {
                try {
                  await onDelete();
                } catch (reason) {
                  toast.error(
                    reason instanceof Error
                      ? reason.message
                      : "Could not delete this article.",
                  );
                }
              }}
            >
              <Trash2 /> Delete article
            </Button>
          ) : null}
          <Button onClick={() => void save()} disabled={saving}>
            <Save />
            {saving
              ? "Saving…"
              : article.visibility === "draft"
                ? "Save draft"
                : article.visibility === "unlisted"
                  ? "Save unlisted article"
                  : "Publish article"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function NewArticleEditor({
  onSave,
}: {
  onSave: (article: ArticleDraft) => Promise<unknown>;
}) {
  return (
    <details className="group rounded-xl border border-white/10 bg-card/40">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 [&::-webkit-details-marker]:hidden">
        <div>
          <h3 className="font-semibold">Write a technical article</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft privately, publish to your Writing page, or share an unlisted link.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-sm font-medium">
          <Plus className="size-4" /> New article
        </span>
      </summary>
      <div className="border-t border-white/10 p-4 sm:p-5">
        <ArticleForm initialValue={EMPTY_ARTICLE} onSave={onSave} isNew />
      </div>
    </details>
  );
}

export function ExistingArticleEditor({
  article,
  onSave,
  onDelete,
}: {
  article: ManagerArticle;
  onSave: (draft: ArticleDraft) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
}) {
  const { _id: _ignoredId, createdAt: _createdAt, updatedAt: _updatedAt, publishedAt: _publishedAt, ...draft } =
    article;
  return (
    <details className="group rounded-xl border border-white/10 bg-card/40">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{article.title || "Untitled article"}</h3>
          <p className="font-mono text-xs text-muted-foreground">
            /writing/{article.slug || "untitled"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-white/10 px-2.5 py-1">
            {article.visibility}
          </span>
          {article.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full border border-primary/20 px-2.5 py-1">
              {tag}
            </span>
          ))}
          <span className="text-sm">Edit</span>
        </div>
      </summary>
      <div className="border-t border-white/10 p-4 sm:p-5">
        {article.visibility === "draft" ? (
          <p className="mb-4 text-sm text-muted-foreground">
            Drafts are private until you publish them.
          </p>
        ) : (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <p className="text-sm text-muted-foreground">
              Share this {article.visibility === "unlisted" ? "unlisted" : "public"} article.
            </p>
            <ProjectShareActions
              title={article.title}
              text={article.excerpt}
              url={`/writing/${article.slug}`}
              entityLabel="Article"
            />
          </div>
        )}
        <ArticleForm
          key={JSON.stringify(draft)}
          initialValue={draft}
          onSave={onSave}
          onDelete={onDelete}
        />
      </div>
    </details>
  );
}
