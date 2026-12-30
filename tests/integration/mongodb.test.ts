import assert from "node:assert/strict";
import test from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";

test("MongoDB persistence supports analytics, CMS, settings, sessions, and GridFS", async () => {
  const server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri();
  process.env.MONGODB_DB = "portfolio_integration";

  const {
    getPortfolioContent,
    replaceContent,
    addContentItem,
    updateContentItem,
    deleteContentItem,
  } = await import("@/lib/cms/repository");
  const { getSiteSettings, saveSiteSettings } = await import(
    "@/lib/settings/repository"
  );
  const { defaultSiteSettings } = await import("@/lib/settings/defaults");
  const {
    registerRefreshSession,
    isRefreshSessionActive,
    revokeRefreshSession,
  } = await import("@/lib/auth/session-store");
  const { POST: collectEvents } = await import(
    "@/app/api/analytics/events/route"
  );
  const { getAnalyticsDashboard } = await import("@/lib/analytics/dashboard");
  const { getMediaBucket, listMediaAssets } = await import(
    "@/lib/media/repository"
  );
  const {
    createContactMessage,
    listContactMessages,
    setContactMessageRead,
    deleteContactMessage,
  } = await import("@/lib/contact/repository");
  const { isLoginRateLimited, recordFailedLogin, clearFailedLogins } =
    await import("@/lib/auth/rate-limit");
  const { getDatabase } = await import("@/lib/db/mongodb");

  try {
    const seeded = await getPortfolioContent();
    assert.equal(seeded.hero.name, "Tang Wai Kit");
    assert.equal(
      await (await getDatabase()).collection("content").countDocuments(),
      8,
    );

    const wren = seeded.projects.find((p) => p.title === "Wren")!;
    const legacy = seeded.projects.filter((p) => p.id !== wren.id);
    legacy[0].description = "Custom portfolio summary";
    await (await getDatabase()).collection("content").updateOne(
      { key: "projects" },
      { $set: { data: legacy }, $unset: { projectSeedVersion: 1 } },
    );
    const upgraded = (await getPortfolioContent()).projects;
    assert.deepEqual(upgraded, [...legacy, wren]);
    assert.ok(await deleteContentItem("projects", wren.id));
    assert.deepEqual((await getPortfolioContent()).projects, legacy);

    const invoice = seeded.projects.find((project) => project.title === "IBetter")!;
    const details = [{ heading: "Invoice editor", body: "A revised walkthrough." }];
    await updateContentItem("projects", invoice.id, { details });
    await updateContentItem("projects", invoice.id, { description: "New summary" });
    const saved = (await getPortfolioContent()).projects.find((p) => p.id === invoice.id);
    assert.deepEqual(saved?.details, details);

    await replaceContent("about", {
      title: "Updated",
      body: "Persisted content",
    });
    assert.equal((await getPortfolioContent()).about.title, "Updated");

    const created = await addContentItem("education", {
      period: "2026",
      title: "Test",
      organization: "School",
      description: "Description",
    });
    assert.ok(created.id);
    assert.equal(
      (
        await updateContentItem("education", String(created.id), {
          title: "Updated education",
        })
      )?.title,
      "Updated education",
    );
    assert.ok(await deleteContentItem("education", String(created.id)));
    assert.equal(await deleteContentItem("education", "missing-id"), null);
    assert.equal(
      (await getPortfolioContent()).education.some(
        (item) => item.id === created.id,
      ),
      false,
    );

    assert.equal((await getSiteSettings()).designVersion, "v3");
    for (const designVersion of ["v2", "v1", "v3"] as const) {
      await saveSiteSettings({
        ...defaultSiteSettings,
        designVersion,
        seoTitle: "Persisted SEO",
      });
      const persistedSettings = await getSiteSettings();
      assert.equal(persistedSettings.seoTitle, "Persisted SEO");
      assert.equal(persistedSettings.designVersion, designVersion);
    }
    const settings = (await getDatabase()).collection("settings");
    await settings.updateOne(
      { key: "site" },
      { $unset: { "data.designVersion": 1 } },
    );
    assert.equal((await getSiteSettings()).designVersion, "v3");
    await settings.updateOne(
      { key: "site" },
      { $set: { "data.designVersion": "unknown" } },
    );
    assert.equal((await getSiteSettings()).designVersion, "v3");

    const expiresAt = new Date(Date.now() + 60_000);
    const session = {
      sid: "session-id",
      jti: "token-id",
      sub: "admin",
      role: "admin" as const,
      exp: Math.floor(expiresAt.getTime() / 1000),
    };
    await registerRefreshSession(
      session.sid,
      session.jti,
      session.sub,
      expiresAt,
    );
    assert.equal(await isRefreshSessionActive(session), true);
    await revokeRefreshSession(session.sid);
    assert.equal(await isRefreshSessionActive(session), false);

    const now = new Date().toISOString();
    const response = await collectEvents(
      new Request("http://localhost/api/analytics/events", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "user-agent": "Mozilla Chrome/130 Mobile",
          "x-vercel-ip-country": "MY",
        },
        body: JSON.stringify({
          events: [
            {
              type: "page_view",
              sessionId: "11111111-1111-4111-8111-111111111111",
              visitorId: "22222222-2222-4222-8222-222222222222",
              timestamp: now,
              path: "/",
              referrer:
                "https://www.linkedin.com/in/private-profile?token=secret",
              utmSource: "linkedin",
            },
            {
              type: "section_view",
              sessionId: "11111111-1111-4111-8111-111111111111",
              visitorId: "22222222-2222-4222-8222-222222222222",
              timestamp: now,
              path: "/",
              section: "Hero",
            },
            {
              type: "section_leave",
              sessionId: "11111111-1111-4111-8111-111111111111",
              visitorId: "22222222-2222-4222-8222-222222222222",
              timestamp: now,
              path: "/",
              section: "Hero",
              durationMs: 12000,
            },
          ],
        }),
      }),
    );
    assert.equal(response.status, 204);

    // Confirm raw referrer query strings were stripped before persisting events.
    const storedPageView = await (await getDatabase())
      .collection("analytics_events")
      .findOne({ type: "page_view" });
    assert.equal(storedPageView?.referrer, "www.linkedin.com");

    const dashboard = await getAnalyticsDashboard("today");
    assert.equal(dashboard.overview.totalVisitors, 1);
    assert.equal(dashboard.sources[0]?.name, "LinkedIn");
    assert.equal(dashboard.sections[0]?.avgStayMs, 12000);
    assert.equal(dashboard.overview.bounceRate, 0);
    assert.equal(dashboard.heatmap.length, 1);

    const bucket = await getMediaBucket();
    const upload = bucket.openUploadStream("test.pdf", {
      metadata: { contentType: "application/pdf", kind: "resume" },
    });
    await new Promise<void>((resolve, reject) => {
      upload.on("error", reject);
      upload.on("finish", resolve);
      upload.end(Buffer.from("%PDF-1.7 test"));
    });

    const assets = await listMediaAssets();
    assert.equal(assets.length, 1);
    assert.equal(assets[0]?.filename, "test.pdf");

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      bucket
        .openDownloadStream(upload.id)
        .on("data", (chunk) => chunks.push(chunk))
        .on("end", resolve)
        .on("error", reject);
    });
    assert.equal(Buffer.concat(chunks).toString(), "%PDF-1.7 test");

    // Contact inbox persistence + read/unread + delete
    const createdMsg = await createContactMessage({
      name: "Hiring Lead",
      email: "lead@company.com",
      subject: "Senior Frontend Role",
      message: "Impressed by your work. Are you available to chat next week?",
    });
    const inbox1 = await listContactMessages();
    assert.equal(inbox1.unreadCount, 1);
    assert.equal(inbox1.messages[0]?.id, createdMsg.id);
    const markedRead = await setContactMessageRead(createdMsg.id, true);
    assert.equal(markedRead?.read, true);
    assert.equal((await listContactMessages()).unreadCount, 0);
    assert.equal(await deleteContactMessage(createdMsg.id), true);
    assert.equal((await listContactMessages()).messages.length, 0);

    // Distributed MongoDB-backed login rate limiting
    assert.equal(await isLoginRateLimited("tester"), false);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await recordFailedLogin("tester");
    }
    assert.equal(await isLoginRateLimited("tester"), true);
    await clearFailedLogins("tester");
    assert.equal(await isLoginRateLimited("tester"), false);
  } finally {
    if (global.portfolioMongoClient) {
      await (await global.portfolioMongoClient).close();
    }
    global.portfolioMongoClient = undefined;
    global.portfolioMongoUri = undefined;
    global.portfolioMongoIndexes = undefined;
    await server.stop();
    delete process.env.MONGODB_URI;
    delete process.env.MONGODB_DB;
  }
});
