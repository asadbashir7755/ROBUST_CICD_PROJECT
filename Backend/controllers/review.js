const { Review } = require('../models');

exports.submitReview = async (req, res) => {
  try {
    const { propertyId, userId, userName, rating, comment } = req.body;
    if (!propertyId || !userId || !userName || !rating || !comment) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    const review = await Review.create({
      propertyId,
      userId,
      userName,
      rating,
      comment
    });
    res.status(201).json({ message: 'Review submitted successfully.', review });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit review.', error: error.message });
  }
};

exports.getPropertyReviews = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const reviews = await Review.findAll({
      where: { propertyId },
      order: [['createdAt', 'ASC']]
    });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reviews.', error: error.message });
  }
};
