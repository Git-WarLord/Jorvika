"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { services } from "@/data/services";
import { Button } from "@/components/ui/Button";
import { AlertIcon, CheckIcon } from "@/components/icons/Icons";

type FormStatus = "idle" | "loading" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const timelines = [
  "Immediate / next 30 days",
  "1 — 3 months",
  "Planning ahead",
  "Flexible",
];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [nudgeKey, setNudgeKey] = useState(0);

  useEffect(() => {
    if (
      initialService &&
      services.some((s) => s.id === initialService)
    ) {
      setSelectedServices((prev) =>
        prev.includes(initialService) ? prev : [...prev, initialService]
      );
    }
  }, [initialService]);

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your name.";
    if (!emailRegex.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 15) {
      next.message = "Please add a short brief (at least 15 characters).";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerMessage("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("error");
      setServerMessage("Please review the highlighted fields below.");
      setNudgeKey((k) => k + 1);
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          services: selectedServices,
          timeline,
          message: message.trim(),
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.ok) {
        setStatus("error");
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerMessage(
          data.error ?? "Something went wrong sending your message."
        );
        setNudgeKey((k) => k + 1);
        return;
      }

      setStatus("success");
      setServerMessage(
        data.message ?? "Message received. Thank you for reaching out."
      );
    } catch {
      setStatus("error");
      setServerMessage(
        "Unable to reach the server right now. Please try again in a moment."
      );
      setNudgeKey((k) => k + 1);
    }
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setCompany("");
    setSelectedServices([]);
    setTimeline("");
    setMessage("");
    setErrors({});
    setServerMessage("");
    setStatus("idle");
  };

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-accent bg-surface p-8 md:p-10"
      >
        <div className="flex items-center gap-3 text-accent mb-5">
          <CheckIcon size={20} />
          <span className="text-meta">Inquiry sent</span>
        </div>
        <h2 className="text-h2 font-medium text-ink">
          Thank you, {name.trim()}.
        </h2>
        <p className="mt-4 text-body text-ink-muted max-w-[46ch]">
          {serverMessage}
        </p>
        <div className="mt-8 border-t border-line pt-6 text-[0.875rem] text-ink-muted space-y-1">
          <p>Reply address: {email.trim()}</p>
          {selectedServices.length > 0 ? (
            <p>
              Selected:{" "}
              {selectedServices
                .map((id) => services.find((s) => s.id === id)?.shortTitle ?? id)
                .join(", ")}
            </p>
          ) : null}
        </div>
        <div className="mt-8">
          <Button type="button" variant="secondary" onClick={handleReset}>
            Send another inquiry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-line bg-surface p-6 sm:p-8 lg:p-10 space-y-8"
      aria-busy={status === "loading"}
    >
      {/* Indeterminate amber loading hairline */}
      <div
        aria-hidden="true"
        className="relative -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 lg:-mx-10 lg:-mt-10 h-[2px] overflow-hidden bg-line"
      >
        {status === "loading" ? (
          <div className="h-full w-1/3 bg-accent animate-indeterminate" />
        ) : null}
      </div>

      {/* Error banner */}
      {status === "error" && serverMessage ? (
        <div
          key={nudgeKey}
          role="alert"
          className="animate-nudge flex items-start gap-3 border border-accent bg-bg p-4 text-[0.9375rem] text-ink"
        >
          <AlertIcon size={18} className="text-accent shrink-0 mt-0.5" />
          <span>{serverMessage}</span>
        </div>
      ) : null}

      {/* Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-meta text-ink-muted mb-2"
          >
            Name <span className="text-accent">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "error-name" : undefined}
            placeholder="Your full name"
            className={[
              "min-h-[48px] w-full bg-transparent border-b py-3 text-[1rem] text-ink placeholder:text-ink-muted/60 focus:outline-none transition-colors duration-200",
              errors.name
                ? "border-accent"
                : "border-line focus:border-accent",
            ].join(" ")}
          />
          {errors.name ? (
            <p id="error-name" className="mt-2 text-[0.8125rem] text-accent">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-meta text-ink-muted mb-2"
          >
            Email <span className="text-accent">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "error-email" : undefined}
            placeholder="name@company.com"
            className={[
              "min-h-[48px] w-full bg-transparent border-b py-3 text-[1rem] text-ink placeholder:text-ink-muted/60 focus:outline-none transition-colors duration-200",
              errors.email
                ? "border-accent"
                : "border-line focus:border-accent",
            ].join(" ")}
          />
          {errors.email ? (
            <p id="error-email" className="mt-2 text-[0.8125rem] text-accent">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      {/* Company & Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <label
            htmlFor="contact-company"
            className="block text-meta text-ink-muted mb-2"
          >
            Company / brand (optional)
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company name"
            className="min-h-[48px] w-full bg-transparent border-b border-line focus:border-accent py-3 text-[1rem] text-ink placeholder:text-ink-muted/60 focus:outline-none transition-colors duration-200"
          />
        </div>

        <div>
          <label
            htmlFor="contact-timeline"
            className="block text-meta text-ink-muted mb-2"
          >
            Timeline (optional)
          </label>
          <select
            id="contact-timeline"
            name="timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="min-h-[48px] w-full bg-surface border-b border-line focus:border-accent py-3 text-[1rem] text-ink focus:outline-none transition-colors duration-200 cursor-pointer"
          >
            <option value="" className="bg-bg text-ink-muted">
              Select a timeframe
            </option>
            {timelines.map((t) => (
              <option key={t} value={t} className="bg-bg text-ink">
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Services multi-select */}
      <fieldset>
        <legend className="text-meta text-ink-muted mb-4">
          Services of interest
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {services.map((s) => {
            const active = selectedServices.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleService(s.id)}
                className={[
                  "inline-flex min-h-[44px] items-center gap-2 border px-3.5 text-[0.875rem] transition-colors duration-200 cursor-pointer",
                  active
                    ? "border-accent bg-accent text-bg font-medium"
                    : "border-line bg-bg text-ink hover:border-ink-muted",
                ].join(" ")}
              >
                <span className="text-[0.6875rem] opacity-80">{s.number}</span>
                <span>{s.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Brief Textarea */}
      <div>
        <label
          htmlFor="contact-message"
          className="block text-meta text-ink-muted mb-2"
        >
          Project brief <span className="text-accent">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "error-message" : undefined}
          placeholder="Tell us what you are building, what channels you run today, or what feels disconnected."
          className={[
            "w-full bg-transparent border-b py-3 text-[1rem] leading-relaxed text-ink placeholder:text-ink-muted/60 focus:outline-none transition-colors duration-200 resize-y min-h-[120px]",
            errors.message
              ? "border-accent"
              : "border-line focus:border-accent",
          ].join(" ")}
        />
        {errors.message ? (
          <p id="error-message" className="mt-2 text-[0.8125rem] text-accent">
            {errors.message}
          </p>
        ) : null}
      </div>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          withArrow={status !== "loading"}
          disabled={status === "loading"}
        >
          {status === "loading" ? "Sending inquiry..." : "Send inquiry"}
        </Button>

        <p className="text-[0.8125rem] text-ink-muted">
          Required fields marked <span className="text-accent">*</span>
        </p>
      </div>
    </form>
  );
}
