"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import { BusinessCard } from "@/components/BusinessCard";
import { SubscribeForm } from "@/components/SubscribeForm";
import type { BusinessIdea } from "@/data/business-ideas";

type Match = BusinessIdea & {
  score: number;
  reasons: string[];
};

type FormState = {
  budget: string;
  country: string;
  city: string;
  experience: "beginner" | "basic" | "pro";
  hoursPerWeek: string;
};

const initialState: FormState = {
  budget: "500000",
  country: "Россия",
  city: "Москва",
  experience: "beginner",
  hoursPerWeek: "15"
};

export function LeadForm() {
  const [form, setForm] = useState<FormState>(initialState);
  const [matches, setMatches] = useState<Match[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setError("");

    const response = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        budget: Number(form.budget),
        hoursPerWeek: Number(form.hoursPerWeek)
      })
    });

    if (!response.ok) {
      setStatus("error");
      setError("Проверьте поля: бюджет, город и время должны быть заполнены.");
      return;
    }

    const data = (await response.json()) as { matches: Match[] };
    setMatches(data.matches);
    setStatus("success");
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={onSubmit} className="soft-panel reveal grid gap-5 rounded-md p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="label">
            Бюджет
            <input
              className="field"
              inputMode="numeric"
              min="1"
              name="budget"
              onChange={(event) => updateField("budget", event.target.value)}
              placeholder="500000"
              required
              type="number"
              value={form.budget}
            />
          </label>
          <label className="label">
            Страна
            <input
              className="field"
              name="country"
              onChange={(event) => updateField("country", event.target.value)}
              placeholder="Россия"
              required
              value={form.country}
            />
          </label>
          <label className="label">
            Город
            <input
              className="field"
              name="city"
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="Москва"
              required
              value={form.city}
            />
          </label>
          <label className="label">
            Опыт
            <select
              className="field"
              name="experience"
              onChange={(event) => updateField("experience", event.target.value as FormState["experience"])}
              value={form.experience}
            >
              <option value="beginner">Без опыта</option>
              <option value="basic">Есть базовый опыт</option>
              <option value="pro">Опытный предприниматель</option>
            </select>
          </label>
          <label className="label md:col-span-2">
            Количество часов в неделю
            <input
              className="field"
              inputMode="numeric"
              max="120"
              min="1"
              name="hoursPerWeek"
              onChange={(event) => updateField("hoursPerWeek", event.target.value)}
              placeholder="15"
              required
              type="number"
              value={form.hoursPerWeek}
            />
          </label>
        </div>

        <button className="primary-button min-h-12" disabled={status === "loading"} type="submit">
          {status === "loading" ? <Loader2 className="animate-spin" size={18} aria-hidden /> : <Search size={18} aria-hidden />}
          Подобрать бизнес
        </button>

        {error ? <p className="text-sm font-bold text-red-700">{error}</p> : null}
      </form>

      {matches.length > 0 ? (
        <section className="grid gap-4" aria-live="polite">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-black uppercase tracking-normal text-[#667275]">
                <Sparkles size={16} aria-hidden /> Лучшие совпадения
              </p>
              <h2 className="font-display text-2xl font-black">Топ-{matches.length} вариантов под ваши условия</h2>
            </div>
            <SubscribeForm source="match-results" compact />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {matches.map((idea) => (
              <BusinessCard key={idea.slug} idea={idea} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
