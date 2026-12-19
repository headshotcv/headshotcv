import { Suspense } from "react";
import { Checkout } from "@/components/auth/Checkout";
import { isWhopConfigured } from "@/lib/whop/server";
export const metadata = { title: "Abonnement" };
export default function Page() {
  return <Suspense><Checkout paymentReady={isWhopConfigured} /></Suspense>;
}
