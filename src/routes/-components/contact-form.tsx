import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import { CONTACT_LIMITS, CONTACT_TOPICS } from "@/convex/shared/contact.ts";
import { Button } from "@/components/ui/button.tsx";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Textarea } from "@/components/ui/textarea.tsx";
import { cn } from "@/lib/utils.ts";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(CONTACT_LIMITS.name),
  email: z.string().trim().email("Please enter a valid email address.").max(CONTACT_LIMITS.email),
  topic: z.enum(CONTACT_TOPICS),
  body: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.minBody, `At least ${CONTACT_LIMITS.minBody} characters.`)
    .max(CONTACT_LIMITS.body),
});

type FormValues = z.infer<typeof schema>;

const LABEL = "font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase";
const FIELD = "h-11 border-white/10 bg-white/[0.03] font-mono text-sm";

export default function ContactForm() {
  const send = useMutation(api.messages.send);
  const [sent, setSent] = useState(false);
  // Honeypot value, kept outside the validated form.
  const [website, setWebsite] = useState("");
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: CONTACT_TOPICS[0], body: "" },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await send({ ...values, website });
      setSent(true);
      form.reset();
    } catch (error) {
      const message =
        error instanceof ConvexError && typeof error.data?.message === "string"
          ? error.data.message
          : "Could not send your message. Please try again or email me directly.";
      toast.error(message);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4 py-10">
        <CheckCircle2 className="size-10 text-emerald-400" />
        <h3 className="text-2xl font-semibold">Message received.</h3>
        <p className="text-muted-foreground">
          Thanks for reaching out — I'll get back to you as soon as possible.
        </p>
        <Button variant="secondary" onClick={() => setSent(false)}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {/* Invisible to people; bots that fill it are silently dropped. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </label>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Jane Wanjiku" className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Email</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="jane@company.com" className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="topic"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>Topic</FormLabel>
              <div className="flex flex-wrap gap-2">
                {CONTACT_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => field.onChange(topic)}
                    aria-pressed={field.value === topic}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-2 text-xs transition-all",
                      field.value === topic
                        ? "border-primary bg-primary/20 text-foreground"
                        : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground",
                    )}
                  >
                    {topic}
                  </button>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="body"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>Message</FormLabel>
              <FormControl>
                <Textarea
                  rows={6}
                  placeholder="Tell me about the role, project or problem…"
                  className="border-white/10 bg-white/[0.03] font-mono text-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="h-12 w-full px-6 font-mono text-xs tracking-[0.2em] uppercase sm:w-auto"
        >
          {form.formState.isSubmitting ? <Spinner /> : <Send />}
          Transmit message
        </Button>
      </form>
    </Form>
  );
}
