package com.warehouse.dto;

import lombok.Data;

import java.util.Date;
import java.util.List;

/**
 * 登录响应DTO
 */
@Data
public class LoginResponse {

    /**
     * 访问token
     */
    private String token;

    /**
     * 刷新token
     */
    private String refreshToken;

    /**
     * token过期时间戳
     */
    private Long expires;

    /**
     * 用户信息
     */
    private UserInfo user;

    @Data
    public static class UserInfo {
        /**
         * 用户ID
         */
        private Long id;

        /**
         * 用户名
         */
        private String username;

        /**
         * 昵称
         */
        private String nickname;

        /**
         * 邮箱
         */
        private String email;

        /**
         * 手机号
         */
        private String phone;

        /**
         * 头像
         */
        private String avatar;

        /**
         * 角色列表
         */
        private List<String> roles;

        /**
         * 权限列表
         */
        private List<String> permissions;

        /**
         * 最后登录时间
         */
        private Date lastLoginTime;

        /**
         * 状态
         */
        private String status;
    }
}