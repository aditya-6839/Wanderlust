const express = require("express")
const router = express.Router({mergeParams : true});
const wrapAsync = require("../utils/wrapAsync.js")
const { validateReview, isLoggedIn, isAuthor} = require("../middleware.js")
const ReviewController = require("../Controllers/review.controller.js")

// create Route
router.post("/",isLoggedIn, validateReview, wrapAsync(ReviewController.createReview))
// delete route 
router.delete("/:reviewId",isLoggedIn, isAuthor, wrapAsync(ReviewController.deleteReview))

module.exports = router;