package com.elsebaey.review;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final OrderLineClient orderLineClient;
    private final CustomerClient customerClient;

    public ReviewService(
            ReviewRepository reviewRepository,
            OrderLineClient orderLineClient,
            CustomerClient customerClient) {
        this.reviewRepository = reviewRepository;
        this.orderLineClient = orderLineClient;
        this.customerClient = customerClient;
    }

    public ReviewResponse createReview(
            ReviewRequest request,
            String keycloakUserId,
            String customerName,
            String customerEmail) {
        // CustomerResponse customer = customerClient.findByEmail(customerEmail);
        // if (customer == null || customer.id() == null || customer.id().isBlank()) {
        // throw new IllegalStateException("NeoShop customer record was not found for
        // this account.");
        // }

        // Boolean purchased = orderLineClient.hasCustomerPurchasedProduct(
        // customer.id(),
        // request.productId()
        // );

        // if (!Boolean.TRUE.equals(purchased)) {
        // throw new IllegalStateException("You can only review products you have
        // purchased.");
        // }

        if (!hasPurchasedProduct(customerEmail, request.productId())) {
            throw new IllegalStateException("You can only review products you have purchased.");
        }

        boolean alreadyReviewed = reviewRepository.existsByProductIdAndCustomerId(
                request.productId(),
                keycloakUserId);
        if (alreadyReviewed) {
            throw new IllegalStateException("You have already reviewed this product.");
        }

        Review review = Review.builder()
                .productId(request.productId())
                .customerId(keycloakUserId)
                .customerName(customerName)
                .rating(request.rating())
                .comment(request.comment())
                .createdAt(LocalDateTime.now())
                .build();

        return toResponse(reviewRepository.save(review));
    }

    // public boolean hasPurchasedProduct(String customerEmail, Integer productId) {
    // CustomerResponse customer = customerClient.findByEmail(customerEmail);
    // if (customer == null || customer.id() == null || customer.id().isBlank()) {
    // return false;
    // }
    // return Boolean.TRUE.equals(
    // orderLineClient.hasCustomerPurchasedProduct(customer.id(), productId)
    // );
    // }

    public boolean hasPurchasedProduct(String customerEmail, Integer productId) {
        List<CustomerResponse> customers = customerClient.findAllByEmail(customerEmail);

        if (customers == null || customers.isEmpty()) {
            return false;
        }

        return customers.stream()
                .filter(customer -> customer.id() != null && !customer.id().isBlank())
                .anyMatch(customer -> Boolean.TRUE.equals(
                        orderLineClient.hasCustomerPurchasedProduct(
                                customer.id(),
                                productId)));
    }

    public List<ReviewResponse> getReviewsByProduct(Integer productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream().map(this::toResponse).toList();
    }

    public ReviewSummary getReviewSummary(Integer productId) {
        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        if (reviews.isEmpty())
            return new ReviewSummary(0.0, 0);

        double average = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        return new ReviewSummary(Math.round(average * 10.0) / 10.0, reviews.size());
    }

    public void deleteReview(String reviewId, String keycloakUserId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found."));
        if (!review.getCustomerId().equals(keycloakUserId)) {
            throw new IllegalStateException("You can only delete your own review.");
        }
        reviewRepository.delete(review);
    }

    private ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getId(), review.getProductId(), review.getCustomerId(),
                review.getCustomerName(), review.getRating(), review.getComment(),
                review.getCreatedAt());
    }
}
