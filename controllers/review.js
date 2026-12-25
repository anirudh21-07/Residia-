const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

// Create review
module.exports.createReview = async (req, res, next) => {
    let listing = await Listing.findById(req.params.id);

    let newReview = new Review(req.body.reviews);
    newReview.author = req.user._id;

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    req.flash("success", "review added successfully");
    res.redirect(`/listings/${listing._id}`);
};

// Delete review
module.exports.destroyReview = async (req, res, next) => {
    let { id, reviewId } = req.params;

    await Review.findByIdAndDelete(reviewId);

    await Listing.findByIdAndUpdate(id, {
        $pull: { reviews: reviewId }
    });

    req.flash("success", "review deleted successfully");
    res.redirect(`/listings/${id}`);
};