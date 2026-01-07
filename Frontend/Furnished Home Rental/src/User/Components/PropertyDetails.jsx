import React, { useState, useMemo, useRef, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DatePicker, message, Modal, Rate, Avatar, Tooltip, Divider, Input, Button, Form } from "antd";
import {
  FaWifi, FaParking, FaTshirt, FaTv, FaUtensils, FaMugHot, FaBath, FaBed, FaDoorOpen, FaHome, FaToilet, FaMapMarkerAlt, FaUsers, FaCheck, FaStar, FaMapMarker, FaArrowLeft, FaArrowRight
} from "react-icons/fa";
import { UserOutlined } from "@ant-design/icons";
import { createCheckoutSession } from "./API/checkout";
import { submitReview, getPropertyReviews } from './API/reviews';
import "../../Styles/property_details.css";
import dayjs from "dayjs";
import { UserContext } from '../Context/UserContext';
import { Modal as AntModal } from "antd";
import { API_BASE_URL } from "../../config/apiconfig";

const { RangePicker } = DatePicker;
const { TextArea } = Input;

const amenitiesIcons = {
  Wifi: <FaWifi />,
  Parking: <FaParking />,
  Washer: <FaTshirt />,
  TV: <FaTv />,
  Dishwasher: <FaUtensils />,
  Microwave: <FaMugHot />,
  // Add more as needed
};

const EXTRA_GUEST_CHARGE = 10; // $10/night per extra guest

const PropertyDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const property = location.state?.property;
  const { user } = useContext(UserContext);

  if (!property) return <div className="container my-5">Property not found.</div>;

  const [dates, setDates] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [guestCount, setGuestCount] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [blockedRanges, setBlockedRanges] = useState([]);
  const [personCapacity, setPersonCapacity] = useState(property.personCapacity || 1);
  const [confirmOverCapacity, setConfirmOverCapacity] = useState(false);
  const [applyExtraCharge, setApplyExtraCharge] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewForm] = Form.useForm();
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [hasPromptedReview, setHasPromptedReview] = useState(false);

  const nights = useMemo(() => {
    // Defensive: ensure dates is an array and has two valid values
    if (Array.isArray(dates) && dates.length === 2 && dates[0] && dates[1]) {
      const start = dates[0]?.toDate ? dates[0].toDate() : new Date(dates[0]);
      const end = dates[1]?.toDate ? dates[1].toDate() : new Date(dates[1]);
      return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    }
    return 0;
  }, [dates]);

  // Calculate extra guest charge
  const extraGuests = Math.max(0, guestCount - personCapacity);
  const extraGuestChargeTotal = applyExtraCharge ? extraGuests * nights * EXTRA_GUEST_CHARGE : 0;

  // Price details with extra guest charge
  const priceDetails = useMemo(() => {
    if (nights > 0) {
      const pricePerNight = Number(property.pricing.pricePerNight);
      const weeklyDiscount = Number(property.pricing.weeklyDiscount) || 0;
      const monthlyDiscount = Number(property.pricing.monthlyDiscount) || 0;
      let basePrice = pricePerNight * nights;
      let discountAmount = 0;
      let total = basePrice;

      // Monthly discount
      if (nights >= 30 && monthlyDiscount > 0) {
        discountAmount = basePrice * (monthlyDiscount / 100);
        total = basePrice - discountAmount;
      }
      // Weekly discount (only if not eligible for monthly)
      else if (nights >= 7 && weeklyDiscount > 0) {
        discountAmount = basePrice * (weeklyDiscount / 100);
        total = basePrice - discountAmount;
      }

      // Add extra guest charge if applicable
      total += extraGuestChargeTotal;

      return {
        basePrice: Math.round(basePrice),
        discountAmount: Math.round(discountAmount),
        discountType:
          nights >= 30 && monthlyDiscount > 0
            ? "monthly"
            : nights >= 7 && weeklyDiscount > 0
              ? "weekly"
              : null,
        total: Math.round(total),
        pricePerNight,
        nights,
        weeklyDiscount,
        monthlyDiscount,
        extraGuestChargeTotal,
        extraGuests,
      };
    }
    return {
      basePrice: 0,
      discountAmount: 0,
      discountType: null,
      total: 0,
      pricePerNight: Number(property.pricing.pricePerNight),
      nights: 0,
      weeklyDiscount: Number(property.pricing.weeklyDiscount) || 0,
      monthlyDiscount: Number(property.pricing.monthlyDiscount) || 0,
      extraGuestChargeTotal: 0,
      extraGuests: 0,
    };
  }, [
    nights,
    property.pricing.pricePerNight,
    property.pricing.weeklyDiscount,
    property.pricing.monthlyDiscount,
    extraGuestChargeTotal,
    extraGuests,
  ]);

  const [reserving, setReserving] = useState(false);

  const handleReserve = async () => {
    if (!user) {
      message.info("Please login to reserve a property.");
      // More professional: save where they came from so they can be redirected back
      navigate("/login", {
        state: {
          from: location.pathname,
          property: property,
          message: "Please login to proceed with your booking."
        }
      });
      return;
    }

    if (nights <= 0) {
      message.error("Please select valid check-in and check-out dates.");
      return;
    }

    if (guestCount > personCapacity && !applyExtraCharge) {
      setConfirmOverCapacity(true);
      return;
    }

    setReserving(true);
    try {
      await proceedReservation();
    } finally {
      setReserving(false);
    }
  };

  const proceedReservation = async () => {
    try {
      const selectedDates = [
        dates[0]?.toISOString ? dates[0].toISOString() : dates[0],
        dates[1]?.toISOString ? dates[1].toISOString() : dates[1],
      ];
      const reservationData = {
        propertyId: property._id,
        dates: {
          startDate: selectedDates[0],
          endDate: selectedDates[1],
        },
        guests: guestCount,
        total: priceDetails.total,
        selectedDates,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        extraGuestChargeTotal: priceDetails.extraGuestChargeTotal,
        extraGuests: priceDetails.extraGuests,
      };
      const result = await createCheckoutSession(reservationData);
      navigate("/checkout", { state: { clientSecret: result.clientSecret, property, reservationData, priceDetails } });
    } catch (err) {
      message.error("Failed to initiate payment. Please try again.");
    }
  };

  // Fetch reviews when component mounts
  useEffect(() => {
    const fetchReviews = async () => {
      if (property?._id) {
        try {
          const data = await getPropertyReviews(property._id);
          setReviews(data.reviews || []);
        } catch (err) {
          console.error("Error fetching reviews:", err);
        }
      }
    };
    fetchReviews();
  }, [property?._id]);

  // Handle review submission
  const handleReviewSubmit = async (values) => {
    if (!user) {
      message.info("Please login to submit a review.");
      navigate("/login");
      return;
    }

    setSubmittingReview(true);
    try {
      const reviewData = {
        propertyId: property._id,
        rating: values.rating,
        comment: values.comment,
        userId: user._id,
        userName: user.name
      };

      await submitReview(reviewData);
      message.success("Review submitted successfully!");

      // Update reviews list with new review
      setReviews([...reviews, { ...reviewData, createdAt: new Date().toISOString() }]);

      // Reset form
      reviewForm.resetFields();
      setShowReviewForm(false);
    } catch (err) {
      message.error("Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Calculate average rating
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const goToPrevious = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex === 0 ? property.mediaFiles.length - 1 : prevIndex - 1));
  };

  const goToNext = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex === property.mediaFiles.length - 1 ? 0 : prevIndex + 1));
  };

  const handleThumbnailClick = (index) => {
    setCurrentImageIndex(index);
  };

  const imageList = property.mediaFiles && property.mediaFiles.length > 0
    ? property.mediaFiles
    : [{ url: "/default-property.jpg" }];

  // Fetch blocked dates once when the page loads
  useEffect(() => {
    async function fetchBlockedDates() {
      if (property?._id) {
        try {
          console.log("Fetching blocked dates for property:", property._id);
          const res = await fetch(`${API_BASE_URL}/items/list/${property._id}`);
          const text = await res.text();
          try {
            const data = JSON.parse(text);
            console.log("Blocked dates API response (raw):", data);
            if (Array.isArray(data.blockedDates)) {
              data.blockedDates.forEach((range, idx) => {
                console.log(`Blocked range [${idx}]:`, range);
              });
            }
            // Use only the blockedDates array from the response
            setBlockedRanges(data.blockedDates || []);
            if (data.personCapacity) setPersonCapacity(Number(data.personCapacity));
          } catch (jsonErr) {
            console.error("Blocked dates API did not return JSON. Raw response:", text);
          }
        } catch (err) {
          console.error("Error fetching blocked dates:", err);
        }
      }
    }
    fetchBlockedDates();
    // eslint-disable-next-line
  }, [property?._id]);

  // Helper to check if a date is blocked
  const isDateBlocked = (date) => {
    const d = dayjs(date).startOf("day");
    if (!d.isValid()) return false;
    return Array.isArray(blockedRanges) && blockedRanges.some(range => {
      const start = dayjs(range.startDate).startOf("day");
      const end = dayjs(range.endDate).startOf("day");
      if (!start.isValid() || !end.isValid()) return false;
      return d.valueOf() >= start.valueOf() && d.valueOf() <= end.valueOf();
    });
  };

  // Prevent selecting a range that includes any blocked date (using timestamps, not dayjs methods)
  const isRangeBlocked = (start, end) => {
    const startTime = dayjs(start).startOf("day").valueOf();
    const endTime = dayjs(end).startOf("day").valueOf();
    if (!startTime || !endTime) return false;
    // Loop through each day in the range
    for (let t = startTime; t <= endTime; t += 24 * 60 * 60 * 1000) {
      if (isDateBlocked(t)) return true;
    }
    return false;
  };

  // Add a timer to show review form after 30 seconds
  useEffect(() => {
    // Only show the prompt if user is logged in, hasn't been prompted yet, and reviews are loaded
    if (user && !hasPromptedReview && reviews !== undefined) {
      const timer = setTimeout(() => {
        setShowReviewForm(true);
        setHasPromptedReview(true);
      }, 30000); // 30 seconds

      return () => clearTimeout(timer); // Cleanup timer on unmount
    }
  }, [user, hasPromptedReview, reviews]);

  return (
    <div className="container my-5">
      <div className="row gx-5 gy-4">
        {/* Left: Gallery and Info */}
        <div className="col-lg-7">
          <div className="property-gallery professional-card">
            <div className="carousel-container">
              <img
                src={imageList[currentImageIndex].url}
                alt={`Property image ${currentImageIndex + 1}`}
                className="carousel-image"
                onClick={() => setSelectedImage(imageList[currentImageIndex].url)}
              />
              <div className="carousel-nav">
                <button className="carousel-btn" onClick={goToPrevious}><FaArrowLeft /></button>
                <button className="carousel-btn" onClick={goToNext}><FaArrowRight /></button>
              </div>
            </div>
            <div className="thumbnail-list">
              {imageList.map((file, index) => (
                <img
                  key={index}
                  src={file.url}
                  alt={`Property image ${index + 1}`}
                  className={`thumbnail-item ${index === currentImageIndex ? 'active' : ''}`}
                  onClick={() => handleThumbnailClick(index)}
                />
              ))}
            </div>
          </div>

          <div className="property-info professional-card">
            <h1 className="property-title">
              <FaHome className="icon-title" /> {property.listingName}
            </h1>
            <div className="address">
              <FaMapMarkerAlt />
              <a href={`https://www.google.com/maps/place/${encodeURIComponent(property.address.publicAddress)}`} target="_blank" rel="noopener noreferrer">
                {property.address.publicAddress}
              </a>
            </div>
            <Divider />
            <div className="summary-icons">
              <span><FaUsers /> {property.personCapacity} Guests</span>
              <span><FaBed /> {property.numBedrooms} Bedrooms</span>
              <span><FaBath /> {property.numBathrooms} Bathrooms</span>
            </div>
            <Divider />
            <h3 className="section-heading">About this place</h3>
            <p className="description">{property.description}</p>
          </div>

          <div className="amenities-section professional-card">
            <h3 className="section-heading">What this place offers</h3>
            <div className="amenities-grid">
              {property.amenities && property.amenities.length > 0 ? (
                property.amenities.map((amenity, idx) => (
                  <div className="amenity-item" key={idx}>
                    {amenitiesIcons[amenity] || <FaCheck className="icon" />} {amenity}
                  </div>
                ))
              ) : (
                <div className="amenity-item">No amenities listed</div>
              )}
            </div>
          </div>

          <div className="sleeping-arrangements professional-card">
            <h3 className="section-heading">Where you'll sleep</h3>
            <div className="room-list">
              <div>
                <h4>Bedroom 1</h4>
                <div className="bed-list">
                  <div className="bed-item">
                    <FaBed /> 1 Double bed
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="trust-elements professional-card">
            <h3 className="section-heading">Trust & Safety</h3>
            <span className="badge"><FaCheck /> Verified Host</span>
            <p className="notice">Book with confidence. Your safety is our priority.</p>
          </div>

          <div className="reviews-section professional-card">
            <h3 className="section-heading">
              Reviews
              {reviews.length > 0 && (
                <span className="ml-2">
                  <FaStar className="icon" style={{ color: "#fadb14" }} /> {averageRating} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </span>
              )}
            </h3>

            {/* Keep the button to write a review, but modify to use modal */}
            {user && (
              <Button
                type="primary"
                onClick={() => setShowReviewForm(true)}
                className="mb-4"
              >
                Write a Review
              </Button>
            )}

            {/* Add this to show a modal instead of inline form */}
            <Modal
              title="Share Your Experience"
              open={showReviewForm}
              onCancel={() => setShowReviewForm(false)}
              footer={null}
              centered
            >
              <div className="review-form-container">
                <Form
                  form={reviewForm}
                  onFinish={handleReviewSubmit}
                  layout="vertical"
                >
                  <Form.Item
                    name="rating"
                    label="Rating"
                    rules={[{ required: true, message: 'Please rate your experience' }]}
                  >
                    <Rate allowHalf />
                  </Form.Item>
                  <Form.Item
                    name="comment"
                    label="Your Review"
                    rules={[{ required: true, message: 'Please share your experience' }]}
                  >
                    <TextArea rows={4} placeholder="Share your experience with this property" />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" loading={submittingReview}>
                      Submit Review
                    </Button>
                    <Button
                      onClick={() => setShowReviewForm(false)}
                      style={{ marginLeft: 8 }}
                    >
                      Cancel
                    </Button>
                  </Form.Item>
                </Form>
              </div>
            </Modal>

            {reviews.length > 0 ? (
              <div className="reviews-list">
                {reviews.map((review, index) => (
                  <div key={index} className="review-item mb-4">
                    <div className="review-header d-flex align-items-center mb-2">
                      <Avatar size={40} icon={<UserOutlined />} />
                      <div className="ml-3">
                        <div className="reviewer-name">{review.userName}</div>
                        <div className="review-date">{new Date(review.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <Rate disabled allowHalf value={review.rating} />
                    <p className="review-comment mt-2">{review.comment}</p>
                    {index < reviews.length - 1 && <Divider style={{ margin: "16px 0" }} />}
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-reviews">
                <FaStar className="icon" /> No reviews yet
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Card */}
        <div className="col-lg-5">
          <div className="booking-section professional-booking-card sticky-booking-card">
            <div className="booking-header">
              <span className="price">
                <span className="price-amount">${property.pricing.pricePerNight}</span>
                <span className="per-night">/ night</span>
              </span>
              <Rate disabled allowHalf defaultValue={property.rating || 4.5} style={{ fontSize: 16, marginLeft: 8 }} />
            </div>
            <Divider style={{ margin: "12px 0" }} />
            <div className="discount-info">
              {priceDetails.weeklyDiscount > 0 && (
                <div>
                  <span role="img" aria-label="week">📅</span> <b>{priceDetails.weeklyDiscount}% off</b> for weekly stays
                </div>
              )}
              {priceDetails.monthlyDiscount > 0 && (
                <div>
                  <span role="img" aria-label="month">🗓️</span> <b>{priceDetails.monthlyDiscount}% off</b> for monthly stays
                </div>
              )}
            </div>
            <div className="booking-form-fields">
              <label className="booking-label">Select Dates</label>
              <RangePicker
                value={dates}
                onChange={(vals) => {
                  if (
                    vals &&
                    vals.length === 2 &&
                    vals[0] &&
                    vals[1] &&
                    isRangeBlocked(vals[0], vals[1])
                  ) {
                    message.error("Selected range includes blocked dates. Please choose another range.");
                    setDates([]);
                    return;
                  }
                  setDates(vals);
                  // Log selected dates as before
                  console.log("Selected dates:", vals);
                  if (vals && vals.length === 2) {
                    console.log("Selected ISO dates:", [
                      vals[0]?.toISOString ? vals[0].toISOString() : vals[0],
                      vals[1]?.toISOString ? vals[1].toISOString() : vals[1],
                    ]);
                  }
                }}
                className="ant-picker"
                allowClear
                disabledDate={current => {
                  // Block only blocked dates visually and prevent selecting past dates
                  const today = dayjs().startOf("day");
                  // Disable if before today or is blocked
                  return current && (current.startOf("day").isBefore(today) || isDateBlocked(current));
                }}
                style={{ width: "100%" }}
              />
              <label className="booking-label" style={{ marginTop: 12 }}>Guests</label>
              <input
                type="number"
                min={1}
                max={99}
                value={guestCount}
                onChange={e => {
                  setGuestCount(Number(e.target.value));
                  setApplyExtraCharge(false); // reset extra charge on guest change
                }}
                className="form-control"
                style={{ width: 80 }}
              />
            </div>
            <Divider style={{ margin: "16px 0" }} />
            {/* Show extra charge message if applicable */}
            {guestCount > personCapacity && applyExtraCharge && (
              <div style={{ color: "#d4380d", marginBottom: 8 }}>
                You have selected {guestCount} guests, but the maximum allowed without extra charge is {personCapacity}.<br />
                An extra charge of ${EXTRA_GUEST_CHARGE}/night per additional guest will be added.
              </div>
            )}
            <div className="price-breakdown">
              <div className="breakdown-row">
                <span>Base price</span>
                <span>${priceDetails.basePrice}</span>
              </div>
              {priceDetails.discountAmount > 0 && (
                <div className="breakdown-row">
                  <span>Discount</span>
                  <span className="discount">-${priceDetails.discountAmount}</span>
                </div>
              )}
              {priceDetails.extraGuestChargeTotal > 0 && (
                <div className="breakdown-row">
                  <span>Extra guest charge</span>
                  <span className="discount">+${priceDetails.extraGuestChargeTotal}</span>
                </div>
              )}
              <div className="breakdown-row total">
                <span>Total</span>
                <span>${priceDetails.total}</span>
              </div>
            </div>
            <button
              className="reserve-btn professional-reserve-btn"
              onClick={handleReserve}
              disabled={reserving}
            >
              {reserving ? "Processing..." : "Reserve"}
            </button>
            <div className="secure-checkout">
              <FaCheck className="secure-icon" /> Secure checkout, instant confirmation
            </div>
          </div>
        </div>
      </div>
      {/* Image Modal */}
      <Modal open={!!selectedImage} footer={null} onCancel={() => setSelectedImage(null)}>
        <img alt="Selected" style={{ width: "100%" }} src={selectedImage} />
      </Modal>
      <AntModal
        open={confirmOverCapacity}
        onOk={() => {
          setConfirmOverCapacity(false);
          setApplyExtraCharge(true);
          proceedReservation();
        }}
        onCancel={() => setConfirmOverCapacity(false)}
        title="Confirm Reservation"
        okText="Proceed Anyway"
        cancelText="Cancel"
      >
        <p>
          You have selected {guestCount} guests, but the maximum allowed without extra charge is {personCapacity}.<br />
          An extra charge of ${EXTRA_GUEST_CHARGE}/night per additional guest will be added.<br />
          Do you want to proceed anyway?
        </p>
      </AntModal>
    </div>
  );
};

export default PropertyDetails;