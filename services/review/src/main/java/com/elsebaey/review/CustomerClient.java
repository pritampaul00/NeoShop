// package com.elsebaey.review;

// import org.springframework.cloud.openfeign.FeignClient;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.PathVariable;

// @FeignClient(name = "customer-service")
// public interface CustomerClient {

//     @GetMapping("/api/v1/customers/email/{email}")
//     CustomerResponse findByEmail(@PathVariable("email") String email);
// }

package com.elsebaey.review;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(name = "customer-service")
public interface CustomerClient {

    @GetMapping("/api/v1/customers/email/{email}")
    CustomerResponse findByEmail(@PathVariable("email") String email);

    @GetMapping("/api/v1/customers/email/{email}/all")
    List<CustomerResponse> findAllByEmail(@PathVariable("email") String email);
}