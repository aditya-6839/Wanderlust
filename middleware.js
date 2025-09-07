const Listing = require('./models/listing.model.js');
const Review = require('./models/review.model.js'); 
const {listingSchema, reviewSchema} = require('./schema.js');
const ExpressError = require('./utils/ExpressError.js');
// For checking user logged in or not
module.exports.isLoggedIn = (req, res, next) => {
    if(!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash('error', 'You must be signed in first!');
        return res.redirect('/login');
    }
    next();
}
// To save originalUrl into response locals
module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

// to check owner is access his lsiting
module.exports.isOwner = async(req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id)
    if(!listing.owner._id.equals(res.locals.currUser._id)){
        req.flash("error", "You don't have permission to do this.")
        return res.redirect(`/listing/${id}`)
    }
    next()
}


// To validates errors
module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

// To validate review
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

// module.exports.isAuthor = async(req, res, next) => {
//     let { id, reviewId } = req.params;
//     let review = await Review.findById(reviewId)
//     if(!review.author._id.equals(res.locals.currUser._id)){
//         req.flash("error", "You don't have permission to do this.")
//         return res.redirect(`/listing/${id}`)
//     }
//     next()
// }
module.exports.isAuthor = async (req, res, next) => {
    const { reviewId, id } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "Review not found!");
        return res.redirect(`/listing/${id}`);
    }
    if (!review.author.equals(req.user._id)) {
        req.flash("error", "You don't have permission to do this.");
        return res.redirect(`/listing/${id}`);
    }
    next();
};