import ReactMarkdown from "react-markdown";

export default function MarkdownContent({ source }: { source: string }) {
  return (
    <div className="prose prose-invert prose-lg max-w-none prose-headings:tracking-tight prose-a:text-primary prose-pre:border prose-pre:border-white/10 prose-pre:bg-black/40 prose-blockquote:border-primary/50 prose-code:before:content-none prose-code:after:content-none">
      <ReactMarkdown>{source}</ReactMarkdown>
    </div>
  );
}
