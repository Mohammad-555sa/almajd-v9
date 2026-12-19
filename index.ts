import { withSupabase } from "npm:@supabase/server@1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

async function handlePrayerAction(admin: any, actor: any, actorId: string, body: any) {
  const action=String(body.action||"");
  const {data:settingsRow,error:settingsError}=await admin.from("school_data").select("payload").eq("id","settings:main").eq("record_type","settings").maybeSingle();
  if(settingsError)return json({error:settingsError.message},400);
  const schoolSettings=settingsRow?.payload?.settings||{}, cfg=schoolSettings.prayer||{};
  const customId=(schoolSettings.customRoleAccounts||{})[actorId];
  const custom=(schoolSettings.customRoles||[]).find((x:any)=>x.id===customId);
  const rolePermissions=(schoolSettings.perms||{})[actor.role]||{};
  const canPrayer=actor.role==="admin"||(custom?custom.permissions?.prayer===true:(Object.prototype.hasOwnProperty.call(rolePermissions,"prayer")?rolePermissions.prayer===true:["teacher","screen","supervisor"].includes(actor.role)));
  if(!canPrayer)return action==="prayer-sync"?json({ok:true,canPrayer:false}):json({error:"ليس لديك صلاحية استخدام استدعاء الصلاة"},403);
  const serverNow=new Date(), nowIso=serverNow.toISOString(), nowMs=serverNow.getTime();
  const dateParts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(serverNow).reduce((o:any,x:any)=>(o[x.type]=x.value,o),{});
  const date=String(dateParts.year)+"-"+String(dateParts.month)+"-"+String(dateParts.day);
  const prefix="message:prayer:"+date+":";
  if(body.date&&body.date!==date)return json({error:"تاريخ الطلب قديم؛ حدّث الصفحة وحاول مجدداً"},409);
  const riyadhEpoch=(day:string,clock:string)=>{
    const d=day.split("-").map(Number), t=String(clock||"00:00").split(":").map(Number);
    return Date.UTC(d[0],d[1]-1,d[2],(t[0]||0)-3,t[1]||0,0);
  };
  const minOf=(clock:string)=>{const t=String(clock||"00:00").split(":").map(Number);return (t[0]||0)*60+(t[1]||0);};
  const makeRows=async(baseMs:number,automatic:boolean)=>{
    const plan=Array.isArray(cfg.plan)?cfg.plan.slice().sort((x:any,y:any)=>(+x.order||0)-(+y.order||0)):[];
    if(!cfg.enabled)return {error:"فعّل جدولة الصلاة واحفظ الإعدادات أولاً"};
    if(!plan.length)return {error:"لا توجد فصول في خطة استدعاء الصلاة"};
    const {data:prior,error:priorError}=await admin.from("school_data").select("id").like("id",prefix+"%").limit(1);
    if(priorError)return {error:priorError.message};
    if(prior?.length)return {error:"تم إنشاء جدول استدعاء الصلاة لهذا اليوم مسبقاً"};
    let offset=0,lastGroup="";
    const rows=plan.map((item:any,index:number)=>{
      const group=String(item.group||"الدفعة الأولى");
      if(index>0)offset+=(group===lastGroup?(+cfg.intervalMin||2):(+cfg.batchGapMin||4))*60000;
      lastGroup=group;
      const scheduledAt=new Date(baseMs+offset).toISOString();
      const prepAt=new Date(baseMs+offset-Math.max(0,+cfg.prepMin||0)*60000).toISOString();
      const status=nowMs>=Date.parse(scheduledAt)?"called":nowMs>=Date.parse(prepAt)?"prep":"waiting";
      const id=prefix+encodeURIComponent(String(item.className||""));
      const payload={
        id:id.slice(8),kind:"prayer",date,className:String(item.className||""),group,order:+item.order||index+1,
        teacherId:String(item.teacherId||""),teacherName:String(item.teacherName||""),
        status,active:true,scheduledAt,prepAt,endTime:String(cfg.endTime||"13:00"),
        dua:String(cfg.dua||"اللهم أعنّا على ذكرك وشكرك وحسن عبادتك"),
        soundId:String(cfg.soundId||"b_soft"),voiceEnabled:cfg.voiceEnabled!==false,
        callText:String(cfg.callText||"حان الآن موعد نزول فصل {cls} بصحبة المعلم {teacher} إلى الوضوء والمصلى"),
        calledAt:status==="called"?nowIso:null,createdAt:nowIso,automatic
      };
      return {id,record_type:"message",parent_id:null,class_name:payload.className,payload,updated_by:actorId};
    });
    const {error}=await admin.from("school_data").upsert(rows,{onConflict:"id"});
    return error?{error:error.message}:{created:rows.length};
  };
  if(action==="prayer-start"){
    if(actor.role!=="admin")return json({error:"بدء الاستدعاء اليدوي متاح للإدارة فقط"},403);
    const currentLocal=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(serverNow);
    if(minOf(currentLocal)>=minOf(String(cfg.endTime||"13:00")))return json({error:"انتهى الوقت المحدد لاستدعاء الصلاة اليوم"},409);
    const result=await makeRows(nowMs,false);return result.error?json({error:result.error},409):json({ok:true,created:result.created});
  }
  if(action==="prayer-sync"){
    if(!cfg.enabled)return json({ok:true,disabled:true,canPrayer:true});
    const localTime=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Riyadh",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(serverNow);
    const nowMinute=minOf(localTime), startMinute=minOf(String(cfg.startTime||"12:00")), endMinute=minOf(String(cfg.endTime||"13:00"));
    const prepStart=Math.max(0,startMinute-Math.max(0,+cfg.prepMin||0));
    const {data:existing,error:queryError}=await admin.from("school_data").select("id,payload").eq("record_type","message").like("id",prefix+"%");
    if(queryError)return json({error:queryError.message},400);
    let rows=existing||[];
    if(!rows.length&&cfg.autoStart!==false&&nowMinute>=prepStart&&nowMinute<endMinute){
      const scheduledBase=riyadhEpoch(date,String(cfg.startTime||"12:00"));
      const result=await makeRows(scheduledBase,true);
      if(result.error&&result.error.indexOf("مسبقاً")<0)return json({error:result.error},400);
      const refreshed=await admin.from("school_data").select("id,payload").eq("record_type","message").like("id",prefix+"%");
      if(refreshed.error)return json({error:refreshed.error.message},400);rows=refreshed.data||[];
    }
    let changed=0;
    for(const row of rows){
      const p=row.payload||{};if(p.active===false)continue;
      const next={...p};let dirty=false;
      if(nowMinute>=endMinute){next.active=false;if(next.status!=="arrived")next.status="ended";next.endedAt=nowIso;dirty=true;}
      else if(nowMs>=Date.parse(p.scheduledAt||"9999-12-31T23:59:59Z")&&["waiting","prep"].includes(p.status)){next.status="called";next.calledAt=nowIso;dirty=true;}
      else if(nowMs>=Date.parse(p.prepAt||"9999-12-31T23:59:59Z")&&p.status==="waiting"){next.status="prep";dirty=true;}
      if(dirty){const {error}=await admin.from("school_data").update({payload:next,updated_at:nowIso,updated_by:actorId}).eq("id",row.id);if(error)return json({error:error.message},400);changed++;}
    }
    return json({ok:true,changed,canPrayer:true});
  }
  if(action==="prayer-end"){
    if(actor.role!=="admin")return json({error:"إنهاء وضع الصلاة متاح للإدارة فقط"},403);
    const {data:rows,error}=await admin.from("school_data").select("id,payload").eq("record_type","message").like("id",prefix+"%");
    if(error)return json({error:error.message},400);
    let changed=0;
    for(const row of rows||[]){const p=row.payload||{};if(p.active===false)continue;const next={...p,active:false,endedAt:nowIso};if(next.status!=="arrived")next.status="ended";const result=await admin.from("school_data").update({payload:next,updated_at:nowIso,updated_by:actorId}).eq("id",row.id);if(result.error)return json({error:result.error.message},400);changed++;}
    return json({ok:true,changed});
  }
  const className=String(body.className||"");
  if(!className)return json({error:"حدد الفصل"},400);
  const id=prefix+encodeURIComponent(className);
  const {data:row,error:rowError}=await admin.from("school_data").select("id,payload").eq("id",id).eq("record_type","message").maybeSingle();
  if(rowError||!row)return json({error:rowError?.message||"لا يوجد استدعاء لهذا الفصل اليوم"},404);
  const p=row.payload||{},next={...p};
  if(action==="prayer-call"){
    if(!["admin","supervisor"].includes(actor.role))return json({error:"النداء اليدوي متاح للمراقب أو الإدارة"},403);
    if(!p.active)return json({error:"جلسة الصلاة منتهية"},409);
    next.status="called";next.calledAt=nowIso;
  }else if(action==="prayer-left"){
    if(actor.role!=="teacher")return json({error:"تأكيد النزول متاح لمعلم الفصل فقط"},403);
    const assigned=[actor.class_name,...(actor.class_names||[])].filter(Boolean);
    if(!assigned.includes(className)||(p.teacherId&&p.teacherId!==actorId))return json({error:"هذا الفصل غير مرتبط بحسابك أو أنك لست المعلم المرافق"},403);
    if(p.status!=="called")return json({error:"يظهر زر تأكيد النزول بعد نداء الفصل"},409);
    next.status="onway";next.leftAt=nowIso;
  }else if(action==="prayer-arrive"){
    if(!["supervisor","admin"].includes(actor.role))return json({error:"تقييم الوصول متاح لمراقب المصلى أو الإدارة"},403);
    if(!["onway","called"].includes(p.status))return json({error:"يُقيّم الفصل بعد بدء نزوله"},409);
    const rating=String(body.rating||"");
    if(!["excellent","good","improve"].includes(rating))return json({error:"قيمة التقييم غير صحيحة"},400);
    next.status="arrived";next.arrivedAt=nowIso;next.rating=rating;next.ratingBy=actorId;
  }else return json({error:"أمر الصلاة غير معروف"},400);
  const {error:updateError}=await admin.from("school_data").update({payload:next,updated_at:nowIso,updated_by:actorId}).eq("id",id);
  if(updateError)return json({error:updateError.message},400);
  return json({ok:true,payload:next});
}

const userHandler = withSupabase({ auth: "user" }, async (req, ctx) => {
  if (req.method !== "POST") return json({ error: "طريقة الطلب غير مدعومة" }, 405);
  try {
    const actorId = String(ctx.userClaims?.id || ctx.userClaims?.sub || ctx.jwtClaims?.sub || '');
    if (!actorId) return json({ error: "يلزم تسجيل الدخول" }, 401);
    const { data: actor, error: actorError } = await ctx.supabase
      .from("user_profiles").select("id,role,class_name,class_names").eq("id", actorId).maybeSingle();
    if (actorError || !actor) return json({ error: "الحساب غير معروف أو لا يملك جلسة صالحة" }, 403);

    const body = await req.json();
    const action = String(body.action || "");
    const admin = ctx.supabaseAdmin;
    if (action.startsWith("prayer-")) return handlePrayerAction(admin, actor, actorId, body);
    if (actor.role !== "admin") return json({ error: "هذه العملية متاحة للإدارة فقط" }, 403);
    const allowedRoles = ["parent", "teacher", "supervisor", "screen", "counselor", "deputy"];

    if (action === "approve-parent-signup" || action === "reject-parent-signup") {
      const requestId = String(body.id || "");
      if (!/^[0-9a-f-]{36}$/i.test(requestId)) return json({ error: "معرّف الطلب غير صحيح" }, 400);
      const { data: signup, error: signupError } = await admin.from("parent_signup_requests")
        .select("*").eq("id", requestId).maybeSingle();
      if (signupError || !signup) return json({ error: "طلب التسجيل غير موجود" }, 404);
      if (signup.status !== "pending") return json({ error: "تمت مراجعة هذا الطلب مسبقاً" }, 409);

      if (action === "reject-parent-signup") {
        const { error } = await admin.from("parent_signup_requests").update({
          status: "rejected", reviewed_at: new Date().toISOString(), reviewed_by: actorId,
        }).eq("id", requestId).eq("status", "pending");
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true, status: "rejected" });
      }

      if (!signup.user_id) return json({ error: "حساب ولي الأمر المرتبط بالطلب غير موجود" }, 400);
      const { data: duplicateParent, error: duplicateError } = await admin.from("user_profiles")
        .select("id").eq("id_no", signup.id_no).limit(1);
      if (duplicateError) return json({ error: duplicateError.message }, 400);
      if (duplicateParent?.length) return json({ error: "رقم الهوية مرتبط بحساب ولي أمر آخر" }, 409);
      const { data: classRows, error: classError } = await admin.from("school_data")
        .select("payload").eq("record_type", "class");
      if (classError) return json({ error: classError.message }, 400);
      const knownClasses = new Set((classRows || []).map((row: { payload: Record<string, unknown> }) => String(row.payload?.name || "")));
      const children = Array.isArray(signup.children) ? signup.children : [];
      if (!children.length || children.some((child: { class_name?: string }) => !knownClasses.has(String(child.class_name || "")))) {
        return json({ error: "الفصل الذي كتبه ولي الأمر غير مسجل بعد. أضف هذا الفصل من تبويب الفصول، ثم أعد قبول الطلب." }, 409);
      }

      const { error: profileError } = await admin.from("user_profiles").insert({
        id: signup.user_id, username: signup.email, display_name: signup.display_name,
        role: "parent", phone: signup.phone, id_no: signup.id_no, class_name: "", class_names: [],
      });
      if (profileError) return json({ error: profileError.message }, 400);

      const students = children.map((child: { name: string; id_no?: string; class_name: string }) => {
        const studentId = crypto.randomUUID();
        return {
          id: "student:" + studentId, record_type: "student", parent_id: signup.user_id,
          class_name: child.class_name,
          payload: { id: studentId, name: child.name, idNo: child.id_no || "", cls: child.class_name, parent: signup.user_id, photo: "" },
        };
      });
      const { error: studentsError } = await admin.from("school_data").insert(students);
      if (studentsError) {
        await admin.from("user_profiles").delete().eq("id", signup.user_id);
        return json({ error: studentsError.message }, 400);
      }
      const { error: reviewError } = await admin.from("parent_signup_requests").update({
        status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: actorId,
      }).eq("id", requestId).eq("status", "pending");
      if (reviewError) {
        await admin.from("school_data").delete().in("id", students.map((student: { id: string }) => student.id));
        await admin.from("user_profiles").delete().eq("id", signup.user_id);
        return json({ error: reviewError.message }, 400);
      }
      return json({ ok: true, status: "approved", students_created: students.length });
    }

    if (action === "create") {
      const username = String(body.username || "").trim().toLowerCase();
      const name = String(body.display_name || "").trim();
      const role = String(body.role || "");
      const password = String(body.password || "");
      if (!/^[a-z0-9._-]{3,50}$/.test(username)) return json({ error: "اسم المستخدم يجب أن يتكون من 3 إلى 50 حرفاً إنجليزياً أو رقماً" }, 400);
      if (!name || !allowedRoles.includes(role)) return json({ error: "الاسم أو الدور غير صحيح" }, 400);
      if (password.length < 10) return json({ error: "كلمة المرور يجب ألا تقل عن 10 خانات" }, 400);
      const email = username + "@almajd.local";
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { display_name: name, username, role, must_change_password: true },
      });
      if (createError || !created.user) return json({ error: createError?.message || "تعذر إنشاء حساب الدخول" }, 400);
      const className = String(body.class_name || "").trim();
      const classNames = Array.isArray(body.class_names) ? body.class_names.map((x: unknown) => String(x).trim()).filter(Boolean) : (className ? [className] : []);
      const { error: profileError } = await admin.from("user_profiles").insert({
        id: created.user.id, username, display_name: name, role,
        teaching_band: String(body.teaching_band || ''),
        phone: String(body.phone || "").trim(),
        id_no: String(body.id_no || "").trim(),
        class_name: className, class_names: classNames,
      });
      if (profileError) {
        await admin.auth.admin.deleteUser(created.user.id);
        return json({ error: profileError.message || "تعذر حفظ بيانات الحساب" }, 400);
      }
      return json({ ok: true, id: created.user.id, username });
    }

    if (action === "update" || action === "delete") {
      const id = String(body.id || "");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "معرّف الحساب غير صحيح" }, 400);
      const { data: target, error: targetError } = await admin.from("user_profiles")
        .select("id,username,role").eq("id", id).maybeSingle();
      if (targetError || !target) return json({ error: "الحساب غير موجود" }, 404);
      if (target.role === "admin" || id === actorId) return json({ error: "لا يمكن تعديل أو حذف حساب الإدارة الحالي" }, 403);

      if (action === "delete") {
        if (target.role === "parent") {
          const { data: children, error: childError } = await admin.from("school_data")
            .select("id").eq("record_type", "student").eq("parent_id", id).limit(1);
          if (childError) return json({ error: childError.message }, 400);
          if (children?.length) return json({ error: "انقل أبناء ولي الأمر إلى ولي أمر آخر أولاً" }, 409);
        }
        const { error } = await admin.auth.admin.deleteUser(id);
        if (error) return json({ error: error.message }, 400);
        return json({ ok: true });
      }

      const profileUpdate: Record<string, unknown> = {};
      for (const key of ["display_name", "phone", "id_no", "class_name", "class_names", "teaching_band"]) {
        if (Object.prototype.hasOwnProperty.call(body, key)) profileUpdate[key] = body[key] == null ? ({phone:'',id_no:'',class_name:'',class_names:[],teaching_band:''}[key] ?? body[key]) : body[key];
      }
      if (Object.prototype.hasOwnProperty.call(body, "role")) {
        const role = String(body.role || "");
        if (!allowedRoles.includes(role)) return json({ error: "الدور المطلوب غير مسموح" }, 400);
        profileUpdate.role = role;
      }
      const username = Object.prototype.hasOwnProperty.call(body, "username")
        ? String(body.username || "").trim().toLowerCase() : target.username;
      if (!/^[a-z0-9._-]{3,50}$/.test(username)) return json({ error: "اسم المستخدم غير صحيح" }, 400);
      const password = String(body.password || "");
      if (password && password.length < 10) return json({ error: "كلمة المرور الجديدة يجب ألا تقل عن 10 خانات" }, 400);
      profileUpdate.username = username;
      if (body.display_name !== undefined && !String(body.display_name).trim()) return json({ error: "الاسم لا يمكن أن يكون فارغاً" }, 400);
      const authUpdate: Record<string, unknown> = {};
      if (username !== target.username) {
        authUpdate.email = username + "@almajd.local";
        authUpdate.email_confirm = true;
      }
      if (password) authUpdate.password = password;
      if (Object.keys(authUpdate).length) {
        const { error } = await admin.auth.admin.updateUserById(id, authUpdate);
        if (error) return json({ error: error.message }, 400);
      }
      const { error } = await admin.from("user_profiles").update(profileUpdate).eq("id", id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, username });
    }
    return json({ error: "العملية غير معروفة" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "حدث خطأ غير متوقع" }, 500);
  }
});

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  return userHandler(req);
});
