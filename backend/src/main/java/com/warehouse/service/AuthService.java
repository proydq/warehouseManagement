package com.warehouse.service;

import com.warehouse.dto.LoginRequest;
import com.warehouse.dto.LoginResponse;
import com.warehouse.entity.User;
import com.warehouse.mapper.UserMapper;
import com.warehouse.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Date;

/**
 * 认证服务类
 */
@Service
public class AuthService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Value("${jwt.expiration}")
    private Long tokenExpiration;

    /**
     * 用户登录
     */
    public LoginResponse login(LoginRequest loginRequest) {
        // 1. 验证用户名和密码
        System.out.println("登录请求 - 用户名: " + loginRequest.getUsername() + ", 密码: " + loginRequest.getPassword());
        
        User user = userMapper.selectByUsername(loginRequest.getUsername());
        if (user == null) {
            System.out.println("用户不存在: " + loginRequest.getUsername());
            throw new RuntimeException("用户名或密码错误");
        }
        
        System.out.println("查询到用户 - 用户名: " + user.getUsername() + ", 密码: " + user.getPassword() + ", 状态: " + user.getStatus());

        if (!"active".equals(user.getStatus())) {
            System.out.println("用户状态不是active: " + user.getStatus());
            throw new RuntimeException("账号已被禁用，请联系管理员");
        }

        // 使用BCrypt密码验证
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            System.out.println("密码不匹配");
            throw new RuntimeException("用户名或密码错误");
        }
        
        System.out.println("登录验证通过");

        // 2. 无权限系统，跳过角色和权限查询

        // 3. 生成token
        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId(), user.getUsername());

        // 4. 更新登录信息
        user.setLastLoginTime(new Date());
        user.setLoginCount(user.getLoginCount() + 1);
        userMapper.updateById(user);

        // 5. 构建响应
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setRefreshToken(refreshToken);
        response.setExpires(System.currentTimeMillis() + tokenExpiration);

        // 用户信息
        LoginResponse.UserInfo userInfo = new LoginResponse.UserInfo();
        userInfo.setId(user.getId());
        userInfo.setUsername(user.getUsername());
        userInfo.setNickname(user.getNickname());
        userInfo.setEmail(user.getEmail());
        userInfo.setPhone(user.getPhone());
        userInfo.setAvatar(user.getAvatar());
        userInfo.setRoles(null);
        userInfo.setPermissions(null);
        userInfo.setLastLoginTime(user.getLastLoginTime());
        userInfo.setStatus(user.getStatus());

        response.setUser(userInfo);

        return response;
    }

    /**
     * 获取用户信息
     */
    public User getUserInfo(String token) {
        String username = jwtUtil.getUsernameFromToken(token);
        if (username == null) {
            throw new RuntimeException("无效的token");
        }

        User user = userMapper.selectByUsername(username);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        // 无权限系统，跳过权限查询

        return user;
    }

    /**
     * 刷新token
     */
    public LoginResponse refreshToken(String refreshToken) {
        if (!jwtUtil.canTokenBeRefreshed(refreshToken)) {
            throw new RuntimeException("刷新token已过期");
        }

        String username = jwtUtil.getUsernameFromToken(refreshToken);
        Long userId = jwtUtil.getUserIdFromToken(refreshToken);
        
        if (username == null || userId == null) {
            throw new RuntimeException("无效的刷新token");
        }

        // 生成新的token
        String newToken = jwtUtil.generateToken(userId, username);
        String newRefreshToken = jwtUtil.generateRefreshToken(userId, username);

        // 获取用户信息
        User user = userMapper.selectByUsername(username);

        // 构建响应
        LoginResponse response = new LoginResponse();
        response.setToken(newToken);
        response.setRefreshToken(newRefreshToken);
        response.setExpires(System.currentTimeMillis() + tokenExpiration);

        LoginResponse.UserInfo userInfo = new LoginResponse.UserInfo();
        userInfo.setId(user.getId());
        userInfo.setUsername(user.getUsername());
        userInfo.setNickname(user.getNickname());
        userInfo.setEmail(user.getEmail());
        userInfo.setPhone(user.getPhone());
        userInfo.setAvatar(user.getAvatar());
        userInfo.setRoles(null);
        userInfo.setPermissions(null);
        userInfo.setLastLoginTime(user.getLastLoginTime());
        userInfo.setStatus(user.getStatus());

        response.setUser(userInfo);

        return response;
    }
}