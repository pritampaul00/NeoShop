package com.elsebaey.review;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal Jwt jwt
    ) {
        String keycloakUserId = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        String customerName = jwt.getClaimAsString("name");

        if (email == null || email.isBlank()) {
            throw new IllegalStateException("Your account token does not contain an email address.");
        }
        if (customerName == null || customerName.isBlank()) {
            customerName = jwt.getClaimAsString("preferred_username");
        }
        if (customerName == null || customerName.isBlank()) {
            customerName = email;
        }

        return ResponseEntity.ok(
                reviewService.createReview(request, keycloakUserId, customerName, email)
        );
    }

    @GetMapping("/eligibility/product/{productId}")
public ResponseEntity<Boolean> canReviewProduct(
        @PathVariable Integer productId,
        @AuthenticationPrincipal Jwt jwt
) {
    if (jwt == null) {
        return ResponseEntity.status(401).build();
    }

    String email = jwt.getClaimAsString("email");

    if (email == null || email.isBlank()) {
        return ResponseEntity.ok(false);
    }

    return ResponseEntity.ok(
            reviewService.hasPurchasedProduct(email, productId)
    );
}

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> getReviewsByProduct(@PathVariable Integer productId) {
        return ResponseEntity.ok(reviewService.getReviewsByProduct(productId));
    }

    @GetMapping("/product/{productId}/summary")
    public ResponseEntity<ReviewSummary> getReviewSummary(@PathVariable Integer productId) {
        return ResponseEntity.ok(reviewService.getReviewSummary(productId));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(
            @PathVariable String reviewId,
            @AuthenticationPrincipal Jwt jwt
    ) {
        reviewService.deleteReview(reviewId, jwt.getSubject());
        return ResponseEntity.noContent().build();
    }
}
