"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Plus } from "lucide-react";

type CreatedIdea = {
  slug: string;
  title: string;
};

const defaults = {
  title: "",
  slug: "",
  description: "",
  investmentMin: "300000",
  investmentMax: "850000",
  paybackMonthsMin: "6",
  paybackMonthsMax: "14",
  profitMonthlyMin: "80000",
  profitMonthlyMax: "240000",
  risks: "",
  difficulty: "MEDIUM",
  category: "Новая категория",
  experienceLevel: "BEGINNER",
  hoursPerWeekMin: "12",
  online: false
};

export function AdminIdeaForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [createdIdea, setCreatedIdea] = useState<CreatedIdea | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    setCreatedIdea(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: String(formData.get("title") ?? ""),
      slug: String(formData.get("slug") ?? ""),
      description: String(formData.get("description") ?? ""),
      investmentMin: Number(formData.get("investmentMin")),
      investmentMax: Number(formData.get("investmentMax")),
      paybackMonthsMin: Number(formData.get("paybackMonthsMin")),
      paybackMonthsMax: Number(formData.get("paybackMonthsMax")),
      profitMonthlyMin: Number(formData.get("profitMonthlyMin")),
      profitMonthlyMax: Number(formData.get("profitMonthlyMax")),
      risks: String(formData.get("risks") ?? ""),
      difficulty: String(formData.get("difficulty") ?? "MEDIUM"),
      category: String(formData.get("category") ?? ""),
      experienceLevel: String(formData.get("experienceLevel") ?? "BEGINNER"),
      hoursPerWeekMin: Number(formData.get("hoursPerWeekMin")),
      online: formData.get("online") === "on"
    };

    const response = await fetch("/api/admin/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      setStatus("error");
      setMessage(data.error ?? "Не удалось сохранить идею.");
      return;
    }

    setStatus("success");
    setMessage("Идея сохранена. SEO-страница доступна по новому URL.");
    setCreatedIdea(data.idea);
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="soft-panel grid gap-5 rounded-md p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="label">
          Название
          <input className="field" defaultValue={defaults.title} name="title" required />
        </label>
        <label className="label">
          Slug
          <input className="field" defaultValue={defaults.slug} name="slug" placeholder="new-business-idea" />
        </label>
        <label className="label md:col-span-2">
          Описание
          <textarea className="field min-h-28" defaultValue={defaults.description} name="description" required />
        </label>
        <label className="label">
          Инвестиции от
          <input className="field" defaultValue={defaults.investmentMin} name="investmentMin" required type="number" />
        </label>
        <label className="label">
          Инвестиции до
          <input className="field" defaultValue={defaults.investmentMax} name="investmentMax" required type="number" />
        </label>
        <label className="label">
          Окупаемость от, мес.
          <input className="field" defaultValue={defaults.paybackMonthsMin} name="paybackMonthsMin" required type="number" />
        </label>
        <label className="label">
          Окупаемость до, мес.
          <input className="field" defaultValue={defaults.paybackMonthsMax} name="paybackMonthsMax" required type="number" />
        </label>
        <label className="label">
          Прибыль от
          <input className="field" defaultValue={defaults.profitMonthlyMin} name="profitMonthlyMin" required type="number" />
        </label>
        <label className="label">
          Прибыль до
          <input className="field" defaultValue={defaults.profitMonthlyMax} name="profitMonthlyMax" required type="number" />
        </label>
        <label className="label md:col-span-2">
          Риски
          <textarea className="field min-h-24" defaultValue={defaults.risks} name="risks" required />
        </label>
        <label className="label">
          Сложность
          <select className="field" defaultValue={defaults.difficulty} name="difficulty">
            <option value="LOW">Низкая</option>
            <option value="MEDIUM">Средняя</option>
            <option value="HIGH">Высокая</option>
          </select>
        </label>
        <label className="label">
          Категория
          <input className="field" defaultValue={defaults.category} name="category" required />
        </label>
        <label className="label">
          Минимальный опыт
          <select className="field" defaultValue={defaults.experienceLevel} name="experienceLevel">
            <option value="BEGINNER">Без опыта</option>
            <option value="BASIC">Базовый опыт</option>
            <option value="PRO">Профи</option>
          </select>
        </label>
        <label className="label">
          Часов в неделю
          <input className="field" defaultValue={defaults.hoursPerWeekMin} name="hoursPerWeekMin" required type="number" />
        </label>
      </div>

      <label className="flex items-center gap-3 text-sm font-bold text-[#415054]">
        <input className="size-4 accent-[#34d399]" defaultChecked={defaults.online} name="online" type="checkbox" />
        Можно запускать онлайн
      </label>

      <button className="primary-button min-h-12" disabled={status === "loading"} type="submit">
        {status === "loading" ? <Loader2 className="animate-spin" size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
        Добавить идею
      </button>

      {message ? (
        <div className={status === "success" ? "surface-card flex items-center gap-3 p-4 text-[#0f6b47]" : "text-sm font-bold text-red-700"}>
          {status === "success" ? <CheckCircle2 size={18} aria-hidden /> : null}
          <span className="font-bold">{message}</span>
          {createdIdea ? (
            <Link className="ml-auto font-black underline" href={`/business/${createdIdea.slug}`}>
              Открыть
            </Link>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
