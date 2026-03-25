import { homeTemplate, apiDocsTemplate } from "@/server/lib/templates";
import { openAPISpec } from "@/server/config/openapi";
import { getAuth, requireAuth, getOrCreateUser } from "./auth";
import { ai } from "./index";

type Handler = (req: Request, params: Record<string, string>) => Promise<Response>;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const html = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/html" } });

const routes: { method: string; pattern: URLPattern; handler: Handler }[] = [];

function route(method: string, path: string, handler: Handler) {
  routes.push({ method, pattern: new URLPattern({ pathname: path }), handler });
}

// INFRA
route("GET", "/", async () => html(homeTemplate));
route("GET", "/api/spec", async () => json(openAPISpec));
route("GET", "/api/docs", async () => html(apiDocsTemplate));
route("GET", "/api/health", async () =>
  json({ status: "ok", timestamp: new Date().toISOString(), ai: !!ai })
);

// AUTH & ACCOUNT
route("GET", "/api/me", async (req) => {
  const auth = await requireAuth(req);
  const user = await getOrCreateUser(auth.userId);
  return json(user);
});

route("PATCH", "/api/user/profile", async (req) => {
  const auth = await requireAuth(req);
  const body = await req.json();
  const user = await getOrCreateUser(auth.userId);
  // update name, email prefs, etc.
  return json(user);
});

route("DELETE", "/api/user", async (req) => {
  const auth = await requireAuth(req);
  // delete user + cascade
  return json({ deleted: true });
});

route("POST", "/api/webhooks/clerk", async (req) => {
  // verify svix signature, handle user.created / user.deleted
  const payload = await req.json();
  return json({ received: true });
});



// DOCUMENTS
route("POST", "/api/upload", async (req) => {
  const auth = await requireAuth(req);
  const formData = await req.formData();
  const file = formData.get("file") as File;
  // store metadata in DB, upload binary to R2/S3, trigger extract job
  return json({ id: "doc_xxx", status: "processing" });
});

route("GET", "/api/documents", async (req) => {
  const auth = await requireAuth(req);
  // return paginated list
  return json({ documents: [], total: 0 });
});

route("GET", "/api/documents/:id", async (req, params) => {
  const auth = await requireAuth(req);
  return json({ id: params.id });
});

route("DELETE", "/api/documents/:id", async (req, params) => {
  const auth = await requireAuth(req);
  return json({ deleted: true });
});

route("GET", "/api/documents/search", async (req) => {
  const auth = await requireAuth(req);
  const url = new URL(req.url);
  const q = url.searchParams.get("q");
  return json({ results: [] });
});

// EXTRACTION & AI
route("POST", "/api/extract", async (req) => {
  const auth = await requireAuth(req);
  const { documentId } = await req.json();
  // queue job, return jobId
  return json({ jobId: "job_xxx", status: "queued" });
});

route("GET", "/api/extract/:jobId", async (req, params) => {
  const auth = await requireAuth(req);
  return json({ jobId: params.jobId, status: "done", result: {} });
});

route("POST", "/api/classify", async (req) => {
  const auth = await requireAuth(req);
  const { documentId } = await req.json();
  return json({ category: "invoice", confidence: 0.94 });
});

route("POST", "/api/summarize", async (req) => {
  const auth = await requireAuth(req);
  const { documentId } = await req.json();
  return json({ summary: "" });
});

route("POST", "/api/chat", async (req) => {
  const auth = await requireAuth(req);
  const { documentId, message } = await req.json();
  // stream Gemini response
  return json({ reply: "" });
});

// STORAGE
route("POST", "/api/files/presign", async (req) => {
  const auth = await requireAuth(req);
  const { filename, contentType } = await req.json();
  // generate presigned S3/R2 upload URL
  return json({ url: "", key: "" });
});

route("GET", "/api/files/:id/url", async (req, params) => {
  const auth = await requireAuth(req);
  return json({ url: "" });
});

route("DELETE", "/api/files/:id", async (req, params) => {
  const auth = await requireAuth(req);
  return json({ deleted: true });
});

// BILLING
route("GET", "/api/plans", async () =>
  json([
    { id: "free", name: "Free", pages: 50, price: 0 },
    { id: "pro", name: "Pro", pages: 500, price: 19 },
    { id: "team", name: "Team", pages: 5000, price: 79 },
  ])
);

route("GET", "/api/subscription", async (req) => {
  const auth = await requireAuth(req);
  return json({ plan: "free", status: "active" });
});

route("POST", "/api/subscription", async (req) => {
  const auth = await requireAuth(req);
  const { planId } = await req.json();
  return json({ plan: planId, status: "active" });
});

route("DELETE", "/api/subscription", async (req) => {
  const auth = await requireAuth(req);
  return json({ cancelled: true });
});

route("GET", "/api/usage", async (req) => {
  const auth = await requireAuth(req);
  return json({ pagesUsed: 12, pagesLimit: 50, resetAt: "" });
});

route("GET", "/api/invoices", async (req) => {
  const auth = await requireAuth(req);
  return json({ invoices: [] });
});

// PAYMENTS (STRIPE)
route("POST", "/api/checkout", async (req) => {
  const auth = await requireAuth(req);
  const { planId } = await req.json();
  // create Stripe checkout session
  return json({ url: "https://checkout.stripe.com/..." });
});

route("POST", "/api/portal", async (req) => {
  const auth = await requireAuth(req);
  // create Stripe customer portal session
  return json({ url: "https://billing.stripe.com/..." });
});

route("POST", "/api/webhooks/stripe", async (req) => {
  // verify stripe-signature header, handle events
  return json({ received: true });
});

// WAITLIST
route("POST", "/api/waitlist", async (req) => {
  const { email } = await req.json();
  // upsert to waitlist table
  return json({ position: 42 });
});

route("GET", "/api/waitlist/status", async (req) => {
  const url = new URL(req.url);
  const email = url.searchParams.get("email");
  return json({ email, position: 42, invited: false });
});

route("POST", "/api/waitlist/invite", async (req) => {
  const auth = await requireAuth(req); // admin only
  const { email } = await req.json();
  return json({ invited: true });
});

// ADMIN
route("GET", "/api/admin/users", async (req) => {
  const auth = await requireAuth(req);
  return json({ users: [] });
});

route("GET", "/api/admin/usage", async (req) => {
  const auth = await requireAuth(req);
  return json({ totalPages: 0, totalUsers: 0 });
});

export async function router(req: Request): Promise<Response> {
  const url = new URL(req.url);

  for (const { method, pattern, handler } of routes) {
    if (req.method !== method) continue;
    const match = pattern.exec(url);
    if (!match) continue;

    try {
      const params = match.pathname.groups as Record<string, string>;
      return await handler(req, params);
    } catch (e) {
      if (e instanceof Response) return e; // requireAuth throws a 401 Response
      console.error(e);
      return json({ error: "Internal server error" }, 500);
    }
  }

  return json({ error: "Not found" }, 404);
}
