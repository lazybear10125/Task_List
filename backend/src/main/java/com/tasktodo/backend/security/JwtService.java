package com.tasktodo.backend.security;

import com.tasktodo.backend.config.JwtProperties;
import com.tasktodo.backend.entity.UserEntity;
import com.tasktodo.backend.exception.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  private static final Logger log = LoggerFactory.getLogger(JwtService.class);
  public static final String TOKEN_TYPE_ACCESS = "access";
  public static final String TOKEN_TYPE_REFRESH = "refresh";

  private final JwtProperties properties;
  private final Clock clock;
  private final SecretKey signingKey;

  public JwtService(JwtProperties properties, Clock clock) {
    this.properties = properties;
    this.clock = clock;
    this.signingKey = initializeKey(properties.secret());
  }

  private SecretKey initializeKey(String configuredSecret) {
    if (configuredSecret == null || configuredSecret.isBlank()) {
      log.warn(
          "APP_JWT_SECRET is not set; generating ephemeral HMAC key for current JVM process."
      );
      return Jwts.SIG.HS256.key().build();
    }

    byte[] raw = configuredSecret.trim().getBytes(StandardCharsets.UTF_8);
    if (raw.length < 32) {
      try {
        raw = MessageDigest.getInstance("SHA-256").digest(raw);
      } catch (NoSuchAlgorithmException ex) {
        throw new IllegalStateException("SHA-256 unavailable", ex);
      }
    }
    return Keys.hmacShaKeyFor(raw);
  }

  public String generateAccessToken(UserEntity user) {
    return buildToken(user, TOKEN_TYPE_ACCESS, properties.accessExpirationSeconds());
  }

  public String generateRefreshToken(UserEntity user) {
    return buildToken(user, TOKEN_TYPE_REFRESH, properties.refreshExpirationSeconds());
  }

  public long getAccessExpirationSeconds() {
    return properties.accessExpirationSeconds();
  }

  private String buildToken(UserEntity user, String tokenType, long ttlSeconds) {
    Instant now = clock.instant();
    Instant expiry = now.plusSeconds(ttlSeconds);

    return Jwts.builder()
        .id(UUID.randomUUID().toString())
        .issuer(properties.issuer())
        .subject(user.getId())
        .claim("email", user.getEmail())
        .claim("tv", user.getTokenVersion())
        .claim("typ", tokenType)
        .issuedAt(Date.from(now))
        .expiration(Date.from(expiry))
        .signWith(signingKey)
        .compact();
  }

  public Claims parseAndValidate(String token, String expectedType) {
    try {
      Claims claims = Jwts.parser()
          .verifyWith(signingKey)
          .clock(() -> Date.from(clock.instant()))
          .build()
          .parseSignedClaims(token)
          .getPayload();

      String tokenType = claims.get("typ", String.class);
      if (!expectedType.equals(tokenType)) {
        throw new UnauthorizedException("Invalid token type");
      }
      if (claims.getSubject() == null || claims.getSubject().isBlank()) {
        throw new UnauthorizedException("Invalid token subject");
      }
      return claims;
    } catch (UnauthorizedException ex) {
      throw ex;
    } catch (JwtException | IllegalArgumentException ex) {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }

  public long extractTokenVersion(Claims claims) {
    Number raw = claims.get("tv", Number.class);
    return raw == null ? -1L : raw.longValue();
  }
}
