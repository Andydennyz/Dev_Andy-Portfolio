import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button.tsx";

export default function ProjectShareActions({
  title,
  text,
  url,
  entityLabel = "Project",
}: {
  title: string;
  text: string;
  url?: string;
  entityLabel?: string;
}) {
  function getShareUrl() {
    const shareUrl = new URL(
      url ?? window.location.href,
      window.location.origin,
    );
    shareUrl.search = "";
    shareUrl.hash = "";
    return shareUrl.toString();
  }

  async function copyLink() {
    if (!navigator.clipboard?.writeText) {
      toast.error("Clipboard access is unavailable in this browser.");
      return;
    }

    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success(`${entityLabel} link copied`);
    } catch (reason) {
      toast.error(
        reason instanceof Error
          ? reason.message
          : `Could not copy the ${entityLabel.toLowerCase()} link.`,
      );
    }
  }

  async function shareProject() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({ title, text, url: getShareUrl() });
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError")
        return;
      toast.error(
        reason instanceof Error
          ? reason.message
          : `Could not share this ${entityLabel.toLowerCase()}.`,
      );
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => void shareProject()}>
        <Share2 /> Share
      </Button>
      <Button variant="outline" onClick={() => void copyLink()}>
        <Copy /> Copy link
      </Button>
    </div>
  );
}
