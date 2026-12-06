// POST /functions/v1/portal-order-notify – mejlar företaget när en kund har lagt en beställning i kundportalen.
// Anropas av portalen direkt efter att ordern skapats. Åtkomsten kontrolleras med kundens egen behörighet
// (portal_order_document), ordern måste komma från portalen och varje order aviseras högst en gång.
import { z } from "zod";
import { adminClient, appUrl, handler, HttpError, json, rateLimit, readJson, requireUser } from "../_shared/http.ts";
import { emailConfigured, sendEmail, textToHtml } from "../_shared/email.ts";
import { formatSEK } from "../_shared/pricing.ts";

const Body = z.object({ customer_id: z.string().uuid(), order_id: z.string().uuid() });

Deno.serve(handler(["POST"], async (req) => {
  const user = await requireUser(req);
  const parsed = Body.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, "Ogiltig förfrågan");
  await rateLimit(`portal-notify:${user.userId}`, 30, 3600);
  const { customer_id, order_id } = parsed.data;

  // Kundens egen behörighet avgör om ordern får läsas
  const { data: doc, error } = await user.db.rpc("portal_order_document", { cust: customer_id, oid: order_id });
  if (error || !doc) throw new HttpError(404, "Ordern hittades inte");

  const admin = adminClient();
  const { data: order } = await admin.from("orders").select("id,organization_id,number,source,status,total,requested_delivery_date,customer_reference")
    .eq("id", order_id).eq("customer_id", customer_id).maybeSingle();
  if (!order || order.source !== "portal" || order.status !== "pending_approval") return json(req, { notified: false, reason: "not_applicable" });

  const { data: settings } = await admin.from("organization_settings").select("notifications").eq("organization_id", order.organization_id).single();
  if ((settings?.notifications as { portal_order_email?: boolean } | null)?.portal_order_email === false) return json(req, { notified: false, reason: "disabled" });
  if (!emailConfigured()) return json(req, { notified: false, reason: "demo" });

  // Högst en avisering per order
  const { data: already } = await admin.from("activity_logs").select("id").eq("organization_id", order.organization_id)
    .eq("action", "order.portal_notified").eq("entity_id", order_id).limit(1);
  if (already?.length) return json(req, { notified: false, reason: "already_sent" });

  const { data: org } = await admin.from("organizations").select("name,email").eq("id", order.organization_id).single();
  let recipients: string[] = org?.email ? [org.email] : [];
  if (!recipients.length) {
    const { data: admins } = await admin.from("organization_members").select("email").eq("organization_id", order.organization_id).eq("role", "admin").limit(3);
    recipients = (admins ?? []).map((a) => a.email as string | null).filter((e): e is string => !!e);
  }
  if (!recipients.length) return json(req, { notified: false, reason: "no_recipient" });

  const d = doc as { customer: { name: string }; items: { description: string; quantity: number; unit: string }[] };
  const lines = d.items.slice(0, 30).map((i) => `• ${Number(i.quantity).toLocaleString("sv-SE")} ${i.unit} ${i.description}`).join("\n");
  const url = `${appUrl()}/app/bestallningar/${order.id}`;
  const text = `${d.customer.name} har lagt beställning ${order.number} i kundportalen.\n\n${lines}${d.items.length > 30 ? `\n… och ${d.items.length - 30} rader till` : ""}\n\n` +
    `Totalt: ${formatSEK(Number(order.total), { decimals: true })} inkl. moms` +
    (order.requested_delivery_date ? `\nÖnskad leverans: ${order.requested_delivery_date}` : "") +
    (order.customer_reference ? `\nKundens referens: ${order.customer_reference}` : "") +
    `\n\nBeställningen väntar på ditt godkännande. Inget bekräftas till kunden förrän du har godkänt den.`;
  let sent = 0;
  for (const to of recipients) {
    const res = await sendEmail({ to, subject: `Ny beställning ${order.number} från ${d.customer.name}`, text: `${text}\n\n${url}`,
      html: textToHtml(text, { cta: { label: "Öppna beställningen", url } }) });
    if (res.status === "sent") sent++;
    else console.error("portal_notify_failed", res);
  }
  if (sent) {
    await admin.from("activity_logs").insert({ organization_id: order.organization_id, actor_id: null, action: "order.portal_notified",
      entity_type: "order", entity_id: order_id, details: { number: order.number, recipients: sent } });
  }
  return json(req, { notified: sent > 0 });
}));
