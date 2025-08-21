package com.warehouse.controller;

import com.warehouse.common.Result;
import com.warehouse.dto.LoginRequest;
import com.warehouse.dto.LoginResponse;
import com.warehouse.entity.User;
import com.warehouse.mapper.UserMapper;
import com.warehouse.service.AuthService;
import com.warehouse.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.Map;

/**
 * 认证控制器
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;
    
    @Autowired
    private UserMapper userMapper;

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * 用户登录
     */
    @PostMapping("/login")
    public Result<LoginResponse> login(@RequestBody @Valid LoginRequest loginRequest) {
        try {
            LoginResponse response = authService.login(loginRequest);
            return Result.success(response);
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }
    
    /**
     * 测试接口 - 获取admin用户信息
     */
    @GetMapping("/test")
    public Result<Map<String, Object>> testGetUser() {
        Map<String, Object> data = new HashMap<>();
        User user = userMapper.selectByUsername("admin");
        if (user != null) {
            data.put("found", true);
            data.put("username", user.getUsername());
            data.put("password", user.getPassword());
            data.put("status", user.getStatus());
        } else {
            data.put("found", false);
            data.put("message", "admin用户不存在");
        }
        return Result.success(data);
    }

    /**
     * 获取用户信息
     */
    @GetMapping("/userinfo")
    public Result<User> getUserInfo(@RequestHeader("Authorization") String token) {
        try {
            // 移除Bearer前缀
            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }
            User user = authService.getUserInfo(token);
            return Result.success(user);
        } catch (Exception e) {
            return Result.error(401, e.getMessage());
        }
    }

    /**
     * 刷新token
     */
    @PostMapping("/refresh")
    public Result<LoginResponse> refreshToken(@RequestBody Map<String, String> request) {
        try {
            String refreshToken = request.get("refreshToken");
            LoginResponse response = authService.refreshToken(refreshToken);
            return Result.success(response);
        } catch (Exception e) {
            return Result.error(401, e.getMessage());
        }
    }

    /**
     * 登出
     */
    @PostMapping("/logout")
    public Result<Void> logout() {
        // 这里可以实现token黑名单等逻辑
        // 目前简单返回成功，前端清除token即可
        return Result.success("退出登录成功", null);
    }

    /**
     * 刷新token请求DTO
     */
    public static class RefreshTokenRequest {
        private String refreshToken;

        public String getRefreshToken() {
            return refreshToken;
        }

        public void setRefreshToken(String refreshToken) {
            this.refreshToken = refreshToken;
        }
    }
}