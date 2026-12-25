// Silver State Notary appointment request handler (Cloudflare Pages Function)
// Env: CONTACT_DB (D1 binding), NOTIFY_EMAIL, EMAIL_FROM,
//      CF_ACCOUNT_ID, CF_EMAIL_API_TOKEN (secret), TURNSTILE_SECRET_KEY (secret)
const FIELDS = ["name","phone","email","date","time","location","signers","service","message"];
const REQUIRED = ["name","phone","email","date","time","location","signers","service"];

export async function onRequestPost({ request, env }) {
  const form = await request.formData();
  if (form.get("bot-field")) return Response.redirect(new URL("/success/", request.url), 303);
  const data = {};
  for (const f of FIELDS) data[f] = String(form.get(f) || "").trim().slice(0, 2000);
  for (const f of REQUIRED) if (!data[f]) return new Response("Missing required field: " + f, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) return new Response("Invalid email", { status: 400 });

  if (env.TURNSTILE_SECRET_KEY) {
    const token = form.get("cf-turnstile-response");
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token || "" }),
    }).then(r => r.json()).catch(() => ({ success: false }));
    if (!verify.success) return new Response("Verification failed", { status: 400 });
  }

  await env.CONTACT_DB.prepare(
    `CREATE TABLE IF NOT EXISTS silverstate_appointments (
       id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL,
       name TEXT, phone TEXT, email TEXT, date TEXT, time TEXT,
       location TEXT, signers TEXT, service TEXT, message TEXT)`
  ).run();
  const created = new Date().toISOString();
  await env.CONTACT_DB.prepare(
    `INSERT INTO silverstate_appointments (created_at,name,phone,email,date,time,location,signers,service,message)
     VALUES (?,?,?,?,?,?,?,?,?,?)`
  ).bind(created, data.name, data.phone, data.email, data.date, data.time, data.location, data.signers, data.service, data.message).run();

  if (env.CF_EMAIL_API_TOKEN && env.NOTIFY_EMAIL) {
    const text = ["New Silver State Notary appointment request", "",
      `Name: ${data.name}`, `Phone: ${data.phone}`, `Email: ${data.email}`,
      `Date: ${data.date} ${data.time}`, `Location: ${data.location}`,
      `Signers: ${data.signers}`, `Service: ${data.service}`, "", data.message].join("\n");
    const emailRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.CF_EMAIL_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: env.NOTIFY_EMAIL,
        subject: `Appointment request: ${data.name} on ${data.date}`, text }),
    }).catch(e => ({ status: 0, text: async () => String(e) }));
    const emailBody = (await emailRes.text()).slice(0, 500);
    console.log("email_send_status", emailRes.status, emailBody);
    try { await env.CONTACT_DB.prepare("ALTER TABLE silverstate_appointments ADD COLUMN email_status TEXT").run(); } catch {}
    await env.CONTACT_DB.prepare("UPDATE silverstate_appointments SET email_status=? WHERE created_at=?").bind(emailRes.status + " " + emailBody, created).run();
  }
  return Response.redirect(new URL("/success/", request.url), 303);
}
