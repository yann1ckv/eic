const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const bcrypt = require("bcrypt");
const multer = require("multer");
const { initDb } = require("./src/db");
const { requireAuth, requireAdmin } = require("./src/auth");

const app = express();
const HOST = process.env.HOST || "0.0.0.0";
const PORT = process.env.PORT || 3000;
const dataDir = process.env.DATA_DIR || process.cwd();
const uploadsDir = process.env.UPLOADS_DIR || path.join(dataDir, "uploads");
const sessionDbPath = process.env.SESSION_DB_PATH || path.join(dataDir, "sessions.sqlite");
const secureCookie =
  process.env.COOKIE_SECURE === "true" ||
  (process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const sessionDbDir = path.dirname(sessionDbPath);
if (!fs.existsSync(sessionDbDir)) {
  fs.mkdirSync(sessionDbDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 100 },
});

app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));

if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use("/uploads", express.static(uploadsDir));

app.use(
  session({
    store: new SQLiteStore({
      db: path.basename(sessionDbPath),
      dir: sessionDbDir,
    }),
    secret: process.env.SESSION_SECRET || "please-change-this-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 14,
      httpOnly: true,
      sameSite: "lax",
      secure: secureCookie,
    },
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.error = req.session.error || null;
  res.locals.success = req.session.success || null;
  res.locals.currentPath = req.path;
  delete req.session.error;
  delete req.session.success;
  next();
});

async function main() {
  const db = await initDb();

  app.get("/health", async (_, res) => {
    try {
      await db.get("SELECT 1");
      res.status(200).json({ ok: true });
    } catch (error) {
      res.status(503).json({ ok: false });
    }
  });

  app.get("/", async (req, res) => {
    const modules = await db.all(
      `SELECT m.*, COUNT(l.id) AS lesson_count
       FROM modules m
       LEFT JOIN lessons l ON l.module_id = m.id
       WHERE m.is_active = 1
       GROUP BY m.id
       ORDER BY m.order_index ASC
       LIMIT 8`
    );

    res.render("home", { title: "Sterker worden door te voelen", modules });
  });

  app.get("/register", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("register", { title: "Account aanmaken" });
  });

  app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      req.session.error = "Vul alle velden in.";
      return res.redirect("/register");
    }

    if (password.length < 8) {
      req.session.error = "Wachtwoord moet minimaal 8 tekens zijn.";
      return res.redirect("/register");
    }

    const existing = await db.get("SELECT id FROM users WHERE email = ?", email.toLowerCase());
    if (existing) {
      req.session.error = "Er bestaat al een account met dit e-mailadres.";
      return res.redirect("/register");
    }

    const hash = await bcrypt.hash(password, 12);
    const result = await db.run(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'student')",
      name,
      email.toLowerCase(),
      hash
    );

    req.session.user = {
      id: result.lastID,
      name,
      email: email.toLowerCase(),
      role: "student",
    };

    req.session.success = "Welkom! Je account is aangemaakt.";
    res.redirect("/modules");
  });

  app.get("/login", (req, res) => {
    if (req.session.user) return res.redirect("/");
    res.render("login", { title: "Inloggen" });
  });

  app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      req.session.error = "Vul e-mail en wachtwoord in.";
      return res.redirect("/login");
    }

    const user = await db.get("SELECT * FROM users WHERE email = ?", email.toLowerCase());
    if (!user) {
      req.session.error = "Onjuiste inloggegevens.";
      return res.redirect("/login");
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      req.session.error = "Onjuiste inloggegevens.";
      return res.redirect("/login");
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    req.session.success = `Welkom terug, ${user.name}.`;
    res.redirect("/modules");
  });

  app.post("/logout", (req, res) => {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  });

  app.get("/modules", requireAuth, async (req, res) => {
    const modules = await db.all(
      `SELECT m.*, COUNT(l.id) AS lesson_count
       FROM modules m
       LEFT JOIN lessons l ON l.module_id = m.id
       WHERE m.is_active = 1
       GROUP BY m.id
       ORDER BY m.order_index ASC`
    );
    res.render("modules", { title: "Modules", modules });
  });

  app.get("/modules/:id", requireAuth, async (req, res) => {
    const module = await db.get("SELECT * FROM modules WHERE id = ?", req.params.id);
    if (!module) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Module niet gevonden." });
    }

    const lessons = await db.all(
      "SELECT * FROM lessons WHERE module_id = ? ORDER BY order_index ASC, id ASC",
      req.params.id
    );

    res.render("module-detail", {
      title: module.title,
      module,
      lessons,
    });
  });

  app.get("/lessons/:id", requireAuth, async (req, res) => {
    const lesson = await db.get(
      `SELECT l.*, m.title as module_title, m.id as module_id
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       WHERE l.id = ?`,
      req.params.id
    );

    if (!lesson) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Les niet gevonden." });
    }

    res.render("lesson-detail", { title: lesson.title, lesson });
  });

  app.get("/admin", requireAdmin, async (req, res) => {
    const modules = await db.all(
      `SELECT m.*, COUNT(l.id) AS lesson_count
       FROM modules m
       LEFT JOIN lessons l ON l.module_id = m.id
       GROUP BY m.id
       ORDER BY m.order_index ASC`
    );

    res.render("admin-dashboard", { title: "Admin", modules });
  });

  app.get("/admin/modules/new", requireAdmin, (req, res) => {
    res.render("admin-module-form", {
      title: "Nieuwe module",
      mode: "create",
      module: null,
      submitPath: "/admin/modules/new",
    });
  });

  app.post("/admin/modules/new", requireAdmin, async (req, res) => {
    const { title, subtitle, description, order_index, is_active } = req.body;
    if (!title || !order_index) {
      req.session.error = "Titel en volgorde zijn verplicht.";
      return res.redirect("/admin/modules/new");
    }

    await db.run(
      `INSERT INTO modules (title, subtitle, description, order_index, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      title,
      subtitle || null,
      description || null,
      Number(order_index),
      is_active ? 1 : 0
    );

    req.session.success = "Module aangemaakt.";
    res.redirect("/admin");
  });

  app.post("/admin/modules/:id/edit", requireAdmin, async (req, res) => {
    const { title, subtitle, description, order_index, is_active } = req.body;
    if (!title || !order_index) {
      req.session.error = "Titel en volgorde zijn verplicht.";
      return res.redirect(`/admin/modules/${req.params.id}/edit`);
    }

    await db.run(
      `UPDATE modules
       SET title = ?, subtitle = ?, description = ?, order_index = ?, is_active = ?
       WHERE id = ?`,
      title,
      subtitle || null,
      description || null,
      Number(order_index),
      is_active ? 1 : 0,
      req.params.id
    );

    req.session.success = "Module bijgewerkt.";
    res.redirect("/admin");
  });

  app.post("/admin/modules/:id/delete", requireAdmin, async (req, res) => {
    await db.run("DELETE FROM modules WHERE id = ?", req.params.id);
    req.session.success = "Module verwijderd.";
    res.redirect("/admin");
  });

  app.get("/admin/modules/:id/lessons/new", requireAdmin, async (req, res) => {
    const module = await db.get("SELECT * FROM modules WHERE id = ?", req.params.id);
    if (!module) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Module niet gevonden." });
    }

    res.render("admin-lesson-form", {
      title: `Nieuwe les in ${module.title}`,
      mode: "create",
      module,
      lesson: null,
      submitPath: `/admin/modules/${module.id}/lessons/new`,
    });
  });

  app.post(
    "/admin/modules/:id/lessons/new",
    requireAdmin,
    upload.single("asset"),
    async (req, res) => {
      const module = await db.get("SELECT * FROM modules WHERE id = ?", req.params.id);
      if (!module) {
        return res.status(404).render("error", { title: "Niet gevonden", message: "Module niet gevonden." });
      }

      const { title, summary, goal, content, exercise, order_index } = req.body;
      if (!title || !order_index) {
        req.session.error = "Titel en volgorde zijn verplicht.";
        return res.redirect(`/admin/modules/${module.id}/lessons/new`);
      }

      await db.run(
        `INSERT INTO lessons
         (module_id, title, summary, goal, content, exercise, order_index, asset_path, asset_name, asset_mime)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        module.id,
        title,
        summary || null,
        goal || null,
        content || null,
        exercise || null,
        Number(order_index),
        req.file ? `/uploads/${req.file.filename}` : null,
        req.file ? req.file.originalname : null,
        req.file ? req.file.mimetype : null
      );

      req.session.success = "Les aangemaakt.";
      res.redirect(`/admin/modules/${module.id}/edit`);
    }
  );

  app.get("/admin/lessons/:id/edit", requireAdmin, async (req, res) => {
    const lesson = await db.get("SELECT * FROM lessons WHERE id = ?", req.params.id);
    if (!lesson) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Les niet gevonden." });
    }

    const module = await db.get("SELECT * FROM modules WHERE id = ?", lesson.module_id);

    res.render("admin-lesson-form", {
      title: `Les bewerken: ${lesson.title}`,
      mode: "edit",
      module,
      lesson,
      submitPath: `/admin/lessons/${lesson.id}/edit`,
    });
  });

  app.post("/admin/lessons/:id/edit", requireAdmin, upload.single("asset"), async (req, res) => {
    const lesson = await db.get("SELECT * FROM lessons WHERE id = ?", req.params.id);
    if (!lesson) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Les niet gevonden." });
    }

    const { title, summary, goal, content, exercise, order_index } = req.body;
    if (!title || !order_index) {
      req.session.error = "Titel en volgorde zijn verplicht.";
      return res.redirect(`/admin/lessons/${req.params.id}/edit`);
    }

    const nextAssetPath = req.file ? `/uploads/${req.file.filename}` : lesson.asset_path;
    const nextAssetName = req.file ? req.file.originalname : lesson.asset_name;
    const nextAssetMime = req.file ? req.file.mimetype : lesson.asset_mime;

    await db.run(
      `UPDATE lessons
       SET title = ?, summary = ?, goal = ?, content = ?, exercise = ?, order_index = ?,
           asset_path = ?, asset_name = ?, asset_mime = ?
       WHERE id = ?`,
      title,
      summary || null,
      goal || null,
      content || null,
      exercise || null,
      Number(order_index),
      nextAssetPath,
      nextAssetName,
      nextAssetMime,
      req.params.id
    );

    req.session.success = "Les bijgewerkt.";
    res.redirect(`/admin/modules/${lesson.module_id}/edit`);
  });

  app.post("/admin/lessons/:id/delete", requireAdmin, async (req, res) => {
    const lesson = await db.get("SELECT * FROM lessons WHERE id = ?", req.params.id);
    if (!lesson) {
      req.session.error = "Les bestaat niet meer.";
      return res.redirect("/admin");
    }

    await db.run("DELETE FROM lessons WHERE id = ?", req.params.id);
    req.session.success = "Les verwijderd.";
    res.redirect(`/admin/modules/${lesson.module_id}/edit`);
  });

  app.get("/admin/modules/:id/edit", requireAdmin, async (req, res) => {
    const module = await db.get("SELECT * FROM modules WHERE id = ?", req.params.id);
    if (!module) {
      return res.status(404).render("error", { title: "Niet gevonden", message: "Module niet gevonden." });
    }

    const lessons = await db.all(
      "SELECT * FROM lessons WHERE module_id = ? ORDER BY order_index ASC, id ASC",
      module.id
    );

    res.render("admin-module-form", {
      title: `Module bewerken: ${module.title}`,
      mode: "edit",
      module,
      lessons,
      submitPath: `/admin/modules/${module.id}/edit`,
    });
  });

  app.use((_, res) => {
    res.status(404).render("error", { title: "Niet gevonden", message: "Pagina niet gevonden." });
  });

  app.listen(PORT, HOST, () => {
    // eslint-disable-next-line no-console
    console.log(`EIC platform running on http://${HOST}:${PORT}`);
  });
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
