---
title: A JWT is encoded, not encrypted
summary: What is inside a token, who can read it, and what the signature actually protects. Originally a LinkedIn carousel.
date: 2026-12-05
category: Security
difficulty: Beginner
tags: [jwt, spring-security, authentication]
playground: jwt
hero: jwt-parts
related: [spring-boot-request-lifecycle]
images:
  - /images/posts/jwt-slide-1.svg
  - /images/posts/jwt-slide-2.svg
  - /images/posts/jwt-slide-3.svg
---

## What problem are we solving?

Many developers treat a JWT like a sealed envelope. It is closer to a postcard with a tamper-evident sticker: **anyone can read it**, but nobody can change it without being noticed. Select each part of the token above to decode it.

> **Analogy:** A concert wristband. Anyone can read what is printed on it, but the special seal shows whether someone cut it and put it back on.

## Three parts, separated by dots

A JWT is `header.payload.signature`. The header and payload are JSON encoded with Base64URL, which is a reversible format, not encryption.

## The signature protects integrity, not secrecy

With HS256, the issuer computes `HMAC-SHA256(header + "." + payload, secret)`. If someone edits the payload, for example changing `"role": "USER"` to `"ADMIN"`, the signature no longer matches, and the server rejects the token with `401`.

```compare-java
// Trusting what the token says without checking it
String role = decodePayload(token).get("role");
=====
// Spring Security verifies signature and expiry first
@Bean
JwtDecoder jwtDecoder(@Value("${jwt.secret}") String secret) {
    var key = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
    return NimbusJwtDecoder.withSecretKey(key).build();
}
```

> **Common mistake:** Putting personal data or internal IDs in the payload "because it's signed". Signed is not hidden. If the data must stay private, leave it out of the token or use an encrypted JWT (JWE).

## 401 or 403?

- **401 Unauthorized**: the server cannot establish who you are. The token is missing, tampered with or expired.
- **403 Forbidden**: the token is valid and the server knows who you are, but your role does not allow this action.

## In practice

- Validate `exp` on every request and keep access tokens short-lived.
- Prefer asymmetric algorithms (RS256, ES256) when other services only need to verify tokens, so they never hold the signing key.
- Tokens are hard to revoke before they expire. Pair short access tokens with refresh tokens you can revoke.

> **Interview takeaway:** A JWT's header and payload are readable by anyone; the signature only proves they were not changed. Invalid or expired tokens get 401, valid tokens without the right role get 403. Keep tokens short-lived and never put secrets in the payload.
