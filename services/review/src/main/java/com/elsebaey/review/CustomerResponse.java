package com.elsebaey.review;

public record CustomerResponse(
        String id,
        String firstName,
        String lastName,
        String email
) {
}
