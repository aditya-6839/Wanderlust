const express = require("express")
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const UserController = require("../Controllers/user.controller.js")

router.route("/signup")
    .get(UserController.renderSignUpForm)
    .post(wrapAsync(UserController.signUp));

router.route("/login")
    .get(UserController.renderLoginForm)
    .post(saveRedirectUrl, passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }), wrapAsync(UserController.login));

router.route("/logout")
    .get(UserController.logout);

module.exports = router;