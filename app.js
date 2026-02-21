

const express = require("express");
const session = require("express-session");

const app = express();
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(session({
  secret: "mysecretkey",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true }
}));


app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});



function authMiddleware(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}


function redirectIfLoggedIn(req, res, next) {
  if (req.session.user) {
    return res.redirect("/home");
  }
  next();
}

// ---------------- ROUTES ----------------


app.get("/login", redirectIfLoggedIn, (req, res) => {
  res.render("login", { error: null });
});


app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "1234") {

    req.session.regenerate(err => {
      if (err) return res.send("Error");

      req.session.user = username;
      res.redirect("/home");
    });

  } else {
    res.render("login", { error: "Invalid Username or Password" });
  }
});


app.get("/home", authMiddleware, (req, res) => {
  res.render("home", { user: req.session.user });
});


app.get("/logout", authMiddleware, (req, res) => {
  req.session.destroy(err => {
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
