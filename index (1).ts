import { withSupabase } from "npm:@supabase/server@1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

const publicHandler = withSupabase({ auth: "none" }, async (req, ctx) => {
  if (req.method !== "POST") return json({ error: "طريقة الطلب غير مدعومة" }, 405);
  try {
    const admin = ctx.supabaseAdmin;
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "classes") {
      const { data, error } = await admin.from("school_data").select("payload").eq("record_type", "class");
      if (error) return json({ error: error.message }, 500);
      const classes = [...new Set((data || []).map((row: { payload: Record<string, unknown> }) => String(row.payload?.name || "").trim()).filter(Boolean))].sort();
      return json({ classes });
    }
    if (action !== "register") return json({ error: "العملية غير معروفة" }, 400);

    const parentName = String(body.display_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const idNo = String(body.id_no || "").replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).trim();
    const children = Array.isArray(body.children) ? body.children : [];
    if (!parentName || parentName.length > 120) return json({ error: "اكتب اسم ولي الأمر كاملاً" }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "البريد الإلكتروني غير صحيح" }, 400);
    if (password.length < 10 || password.length > 128) return json({ error: "كلمة المرور يجب ألا تقل عن 10 خانات" }, 400);
    if (!/^[0-9+\s()-]{7,20}$/.test(phone)) return json({ error: "رقم الجوال غير صحيح" }, 400);
    if (!/^[12][0-9]{9}$/.test(idNo)) return json({ error: "رقم الهوية يجب أن يتكون من 10 أرقام ويبدأ بـ 1 أو 2" }, 400);
    if (children.length < 1 || children.length > 10) return json({ error: "أضف طالباً واحداً على الأقل وبحد أقصى 10 طلاب" }, 400);

    const normalizedChildren = children.map((child: Record<string, unknown>) => ({
      name: String(child.name || "").trim(),
      class_name: String(child.class_name || "").trim(),
      id_no: String(child.id_no || "").replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).trim(),
    }));
    if (normalizedChildren.some(child => !child.name || child.name.length > 120 || !child.class_name ||
      (child.id_no && !/^[12][0-9]{9}$/.test(child.id_no)))) {
      return json({ error: "تحقق من اسم كل طالب وفصله ورقم هويته إن أُدخل" }, 400);
    }

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateError } = await admin.from("parent_signup_requests")
      .select("id", { count: "exact", head: true }).gte("submitted_at", since);
    if (rateError) return json({ error: rateError.message }, 500);
    if ((count || 0) >= 50) return json({ error: "وصلت طلبات التسجيل إلى الحد المؤقت. حاول لاحقاً أو تواصل مع المدرسة." }, 429);

    const [{ data: parentMatch, error: parentError }, { data: pendingEmail, error: emailError },
      { data: pendingId, error: idError }] = await Promise.all([
      admin.from("user_profiles").select("id").eq("id_no", idNo).limit(1),
      admin.from("parent_signup_requests").select("id").eq("status", "pending").eq("email", email).limit(1),
      admin.from("parent_signup_requests").select("id").eq("status", "pending").eq("id_no", idNo).limit(1),
    ]);
    if (parentError || emailError || idError) return json({ error: "تعذر التحقق من بيانات التسجيل. حاول لاحقاً." }, 500);
    if (parentMatch?.length) return json({ error: "رقم الهوية مرتبط مسبقاً بحساب ولي أمر. تواصل مع الإدارة." }, 409);
    if (pendingEmail?.length || pendingId?.length) return json({ error: "يوجد طلب تسجيل معلّق بهذا البريد أو رقم الهوية." }, 409);
    if (normalizedChildren.some(child => child.id_no) && new Set(normalizedChildren.filter(child => child.id_no).map(child => child.id_no)).size !== normalizedChildren.filter(child => child.id_no).length) {
      return json({ error: "رقم هوية أحد الأبناء مكرر في الطلب." }, 400);
    }

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { display_name: parentName, role: "pending_parent" },
    });
    if (createError || !created.user) return json({ error: createError?.message || "تعذر إنشاء طلب الدخول" }, 400);
    const { error: requestError } = await admin.from("parent_signup_requests").insert({
      user_id: created.user.id, email, username: email, display_name: parentName,
      phone, id_no: idNo, children: normalizedChildren, status: "pending",
    });
    if (requestError) {
      await admin.auth.admin.deleteUser(created.user.id);
      return json({ error: requestError.message || "تعذر حفظ طلب التسجيل" }, 400);
    }
    return json({ ok: true, status: "pending", email });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "حدث خطأ غير متوقع" }, 500);
  }
});

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  return publicHandler(req);
});
