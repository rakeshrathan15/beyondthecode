---
title: What happens between an HTTP request and your controller
summary: Filters, DispatcherServlet, interceptors and message converters. The path every Spring MVC request takes, and where your code should hook in.
date: 2026-10-30
category: Spring Boot
difficulty: Beginner
tags: [spring-mvc, architecture, spring-security]
playground: request-lifecycle
hero: request-path
related: [jwt-is-encoded-not-encrypted]
---

## What problem are we solving?

Where should authentication go? Request logging? Validation? Error handling? The answer depends on knowing what runs **before** and **after** your controller. Your method is a small part of the journey shown above.

> **Analogy:** A request is a parcel moving through a sorting centre. Security checks it at the gate (filters), the dispatcher reads the address and routes it (DispatcherServlet), a clerk unpacks it (message converters), and only then does it reach the person it was meant for (your controller).

## The path, step by step

**1. The servlet container accepts the connection.** Embedded Tomcat reads the HTTP request and gives it a worker thread from its pool (200 by default, `server.tomcat.threads.max`). That thread carries the request all the way through your code.

**2. The filter chain runs.** Servlet filters run before Spring MVC sees anything. Spring Security is plugged in here as a filter that delegates to its own `SecurityFilterChain`. An unauthenticated request is rejected with `401` and **never reaches** the DispatcherServlet.

**3. DispatcherServlet routes it.** It asks the `HandlerMapping` which controller method matches the path and HTTP method, then runs `HandlerInterceptor.preHandle`.

**4. Arguments are resolved.** Jackson turns the JSON body into your DTO, and `@Valid` runs Bean Validation. If validation fails, `MethodArgumentNotValidException` is thrown and **your method never runs**.

```java
@PostMapping("/orders")
public ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrderRequest request) {
    return ResponseEntity.status(201).body(orderService.create(request));
}
```

**5. Your layers run.** The controller calls the service (usually through a transactional proxy), which calls the repository, which uses a pooled database connection.

**6. The response is written.** The return value is serialized to JSON.

> **Common mistake:** Changing response headers in `postHandle`. For `@ResponseBody` and `ResponseEntity`, the body has already been written by then, so the change is ignored. Use a filter or a `ResponseBodyAdvice`.

**7. Exceptions take a detour.** If anything throws, `DispatcherServlet` asks its exception resolvers for help, starting with `@ExceptionHandler` methods in your `@RestControllerAdvice`. Then `afterCompletion` runs and the filters unwind.

## Where to put what

| Concern | Best place | Why |
|---|---|---|
| Authentication, CORS, request IDs | Filter | Runs for every request, before routing |
| Per-endpoint checks, timing | `HandlerInterceptor` | Knows which handler was chosen |
| Input validation | `@Valid` on DTOs | Fails before your method runs |
| Business rules, transactions | Service | Reusable outside HTTP |
| Error responses | `@RestControllerAdvice` | One consistent format |

> **Deep dive: Why a 401 never reaches your @ControllerAdvice**
> `@ControllerAdvice` is part of Spring MVC, which starts at the DispatcherServlet. Security filters run earlier, in the servlet filter chain, so their failures are handled by Spring Security's `AuthenticationEntryPoint` and `AccessDeniedHandler`. Customize those if you want the same error format for 401 and 403.

> **Interview takeaway:** Tomcat thread → filters (security) → DispatcherServlet → interceptor `preHandle` → argument resolution and validation → controller → service → repository → response serialization → `postHandle` / `afterCompletion` → filters unwind. Know which layer each concern belongs in, and why.
