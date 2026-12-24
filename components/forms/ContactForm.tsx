"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, CheckCircle2, X } from "lucide-react";
import { CalendlyInlineEmbed } from "@/components/interactive/CalendlyInlineEmbed";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { trackEvent } from "@/lib/analytics";
import { CALENDLY_URL } from "@/lib/site";

const schema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email"),
  service: z.string().min(1, "Select a service"),
  budget: z.string().min(1, "Select a budget"),
  timeline: z.string().min(1, "Select a timeline"),
  message: z.string().min(10, "Share a little more about the project"),
  companyWebsite: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const VALID_SERVICES = new Set(["web", "mobile", "uiux", "strategy", "cloud", "seo", "other"]);
const VALID_BUDGETS = new Set(["under-5k", "5k-15k", "15k-40k", "40k-plus"]);
const VALID_TIMELINES = new Set(["asap", "1-2-months", "3-6-months", "flexible"]);

const fieldClass =
  "mt-2 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-gold";

export function ContactForm() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [prefilledNotice, setPrefilledNotice] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<{ name: string; email: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      service: "",
      budget: "",
      timeline: "",
      message: "",
      companyWebsite: "",
    },
  });

  useEffect(() => {
    const service = searchParams.get("service");
    const budget = searchParams.get("budget");
    const timeline = searchParams.get("timeline");
    const brief = searchParams.get("brief");

    let applied = false;
    if (service && VALID_SERVICES.has(service)) {
      setValue("service", service);
      applied = true;
    }
    if (budget && VALID_BUDGETS.has(budget)) {
      setValue("budget", budget);
      applied = true;
    }
    if (timeline && VALID_TIMELINES.has(timeline)) {
      setValue("timeline", timeline);
      applied = true;
    }
    if (brief && brief.trim().length > 0) {
      setValue("message", brief.trim());
      applied = true;
    }
    if (applied) {
      setPrefilledNotice(true);
    }
  }, [searchParams, setValue]);

  const onSubmit = async (values: FormValues) => {
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setStatus("error");
        setStatusMessage(result.message || "Unable to send right now. Please try again shortly.");
        return;
      }
      trackEvent("generate_lead", { method: "contact_form", service: values.service });
      if (window.dataLayer) {
        window.dataLayer.push({ event: "lead_form_submit", service: values.service });
      }
      setSubmittedLead({ name: values.name, email: values.email });
      reset();
      setPrefilledNotice(false);
      setStatus("success");
      setStatusMessage(
        "Your project brief is in our queue and we will return a scoped proposal within 48 hours. Want to move faster? Book a 30-minute discovery call directly below."
      );
    } catch {
      setStatus("error");
      setStatusMessage(
        "Network error while sending your brief. Please retry or email contact@elhubventures.com."
      );
    }
  };

  const scrollToScheduler = () => {
    const target = document.getElementById("book-discovery-call");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (window.Calendly?.initPopupWidget) {
      window.Calendly.initPopupWidget({ url: CALENDLY_URL });
    }
  };

  return (
    <>
      <form
        className="relative space-y-5 border border-rule bg-paper-raised p-6 sm:p-8"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {prefilledNotice ? (
          <div className="flex items-start justify-between gap-3 border border-gold/45 bg-paper px-4 py-3 text-xs text-ink">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <p>
                Prefilled from your interactive scope selection. Adjust any field below before
                sending.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPrefilledNotice(false)}
              aria-label="Dismiss prefill notice"
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-xs font-semibold tracking-[0.06em] text-ink">
              Full name
            </label>
            <input
              id="name"
              placeholder="Your name"
              className={fieldClass}
              autoComplete="name"
              {...register("name")}
            />
            {errors.name ? (
              <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
                {errors.name.message}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor="email" className="text-xs font-semibold tracking-[0.06em] text-ink">
              Work email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@company.com"
              className={fieldClass}
              autoComplete="email"
              {...register("email")}
            />
            {errors.email ? (
              <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
                {errors.email.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="service" className="text-xs font-semibold tracking-[0.06em] text-ink">
              Primary practice
            </label>
            <select id="service" className={fieldClass} {...register("service")}>
              <option value="">Select service</option>
              <option value="web">Web Development</option>
              <option value="mobile">Mobile App Development</option>
              <option value="uiux">UI/UX Design</option>
              <option value="strategy">Digital Strategy</option>
              <option value="cloud">Cloud &amp; DevOps</option>
              <option value="seo">Search Engine Optimization</option>
              <option value="other">Other</option>
            </select>
            {errors.service ? (
              <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
                {errors.service.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="budget" className="text-xs font-semibold tracking-[0.06em] text-ink">
              Estimated budget
            </label>
            <select id="budget" className={fieldClass} {...register("budget")}>
              <option value="">Select range</option>
              <option value="under-5k">Under $5,000</option>
              <option value="5k-15k">$5,000 – $15,000</option>
              <option value="15k-40k">$15,000 – $40,000</option>
              <option value="40k-plus">$40,000+</option>
            </select>
            {errors.budget ? (
              <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
                {errors.budget.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="timeline" className="text-xs font-semibold tracking-[0.06em] text-ink">
              Preferred timeline
            </label>
            <select id="timeline" className={fieldClass} {...register("timeline")}>
              <option value="">Select timeline</option>
              <option value="asap">ASAP</option>
              <option value="1-2-months">1–2 months</option>
              <option value="3-6-months">3–6 months</option>
              <option value="flexible">Flexible timeline</option>
            </select>
            {errors.timeline ? (
              <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
                {errors.timeline.message}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="message" className="text-xs font-semibold tracking-[0.06em] text-ink">
            Project brief &amp; constraints
          </label>
          <textarea
            id="message"
            rows={5}
            placeholder="Describe what you are building, target users, and any key launch milestones..."
            className={fieldClass}
            {...register("message")}
          />
          {errors.message ? (
            <p className="form-error mt-1.5 text-xs text-red-700 dark:text-red-400">
              {errors.message.message}
            </p>
          ) : null}
        </div>

        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="companyWebsite">Company website</label>
          <input id="companyWebsite" tabIndex={-1} autoComplete="off" {...register("companyWebsite")} />
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-5">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Sending brief..." : "Send project brief"}
          </Button>
          <Button type="button" variant="secondary" onClick={scrollToScheduler}>
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Book discovery call</span>
          </Button>
        </div>
      </form>

      <Dialog
        open={status !== "idle"}
        title={status === "success" ? "Brief received — schedule your call" : "Submission failed"}
        maxWidthClass={status === "success" ? "max-w-3xl" : "max-w-lg"}
        onClose={() => setStatus("idle")}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            {status === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            ) : null}
            <p className="text-sm leading-relaxed text-ink-muted">{statusMessage}</p>
          </div>

          {status === "success" ? (
            <CalendlyInlineEmbed
              prefillName={submittedLead?.name}
              prefillEmail={submittedLead?.email}
              height={540}
              compactHeader
            />
          ) : null}

          <div className="flex items-center justify-end gap-3 border-t border-rule pt-4">
            <Button variant="secondary" onClick={() => setStatus("idle")}>
              {status === "success" ? "Done" : "Close"}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
