// Emergency exit for 2FA (Stage 5.8): takes the second factor off ONE staff member who
// lost their phone, when no other superadmin can do it in the panel (docs/DEPLOY.md, 3.5).
//
//   node --env-file=.env.local scripts/reset-2fa.mjs xodim@example.com             only shows
//   node --env-file=.env.local scripts/reset-2fa.mjs xodim@example.com --confirm   takes it off
//
// The password stays as it is. Plain fetch, no packages: in an emergency it must also work
// without `npm install` and on any Node from version 20.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const secret = process.env.SUPABASE_SECRET_KEY;
const args = process.argv.slice(2);
const confirmed = args.includes("--confirm");
const emails = args.filter((a) => a !== "--confirm");
const email = emails[0]?.trim().toLowerCase();

function stop(message) {
  console.error(message);
  process.exit(1);
}
if (!url || !secret) stop("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
if (emails.length !== 1 || !email.includes("@")) stop("Usage: node --env-file=.env.local scripts/reset-2fa.mjs <email> [--confirm]");

async function call(method, path, body) {
  let response;
  try {
    response = await fetch(url + path, {
      method,
      headers: { apikey: secret, authorization: `Bearer ${secret}`, "content-type": "application/json" },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    stop(`Could not reach ${new URL(url).host}: ${error.cause?.code ?? error.name}`);
  }
  if (!response.ok) stop(`${method} ${path.split("?")[0]} failed: ${response.status}`);
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

let user;
for (let page = 1; !user; page++) {
  const { users } = await call("GET", `/auth/v1/admin/users?per_page=1000&page=${page}`);
  user = users.find((u) => u.email?.toLowerCase() === email);
  if (users.length < 1000) break;
}
if (!user) stop(`No login with this email on ${new URL(url).host}.`);

const factorsPath = `/auth/v1/admin/users/${user.id}/factors`;
const factors = await call("GET", factorsPath);
console.log(`Database: ${new URL(url).host}`);
console.log(`User ${user.id}: ${factors.filter((f) => f.status === "verified").length} working second factor(s), ${factors.length} in all.`);
if (factors.length === 0) {
  console.log("Nothing to take off: this person signs in with the password only.");
} else if (!confirmed) {
  console.log("Nothing changed yet. Run it again with --confirm to take the second factor off.");
} else {
  for (const factor of factors) await call("DELETE", `${factorsPath}/${factor.id}`);
  const left = await call("GET", factorsPath);
  if (left.length > 0) stop(`${left.length} second factor(s) are still there. Run it again.`);
  console.log("Done: this person signs in with the password only. Ask them to connect the new phone in the panel.");
  // The change log says "system" for it. Last, so a problem here never keeps the person locked out.
  await call("POST", "/rest/v1/audit_log", { table_name: "staff_2fa", row_key: user.id, action: "delete" });
  console.log("Written to the change log.");
}
