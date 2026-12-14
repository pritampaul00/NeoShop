// package com.elsebaey.ecommerce.customer;

// import org.springframework.data.mongodb.repository.MongoRepository;

// import java.util.Optional;

// public interface CustomerRepository extends MongoRepository<Customer, String> {
//     Optional<Customer> findByEmailIgnoreCase(String email);
// }

package com.elsebaey.ecommerce.customer;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends MongoRepository<Customer, String> {

    Optional<Customer> findByEmailIgnoreCase(String email);

    List<Customer> findAllByEmailIgnoreCase(String email);
}