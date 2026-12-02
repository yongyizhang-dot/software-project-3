package com.ad.scale.controller;

import com.ad.scale.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

/**
 * 认证接口 - 登录
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    /**
     * POST /api/auth/login
     * Body: {"username": "admin", "password": "admin123"}
     * Returns: {"token": "...", "userId": 1, "username": "admin", ...}
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        Map<String, Object> result = authService.login(credentials.get("username"), credentials.get("password"));
        if (result != null) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.status(401).body(Map.of("error", "用户名或密码错误"));
    }
}
