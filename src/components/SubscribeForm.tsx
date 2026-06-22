"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Mail } from "lucide-react";

type SubscribeFormProps = {
  source?: string;
  compact?: boolean;
  title?: string;
  description?: string;
  buttonLabel?: string;
  loadingLabel?: string;
  placeholder?: string;
  successMessage?: string;
};

const netlifySubscribeFormName = "subscribe";
const netlifySubscribeEndpoint = "/netlify-forms.html";
const netlifySubscribeFunctionEndpoint = "/.netlify/functions/form-submission";

export function SubscribeForm({
  source = "calculator-factory",
  compact = false,
  title = "Получать новые калькуляторы",
  description = "Новые формулы, PDF-таблицы и подборки калькуляторов для бизнеса, финансов, ремонта, дома, авто и здоровья.",
  buttonLabel = "Подписаться",
  loadingLabel = "Сохраняем...",
  placeholder = "you@example.com",
  successMessage = "Готово. Отправим новые калькуляторы и PDF-таблицы формул."
}: SubscribeFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    formData.set("source", source);
    const submittedEmail = String(formData.get("email") ?? "").trim();
    const submittedSource = source;

    const encodedData = new URLSearchParams();
    formData.forEach((value, key) => {
      if (typeof value === "string") {
        encodedData.append(key, value);
      }
    });

    const response = await fetch(netlifySubscribeEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: encodedData.toString()
    });

    if (response.ok) {
      try {
        const telegramResponse = await fetch(netlifySubscribeFunctionEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: submittedEmail,
            source: submittedSource
          })
        });

        if (!telegramResponse.ok) {
          const details = await telegramResponse.text();
          console.error("Subscription notification failed:", telegramResponse.status, details);
        }
      } catch (error) {
        console.error("Subscription notification failed:", error);
      }

      setStatus("success");
      setEmail("");
      setMessage(successMessage);
    } else {
      setStatus("error");
      setMessage("Не получилось сохранить email. Проверьте адрес и попробуйте еще раз.");
    }
  }

  return (
    <form
      action={netlifySubscribeEndpoint}
      data-netlify="true"
      method="POST"
      name={netlifySubscribeFormName}
      onSubmit={onSubmit}
      className={compact ? "grid gap-3" : "surface-card grid gap-4 p-5"}
    >
      <input type="hidden" name="form-name" value={netlifySubscribeFormName} />
      <input type="hidden" name="source" value={source} />
      {!compact ? (
        <div>
          <p className="font-display text-xl font-black">{title}</p>
          <p className="mt-1 text-sm leading-6 text-[#526266]">{description}</p>
        </div>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={`email-${source}`}>
          Email
        </label>
        <input
          id={`email-${source}`}
          className="field"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={placeholder}
          required
        />
        <button className="primary-button shrink-0" disabled={status === "loading"} type="submit">
          <Mail size={17} aria-hidden />
          {status === "loading" ? loadingLabel : buttonLabel}
        </button>
      </div>
      {message ? (
        <p className={status === "error" ? "text-sm font-bold text-red-700" : "text-sm font-bold text-[#0f6b47]"}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
