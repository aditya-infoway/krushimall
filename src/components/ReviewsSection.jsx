// src/components/ReviewsSection.jsx
import { useState, useEffect } from "react";
import {
  Star,
  Loader2,
  CheckCircle,
  Calendar as CalendarIcon,
} from "lucide-react";

const StarRating = ({
  rating = 0,
  onRatingChange,
  readonly = false,
  size = "md",
}) => {
  const starSize =
    size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";

  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={readonly ? undefined : () => onRatingChange?.(star)}
          disabled={readonly}
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          className={`${
            readonly ? "cursor-default" : "cursor-pointer"
          } disabled:opacity-100`}
        >
          <Star
            className={`${starSize} ${
              star <= Math.round(rating)
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

// Single Review Card
const ReviewCard = ({ review }) => {
  const formatDate = (date) => {
    if (!date) return "Recent";
    try {
      const d = new Date(date);
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Recent";
    }
  };

  return (
    <div className="border-b border-gray-100 last:border-0 py-4 first:pt-0">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-linear-to-br from-green-500 to-green-600 flex items-center justify-center shrink-0">
          <span className="text-white font-semibold text-sm">
            {review.userName?.charAt(0)?.toUpperCase() || "U"}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">
              {review.userName || "Anonymous User"}
            </h4>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <CalendarIcon className="w-3 h-3" />
              {formatDate(review.createdAt)}
            </span>
          </div>
          <StarRating rating={review.rating} readonly size="sm" />
          {review.comment && (
            <p className="text-gray-600 text-sm mt-1.5 leading-relaxed">
              {review.comment}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// Dynamic Reviews Section Component
const ReviewsSection = ({ productType, productId }) => {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ averageRating: 0, totalReviews: 0 });
  const [rating, setRating] = useState(0);
  const [userName, setUserName] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const label =
    productType === "TRACTOR"
      ? "tractor"
      : productType === "EQUIPMENT"
      ? "equipment"
      : "product";

  // Fetch Reviews
  useEffect(() => {
    if (!productId) return;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(
          `/api/reviews/${productType}/${productId}?page=1&limit=10`,
        );
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to load reviews");
        }

        setReviews(data.reviews || []);
        setSummary(data.summary || { averageRating: 0, totalReviews: 0 });
      } catch (err) {
        console.error("Error fetching reviews:", err);
        setError(err.message || "Failed to load reviews");
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [productType, productId]);

  // Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (rating === 0) return setError("Please select a rating");
    if (!comment.trim()) return setError("Please write a review comment");
    if (comment.trim().length < 10)
      return setError("Review must be at least 10 characters");

    setError("");
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem("token"); // adjust per your auth storage

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          productType,
          productId: Number(productId),
          rating,
          comment: comment.trim(),
          userName: userName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit review");
      }

      // Re-fetch list + summary from backend
      const listRes = await fetch(
        `/api/reviews/${productType}/${productId}?page=1&limit=10`,
      );
      const listData = await listRes.json();
      if (listRes.ok && listData.success) {
        setReviews(listData.reviews || []);
        setSummary(listData.summary || { averageRating: 0, totalReviews: 0 });
      }

      setSuccessMessage(
        data.message || "Thank you! Your review has been submitted.",
      );
      setRating(0);
      setUserName("");
      setComment("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error("Error submitting review:", err);
      setError(err.message || "Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="mt-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Customer <span className="text-green-600">Reviews</span>
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        What our customers say about this {label}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-3 pb-6 border-b border-gray-100">
            <div className="text-4xl font-bold text-gray-900">
              {summary.averageRating.toFixed(1)}
            </div>
            <div>
              <StarRating rating={summary.averageRating} readonly size="md" />
              <p className="text-sm text-gray-500 mt-1">
                Based on {summary.totalReviews}{" "}
                {summary.totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          <div className="pt-6">
            {reviews.length > 0 ? (
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">
                  All Reviews ({reviews.length})
                </h4>
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-300 mb-3">
                  <Star className="w-12 h-12 mx-auto" />
                </div>
                <p className="text-gray-500">No reviews yet.</p>
                <p className="text-gray-400 text-sm mt-1">
                  Be the first to review this {label}!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Write a Review
          </h3>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Rating <span className="text-red-500">*</span>
              </label>
              <StarRating
                rating={rating}
                onRatingChange={setRating}
                size="lg"
              />
              {rating === 0 && error && (
                <p className="text-red-500 text-xs mt-1">
                  Please select a rating
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your Review <span className="text-red-500">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Share your experience with this ${label}...`}
                rows="4"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all resize-none"
              />
              {comment && comment.length < 10 && (
                <p className="text-red-500 text-xs mt-1">
                  Minimum 10 characters required
                </p>
              )}
              {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            {successMessage && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <p className="text-green-700 text-sm">{successMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </span>
              ) : (
                "Submit Review"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReviewsSection;
