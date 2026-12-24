"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Notice } from "@/components/ui/notice";

interface PayPalButtonsInstance {
  render: (el: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
}
interface PayPalNamespace {
  Buttons: (opts: {
    style?: Record<string, string | number | boolean>;
    createOrder: () => Promise<string>;
    onApprove: (data: { orderID: string }) => Promise<void>;
    onCancel?: () => void;
    onError?: (err: unknown) => void;
  }) => PayPalButtonsInstance;
}
declare global {
  interface Window {
    paypal?: PayPalNamespace;
  }
}

const SDK_ID = "paypal-sdk";

function loadSdk(clientId: string): Promise<PayPalNamespace> {
  if (window.paypal) return Promise.resolve(window.paypal);
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SDK_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");
    script.id = SDK_ID;
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture&components=buttons`;
    script.async = true;
    script.onload = () => (window.paypal ? resolve(window.paypal) : reject(new Error("PayPal SDK unavailable")));
    script.onerror = () => reject(new Error("PayPal SDK failed to load"));
    if (!existing) document.head.appendChild(script);
  });
}

type Status = { tone: "info" | "danger" | "warning"; title: string; body?: string } | null;

export function PayPalCheckout({ clientId, slug, coupon }: { clientId: string; slug: string; coupon?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [status, setStatus] = useState<Status>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let instance: PayPalButtonsInstance | null = null;
    loadSdk(clientId)
      .then((pp) => {
        if (cancelled || !ref.current) return;
        instance = pp.Buttons({
          style: { layout: "vertical", shape: "rect", label: "pay", height: 48 },
          createOrder: async () => {
            setStatus(null);
            const res = await fetch("/api/checkout/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ slug, coupon }),
            });
            const json = (await res.json()) as { id?: string; error?: string };
            if (!res.ok || !json.id) {
              setStatus({ tone: "danger", title: "Checkout couldn't start", body: json.error });
              throw new Error(json.error ?? "create failed");
            }
            return json.id;
          },
          onApprove: async ({ orderID }) => {
            setStatus({ tone: "info", title: "Confirming your payment with PayPal…" });
            const res = await fetch("/api/checkout/paypal/capture", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderID }),
            });
            const json = (await res.json()) as { orderId?: string; status?: string; error?: string };
            if (res.ok && json.orderId) {
              router.push(`/checkout/success?order=${json.orderId}`);
              return;
            }
            setStatus({ tone: "danger", title: "Payment not completed", body: json.error });
          },
          onCancel: () => setStatus({ tone: "warning", title: "Payment cancelled", body: "Nothing was charged. You can try again whenever you're ready." }),
          onError: () =>
            setStatus((s) => s ?? { tone: "danger", title: "PayPal hit an error", body: "Nothing was charged. Reload the page and try again." }),
        });
        return instance.render(ref.current);
      })
      .catch(() => !cancelled && setStatus({ tone: "danger", title: "PayPal couldn't load", body: "Check your connection or disable blockers for paypal.com, then reload." }))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
      instance?.close?.().catch(() => undefined);
    };
  }, [clientId, slug, coupon, router]);

  return (
    <div className="flex flex-col gap-4">
      {loading && <div className="skeleton h-28" aria-label="Loading PayPal" />}
      <div ref={ref} />
      <div aria-live="polite">{status && <Notice tone={status.tone} title={status.title}>{status.body}</Notice>}</div>
    </div>
  );
}
