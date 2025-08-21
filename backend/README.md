# 仓储管理系统后端服务

## 项目说明

这是仓储管理系统的后端服务，基于 Spring Boot 3.x 构建，提供用户认证和登录功能。

## 技术栈

- **框架**: Spring Boot 3.2.1
- **数据库**: MySQL 8.0 + MyBatis Plus
- **认证**: JWT + Spring Security
- **构建工具**: Maven

## 项目结构

```
backend/
├── src/main/java/com/warehouse/
│   ├── WarehouseApplication.java      # 启动类
│   ├── config/
│   │   └── SecurityConfig.java        # Spring Security配置
│   ├── controller/
│   │   └── AuthController.java        # 认证控制器
│   ├── service/
│   │   ├── AuthService.java           # 认证服务
│   │   └── UserDetailsServiceImpl.java # 用户详情服务
│   ├── entity/
│   │   └── User.java                  # 用户实体
│   ├── mapper/
│   │   └── UserMapper.java            # 用户Mapper
│   ├── dto/
│   │   ├── LoginRequest.java          # 登录请求DTO
│   │   └── LoginResponse.java         # 登录响应DTO
│   ├── common/
│   │   └── Result.java                # 统一响应结果
│   ├── filter/
│   │   └── JwtAuthenticationFilter.java # JWT认证过滤器
│   ├── util/
│   │   └── JwtUtil.java               # JWT工具类
│   └── exception/
│       └── GlobalExceptionHandler.java # 全局异常处理
├── src/main/resources/
│   └── application.yml                # 应用配置
└── pom.xml                            # Maven配置
```

## 快速开始

### 1. 环境要求

- JDK 17+
- Maven 3.6+
- MySQL 8.0+

### 2. 配置数据库

修改 `application.yml` 中的数据库连接信息：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/warehouse_management
    username: root
    password: 你的密码
```

### 3. 启动应用

```bash
# 方式1: Maven启动
mvn spring-boot:run

# 方式2: IDEA启动
运行 WarehouseApplication.java

# 方式3: 命令行启动
mvn clean package
java -jar target/warehouse-backend-1.0.0.jar
```

### 4. 验证启动

访问: http://localhost:8080

如果看到 401 Unauthorized 说明启动成功（需要登录才能访问）

## API接口

### 登录接口

**POST** `/api/auth/login`

请求体:
```json
{
    "username": "admin",
    "password": "123456",
    "remember": false
}
```

响应:
```json
{
    "code": 200,
    "message": "登录成功",
    "data": {
        "token": "eyJhbGciOiJIUzI1NiJ9...",
        "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
        "expires": 1703829600000,
        "user": {
            "id": 1,
            "username": "admin",
            "nickname": "系统管理员",
            "email": "admin@warehouse.com",
            "phone": "13800138000",
            "avatar": "",
            "roles": ["admin"],
            "permissions": ["dashboard", "system:user", ...],
            "lastLoginTime": "2024-12-18T10:30:00",
            "status": "active"
        }
    },
    "timestamp": 1703829600000
}
```

### 获取用户信息

**GET** `/api/auth/user-info`

请求头: `Authorization: Bearer {token}`

### 刷新Token

**POST** `/api/auth/refresh-token`

请求体:
```json
{
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

### 登出

**POST** `/api/auth/logout`

请求头: `Authorization: Bearer {token}`

## 测试账户

| 用户名 | 密码 | 角色 |
|-------|------|------|
| admin | 123456 | 系统管理员 |
| manager | 123456 | 仓库经理 |
| operator | 123456 | 操作员 |

## 前后端联调

### 修改前端API配置

修改前端 `src/api/auth.ts` 中的 `USE_MOCK` 为 `false`:

```typescript
// 是否使用Mock数据（开发环境）
const USE_MOCK = false  // 改为false使用真实API
```

### 跨域配置

后端已配置允许前端地址 `http://localhost:3000` 跨域访问

## 配置说明

### JWT配置
- **密钥**: `warehouse-management-secret-key-2024`
- **过期时间**: 2小时（7200000ms）
- **刷新Token过期时间**: 30天

### 数据库配置
- **连接池**: HikariCP（Spring Boot默认）
- **字符集**: UTF8MB4
- **时区**: Asia/Shanghai

## 开发建议

1. **密码修改**: 生产环境请修改默认密码和JWT密钥
2. **日志配置**: 生产环境建议关闭debug日志
3. **连接池**: 根据并发量调整数据库连接池大小
4. **HTTPS**: 生产环境建议启用HTTPS

## 故障排除

### 常见问题

1. **启动失败 - 端口占用**
   - 修改 `application.yml` 中的 `server.port`

2. **数据库连接失败**
   - 检查MySQL服务是否启动
   - 确认数据库连接信息是否正确
   - 确认数据库 `warehouse_management` 是否存在

3. **登录失败 - 401**
   - 检查用户名密码是否正确
   - 确认数据库中有对应用户数据

4. **跨域问题**
   - 检查前端访问地址是否在CORS配置中

### 查看日志

```bash
# 查看应用日志
tail -f logs/warehouse-backend.log

# 查看Spring Boot启动日志
mvn spring-boot:run
```

## 扩展开发

当前只实现了登录功能，如需添加其他业务API：

1. 在 `controller` 包下创建对应控制器
2. 在 `service` 包下创建业务服务
3. 在 `entity` 和 `mapper` 包下创建实体和数据访问层
4. 在 `SecurityConfig` 中配置API权限

---

**版本**: 1.0.0  
**最后更新**: 2024-12-18