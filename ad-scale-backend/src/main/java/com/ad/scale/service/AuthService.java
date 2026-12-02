package com.ad.scale.service;

import com.ad.scale.model.User;
import com.ad.scale.repository.UserRepository;
import com.ad.scale.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * 用户登录，返回 JWT Token
     */
    public Map<String, Object> login(String username, String password) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // 简单密码比对，生产环境请使用 BCrypt
            if (user.getPassword().equals(password)) {
                String token = jwtUtil.generateToken(user.getUsername(), user.getHospitalId(), user.getRole());
                Map<String, Object> result = new HashMap<>();
                result.put("token", token);
                result.put("userId", user.getId());
                result.put("username", user.getUsername());
                result.put("realName", user.getRealName());
                result.put("role", user.getRole());
                result.put("hospitalId", user.getHospitalId());
                return result;
            }
        }
        return null;
    }
}
