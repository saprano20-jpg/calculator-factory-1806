import { redirect } from "next/navigation";

type OrderPageProps = {
  searchParams: Promise<{ business?: string }>;
};

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const { business } = await searchParams;

  redirect(`/checkout?business=${business ?? "ozon-pvz"}`);
}
