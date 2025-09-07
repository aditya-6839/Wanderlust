const express = require("express")
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js")
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js")
const ListingController = require("../Controllers/listing.controller.js")
const multer = require('multer')
const { storage } = require('../CloudConfig.js');
const upload = multer({ storage })

router.route("/")
    .get(wrapAsync(ListingController.index))
    .post(isLoggedIn, validateListing, upload.single('image'), wrapAsync(ListingController.createListing))

router.route("/new")
    .get(isLoggedIn, ListingController.renderNewForm);

router.route("/:id/edit")
    .get(isLoggedIn, isOwner, wrapAsync(ListingController.editListing));

router.route("/:id")
    .patch(isLoggedIn, isOwner, upload.single('image'),validateListing, wrapAsync(ListingController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(ListingController.deleteListing))
    .get(wrapAsync(ListingController.showListing));

module.exports = router;