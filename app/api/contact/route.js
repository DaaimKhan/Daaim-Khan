import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "nodejs";

const ADMIN_EMAIL = "daaimkhan86@gmail.com";
const SENDER_EMAIL = "website@mail.daaimkhan.com";
const PROJECT_TYPES = new Set([
  "Business website",
  "Admin dashboard",
  "LMS / student portal",
  "Custom web application",
  "WordPress / WooCommerce",
]);

const clean = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

export async function POST(request) {

  try {
    const body = await request.json();
    const name = clean(body.name, 100);
    const email = clean(body.email, 254).toLowerCase();
    const company = clean(body.company, 150);
    const projectType = clean(body.type, 80);
    const brief = clean(body.brief, 5000);
    const budget = clean(body.budget, 100);

    if (!name || !email || !brief || !PROJECT_TYPES.has(projectType)) {
      return Response.json({ error: "Please complete all required fields." }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const { env } = getCloudflareContext();
    const supabaseUrl = env.SUPABASE_URL;
    const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey || !env.EMAIL) {
      return Response.json(
        {
          error: "Contact service is not configured.",
          missing: {
            SUPABASE_URL: !supabaseUrl,
            SUPABASE_SERVICE_ROLE_KEY: !supabaseKey,
            EMAIL: !env.EMAIL,
          },
        },
        { status: 503 }
      );
    }

    const saved = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/contact_inquiries`,
      {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name,
          email,
          company: company || null,
          project_type: projectType,
          budget: budget || null,
          brief,
        }),
      }
    );

    if (!saved.ok) {
      const detail = await saved.text();
      console.error("Supabase insert failed:", saved.status, detail);
      return Response.json(
        { error: "Unable to save your enquiry. Please try again.", status: saved.status, detail },
        { status: 500 }
      );
    }

    const safe = {
      name: escapeHtml(name),
      email: escapeHtml(email),
      company: escapeHtml(company || "-"),
      projectType: escapeHtml(projectType),
      budget: escapeHtml(budget || "-"),
      brief: escapeHtml(brief).replace(/\n/g, "<br>"),
    };

    let emailSent = true;
    try {
      await env.EMAIL.send({
        from: SENDER_EMAIL,
        to: ADMIN_EMAIL,
        subject: `New portfolio enquiry: ${projectType}`,
        text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || "-"}\nProject type: ${projectType}\nBudget: ${budget || "-"}\n\nBrief:\n${brief}`,
        html: `<h2>New portfolio enquiry</h2><p><b>Name:</b> ${safe.name}</p><p><b>Email:</b> ${safe.email}</p><p><b>Company:</b> ${safe.company}</p><p><b>Project type:</b> ${safe.projectType}</p><p><b>Budget:</b> ${safe.budget}</p><p><b>Brief:</b><br>${safe.brief}</p>`,
      });
    } catch (error) {
      emailSent = false;
      console.error("Cloudflare email send failed:", error);
    }

    return Response.json({ success: true, emailSent });
  } catch (error) {
    console.error("Contact API error:", error);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
