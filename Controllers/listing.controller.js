const Listing = require("../models/listing.model.js")

module.exports.index = async (req, res) => {
    const allListing = await Listing.find({});
    res.render("listing/index.ejs", { allListing });
}

module.exports.renderNewForm = (req, res) => {
    res.render("listing/new.ejs")
}

module.exports.createListing = async (req, res) => {
    let { path: url, filename } = req.file;
    // console.log(url, filename)
    let { title, description, image, price, location, country } = req.body;
    const list = new Listing({ title, description, image, price, location, country })
    list.owner = req.user._id;
    list.image = { url, filename }
    await list.save()
    req.flash("success", "New listing created!")
    res.redirect("/listing")
}

module.exports.editListing = async (req, res) => {
    let { id } = req.params
    let listing = await Listing.findById(id)
    if (!listing) {
        req.flash("error", "The listing you requested does not exist.")
        return res.redirect("/listing");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_250,w_300")
    res.render("listing/edit.ejs", { listing, originalImageUrl })
}

module.exports.updateListing = async (req, res) => {
    let { id } = req.params
    let { title, description, image, price, location, country } = req.body;
    let list = await Listing.findByIdAndUpdate(id, { title, description, image, price, location, country }, { runValidators: true, new: true })
    if (typeof req.file !== "undefined") {
        let { path: url, filename } = req.file;
        list.image = { url, filename }
        await list.save()
    }
    req.flash("success", "Listing updated!")
    res.redirect(`/listing/${id}`)
}

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id)
    req.flash("success", "Listing deleted!")
    res.redirect("/listing")
}

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" } }).populate("owner")
    if (!listing) {
        req.flash("error", "The listing you requested does not exist.")
        return res.redirect("/listing");
    }
    res.render("listing/show.ejs", { listing })
}