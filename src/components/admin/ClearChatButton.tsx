import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { panelClearChatFn } from "@/lib/fanly-admin.functions";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { smallButton } from "./parts";

/** Clears one chat from the owner's panel, on the second tap. The fans keep it. */
export function ClearChatButton({ chatId, onCleared }: { chatId: string; onCleared?: () => Promise<void> }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const clear = useServerFn(panelClearChatFn);
  const [sure, setSure] = useState(false);
  const clearing = useMutation({
    mutationFn: () => clear({ data: { chatId } }),
    onSuccess: async () => {
      toast(t.admin.cleared);
      await onCleared?.();
      await queryClient.invalidateQueries({ queryKey: ["panel"] });
    },
    onError: () => {
      setSure(false);
      toast(t.admin.clearFailed);
    },
  });

  return (
    <button
      type="button"
      disabled={clearing.isPending}
      className={cn(smallButton, sure ? "bg-destructive text-destructive-foreground active:bg-destructive/90" : "text-destructive")}
      onBlur={() => setSure(false)}
      onClick={() => (sure ? clearing.mutate() : setSure(true))}
    >
      <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
      {sure ? t.admin.clearSure : t.admin.clearChat}
    </button>
  );
}
