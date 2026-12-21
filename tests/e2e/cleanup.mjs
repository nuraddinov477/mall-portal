// Shared cleanup for the e2e scripts. Test users are found by their e-mail
// (e2e-...@example.com), not by a list the script kept in memory, so a crash
// or an earlier failed run cannot leave one behind. Every step has its own
// try/catch: one failure never skips the rest. It reports what it could not remove.
export async function removeTestUsers(admin) {
  const left = [];
  try {
    const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw error;
    for (const u of data.users.filter((u) => /^e2e-.+@example\.com$/.test(u.email ?? ""))) {
      try {
        const { error: delErr } = await admin.auth.admin.deleteUser(u.id);
        if (delErr) throw delErr;
      } catch (e) {
        left.push(`${u.email}: ${e?.message ?? e}`);
      }
    }
  } catch (e) {
    left.push(`could not list users: ${e?.message ?? e}`);
  }
  console.log(left.length ? `CLEANUP FAILED, delete by hand in Supabase Auth:\n  ${left.join("\n  ")}` : "cleanup: no e2e test users left");
  return left.length === 0;
}
