package com.tasktodo.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
    String secret,
    String issuer,
    long accessExpirationSeconds,
    long refreshExpirationSeconds
) {}
