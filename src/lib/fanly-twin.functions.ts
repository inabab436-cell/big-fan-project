import { createServerFn } from "@tanstack/react-start";
import { fanlyAuth } from "./fanly-auth.middleware";
import { getTwinResult, submitTwin } from "./fanly-twin.server";
import { twinInput } from "./twin";

export const submitTwinFn = createServerFn({ method: "POST" })
  .middleware([fanlyAuth])
  .inputValidator((data) => twinInput.parse(data))
  .handler(async ({ data, context }) => submitTwin(context.userId, data.artistId, data.answers));

export const twinResultFn = createServerFn({ method: "GET" })
  .middleware([fanlyAuth])
  .handler(async ({ context }) => getTwinResult(context.userId));
