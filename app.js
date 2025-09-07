if(process.env.NODE_ENV != "production") {    
    require('dotenv').config()
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require("./routes/listing.route.js");
const reviewRouter = require("./routes/review.route.js");
const userRouter = require("./routes/user.route.js");
const session = require("express-session");
const flash = require("connect-flash");
const User = require("./models/user.model.js");
const LocalStratagy = require("passport-local");


const methodOverride = require("method-override");
app.use(methodOverride("_method"));

const path = require("path");
const passport = require("passport");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "/public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.engine("ejs", ejsMate);

main().then(() => console.log("DB connection succesful")).catch(err => console.log(err));
async function main() {
    await mongoose.connect("mongodb://localhost:27017/wanderlust");
}

const sessionOptions = {
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize())
app.use(passport.session());
passport.use(new LocalStratagy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})


// Listing route
app.use("/listing", listingRouter)
// Review route
app.use("/listing/:id/reviews", reviewRouter)
// User route
app.use("/", userRouter)

app.all(/.*/, (req, res, next) => {
    next(new ExpressError(404, "Page not found!"));
});

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("error.ejs", { err })
    // res.send("Something went wrong!")
})


app.listen(8080, () => {
    console.log("Server is listening to port 8080");
});