    // ---------------- customers (people who signed in with Google) ----------------
    if (action === "customers" && req.method === "GET") {
      // deno-lint-ignore no-explicit-any
      const users: any[] = [];
      for (let page = 1; page <= 10; page++) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
        if (error) return json({ error: error.message }, 500);
        users.push(...data.users);
        if (data.users.length < 200) break;
      }
      const { data: orders } = await supabase
        .from("orders")
        .select("user_id, total, status")
        .not("user_id", "is", null);
      const stats = new Map<string, { count: number; spent: number }>();
      for (const o of (orders ?? []) as Array<{ user_id: string; total: number; status: string }>) {
        const s = stats.get(o.user_id) ?? { count: 0, spent: 0 };
        s.count += 1;
        if (o.status !== "cancelled") s.spent += Number(o.total) || 0;
        stats.set(o.user_id, s);
      }
      const customers = users
        .map((u) => ({
          id: u.id,
          email: u.email ?? "",
          name: u.user_metadata?.full_name || u.user_metadata?.name || "",
          avatar: u.user_metadata?.avatar_url || u.user_metadata?.picture || "",
          provider: u.app_metadata?.provider ?? "",
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null,
          orders: stats.get(u.id)?.count ?? 0,
          spent: stats.get(u.id)?.spent ?? 0,
        }))
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      return json({ customers });
    }

