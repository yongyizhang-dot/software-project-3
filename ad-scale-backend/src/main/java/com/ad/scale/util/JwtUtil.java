package com.ad.scale.util;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {
    // 至少 256 bits (32 bytes)
    private final SecretKey key = Keys.hmacShaKeyFor("ADScaleSystemSecretKey2026SecureLongString!".getBytes(StandardCharsets.UTF_8));
    private final long expiration = 86400000; // 24小时

    public String generateToken(String username, Long hospitalId, Integer role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("hospitalId", hospitalId);
        claims.put("role", role);
        return Jwts.builder()
                .claims(claims)
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(key)
                .compact();
    }

    public String extractUsername(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();
    }

    public boolean isTokenExpired(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getExpiration().before(new Date());
    }
}
