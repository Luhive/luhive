import { useEffect } from "react";
import { useFetcher } from "react-router";
import { Receipt } from "lucide-react";
import { Button } from "~/shared/components/ui/button";
import { useInvalidateEventRegistrationQuery } from "~/modules/events/hooks/use-event-registration-query";

type PaymentActionData = { success: boolean; error?: string; message?: string };

export function ManualPaymentActions({
  registrationId,
  eventId,
  hasReceipt,
}: {
  registrationId: string;
  eventId: string;
  hasReceipt: boolean;
}) {
  const fetcher = useFetcher<PaymentActionData>();
  const invalidate = useInvalidateEventRegistrationQuery(eventId);
  const isBusy = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data?.success) {
      invalidate();
    }
  }, [fetcher.state, fetcher.data, invalidate]);

  function uploadReceipt(file: File) {
    const body = new FormData();
    body.set("intent", "upload-receipt");
    body.set("registrationId", registrationId);
    body.set("receipt", file);
    fetcher.submit(body, {
      method: "post",
      action: "/api/events/ticket-payment",
      encType: "multipart/form-data",
    });
  }

  return (
    <div className="flex w-full flex-col gap-2">
      {hasReceipt ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Receipt className="h-3.5 w-3.5 shrink-0" />
          Receipt sent. The organiser will confirm your spot soon.
        </p>
      ) : null}

      <Button asChild size="sm" className="w-full" disabled={isBusy}>
        <label className={isBusy ? "pointer-events-none opacity-70" : "cursor-pointer"}>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
            className="sr-only"
            disabled={isBusy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) uploadReceipt(file);
            }}
          />
          <Receipt className="h-4 w-4" />
          {isBusy ? "Sending…" : hasReceipt ? "Replace receipt" : "Upload receipt"}
        </label>
      </Button>

      {fetcher.data && !fetcher.data.success ? (
        <p className="text-xs text-destructive">{fetcher.data.error}</p>
      ) : null}
    </div>
  );
}
