"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileImage, Loader2, UploadCloud } from "lucide-react";
import type { Order } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { data } from "@/lib/data";
import { uploadReceipt } from "@/lib/firebase/upload";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function ReceiptUploader({
  order,
  onUploaded,
  compact = false,
}: {
  order: Order;
  onUploaded?: (order: Order) => void;
  compact?: boolean;
}) {
  const { user } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [reference, setReference] = useState(order.reference ?? "");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const submitted = order.paymentStatus === "submitted" || order.paymentStatus === "verified";

  async function handleSubmit() {
    if (!file) {
      toast({ title: "Choose your receipt first", tone: "error" });
      return;
    }
    if (!user) {
      toast({ title: "Please sign in again", tone: "error" });
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadReceipt(file, { orderId: order.id, uid: user.uid });
      await data.submitReceipt(order.id, {
        receiptUrl: uploaded.url,
        receiptName: uploaded.name,
        reference: reference.trim(),
      });
      const fresh = await data.getOrder(order.id);
      if (fresh) onUploaded?.(fresh);
      toast({
        title: "Receipt submitted",
        description: "We'll verify it and start baking. You'll see the update in your order tracker.",
      });
      setFile(null);
    } catch (err: any) {
      toast({ title: "Upload failed", description: err?.message ?? "Please try again.", tone: "error" });
    } finally {
      setUploading(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-emerald-800">
          <CheckCircle2 className="size-4" /> Receipt submitted
        </p>
        <p className="mt-1 text-xs leading-relaxed text-emerald-800/70">
          {order.paymentStatus === "verified"
            ? "Payment verified — your order is confirmed."
            : "We're checking your payment now. This usually takes under an hour during bakery hours."}
        </p>
        {order.receiptUrl && order.receiptUrl.startsWith("data:image") && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={order.receiptUrl}
            alt="Submitted payment receipt"
            className="mt-3 max-h-52 rounded-xl border border-emerald-200 object-contain"
          />
        )}
        {order.receiptName && !order.receiptUrl?.startsWith("data:image") && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-800">
            <FileImage className="size-3.5" /> {order.receiptName}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border border-chocolate/12 bg-[#fffdf9]", compact ? "p-4" : "p-5")}>
      <p className="text-sm font-bold text-espresso">Upload your proof of payment</p>
      <p className="mt-0.5 text-xs text-chocolate/50">
        Screenshot or photo of your GCash / bank transfer confirmation. Max 5 MB.
      </p>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) setFile(dropped);
        }}
        className={cn(
          "mt-3 flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition",
          dragging ? "border-caramel bg-crust/10" : "border-chocolate/15 bg-parchment/25 hover:border-caramel/60 hover:bg-parchment/40",
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-crust/15 text-maple">
          <UploadCloud className="size-5" />
        </span>
        {file ? (
          <>
            <span className="text-sm font-bold text-espresso">{file.name}</span>
            <span className="text-[0.7rem] text-chocolate/45">
              {(file.size / 1024 / 1024).toFixed(2)} MB · tap to change
            </span>
          </>
        ) : (
          <>
            <span className="text-sm font-semibold text-chocolate/70">Tap to choose a file</span>
            <span className="text-[0.7rem] text-chocolate/40">or drag and drop it here</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <label className="field-label mt-4">Reference number (optional)</label>
      <input
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="e.g. GC-88231094"
        className="field"
      />

      <button
        onClick={handleSubmit}
        disabled={uploading || !file}
        className="btn btn-primary mt-4 w-full"
      >
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
        {uploading ? "Uploading receipt…" : "Submit receipt"}
      </button>
    </div>
  );
}
