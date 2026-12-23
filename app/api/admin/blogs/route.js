import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "edge";

async function getClient(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Unauthorized");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } }
    }
  );

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw new Error("Unauthorized");

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || user.email?.toLowerCase() !== adminEmail) throw new Error("Access denied");

  return { supabase, user };
}

function responseError(error) {
  let message = error?.message || "Request failed";
  if (error?.code === "23505") message = "This slug is already in use.";
  const status = message === "Unauthorized" ? 401 : message === "Access denied" ? 403 : 400;
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request) {
  try {
    const { supabase, user } = await getClient(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    let query = supabase.from("blogs").select("*").eq("author_id", user.id);

    if (id) query = query.eq("id", id).single();
    else query = query.order("created_at", { ascending: false });

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    return responseError(error);
  }
}

export async function POST(request) {
  try {
    const { supabase, user } = await getClient(request);
    const body = await request.json();

    const { data, error } = await supabase
      .from("blogs")
      .insert({ ...body, author_id: user.id })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return responseError(error);
  }
}

export async function PATCH(request) {
  try {
    const { supabase, user } = await getClient(request);
    const { id, ...body } = await request.json();

    if (!id) throw new Error("Blog ID is required");

    const { data, error } = await supabase
      .from("blogs")
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("author_id", user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error) {
    return responseError(error);
  }
}

export async function DELETE(request) {
  try {
    const { supabase, user } = await getClient(request);
    const { id } = await request.json();

    if (!id) throw new Error("Blog ID is required");

    const { error } = await supabase
      .from("blogs")
      .delete()
      .eq("id", id)
      .eq("author_id", user.id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return responseError(error);
  }
}
