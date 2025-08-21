# API规范约束提示词

## 🌐 API设计约束规范

### 核心设计原则

```
必须严格遵守的API设计约束：

## 协议规范
✅ RESTful风格 - 资源导向，HTTP动词语义化
✅ HTTPS协议 - 生产环境强制使用
✅ Content-Type: application/json
✅ 统一编码：UTF-8

## 版本管理
✅ URL版本控制：/api/v1/、/api/v2/
✅ 版本向后兼容
✅ 废弃版本提前通知

## 认证授权
✅ JWT Token认证
✅ RBAC权限模型
✅ Bearer Token传递
```

------

## 📋 URL设计规范

### RESTful路径约束

```
# 标准RESTful设计模式
GET    /api/v1/users              # 获取用户列表
GET    /api/v1/users/{id}         # 获取单个用户
POST   /api/v1/users              # 创建用户
PUT    /api/v1/users/{id}         # 更新用户(全量)
PATCH  /api/v1/users/{id}         # 更新用户(部分)
DELETE /api/v1/users/{id}         # 删除用户

# 嵌套资源
GET    /api/v1/users/{id}/orders  # 获取用户的订单
POST   /api/v1/users/{id}/orders  # 为用户创建订单

# 操作动作(非CRUD)
POST   /api/v1/users/{id}/activate     # 激活用户
POST   /api/v1/users/{id}/reset-password # 重置密码
POST   /api/v1/orders/{id}/cancel      # 取消订单
```

### 命名规范

```
# URL路径规范
- 使用小写字母
- 单词用连字符分隔 (kebab-case)
- 资源用复数形式
- 避免动词，使用名词

✅ 正确示例
/api/v1/user-profiles
/api/v1/access-logs
/api/v1/ai-embeddings

❌ 错误示例
/api/v1/getUserProfile
/api/v1/user_profiles  
/api/v1/getAccessLog
```

------

## 📤 请求格式规范

### 请求头约束

```http
# 必须包含的请求头
Authorization: Bearer {jwt-token}
Content-Type: application/json
X-Request-ID: {uuid}              # 请求追踪ID
X-Client-Version: 1.0.0           # 客户端版本
Accept: application/json
User-Agent: {client-info}

# 可选请求头
X-Idempotency-Key: {uuid}         # 幂等性标识
X-Forwarded-For: {client-ip}      # 客户端IP
Accept-Language: zh-CN,en-US      # 语言偏好
```

### 请求体规范

```json
# POST/PUT请求体示例
{
  "username": "johndoe",
  "email": "john@example.com",
  "profile": {
    "firstName": "John",
    "lastName": "Doe",
    "age": 30
  },
  "tags": ["admin", "vip"],
  "metadata": {}
}

# PATCH请求体示例(部分更新)
{
  "email": "newemail@example.com",
  "profile": {
    "age": 31
  }
}
```

### 查询参数规范

```
# 分页参数
GET /api/v1/users?page=1&size=20&sort=createdAt,desc

# 过滤参数
GET /api/v1/users?status=active&role=admin&search=john

# 时间范围
GET /api/v1/logs?startTime=2025-01-01T00:00:00Z&endTime=2025-01-31T23:59:59Z

# 字段选择
GET /api/v1/users?fields=id,username,email

# 关联数据
GET /api/v1/users?include=profile,orders
```

------

## 📥 响应格式规范

### 统一响应结构

```json
# 成功响应 (使用已有的ResponseEntity格式)
{
  "code": 200,
  "message": "success", 
  "data": {
    "id": "uuid-string",
    "username": "johndoe",
    "email": "john@example.com"
  },
  "requestId": "uuid-request-id",
  "timestamp": "2025-01-15T10:30:00Z"
}

# 分页响应 (使用已有的ResponsePageDataEntity格式)
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 100,
    "rows": [
      {"id": "1", "username": "user1"},
      {"id": "2", "username": "user2"}
    ],
    "page": 1,
    "size": 20,
    "totalPages": 5
  },
  "requestId": "uuid-request-id",
  "timestamp": "2025-01-15T10:30:00Z"
}

# 错误响应
{
  "code": 400,
  "message": "用户名已存在",
  "data": null,
  "error": {
    "errorCode": "USER_001",
    "field": "username",
    "details": "用户名 'johndoe' 已被注册"
  },
  "requestId": "uuid-request-id",
  "timestamp": "2025-01-15T10:30:00Z"
}
```

### HTTP状态码规范

```
# 成功状态码
200 OK          - 请求成功
201 Created     - 资源创建成功
204 No Content  - 删除成功，无返回内容

# 客户端错误
400 Bad Request     - 请求参数错误
401 Unauthorized    - 未认证
403 Forbidden      - 权限不足
404 Not Found      - 资源不存在
409 Conflict       - 资源冲突(如重复创建)
422 Unprocessable Entity - 参数验证失败
429 Too Many Requests    - 请求限流

# 服务端错误
500 Internal Server Error - 服务器内部错误
502 Bad Gateway          - 网关错误
503 Service Unavailable  - 服务不可用
```

------

## 🔒 认证授权规范

### JWT Token规范

```json
# JWT Header
{
  "alg": "HS256",
  "typ": "JWT"
}

# JWT Payload
{
  "sub": "user-uuid",           # 用户ID
  "username": "johndoe",        # 用户名
  "roles": ["ADMIN", "USER"],   # 角色列表
  "permissions": [              # 权限列表
    "user:read",
    "user:write", 
    "order:read"
  ],
  "exp": 1672531200,           # 过期时间
  "iat": 1672444800,           # 签发时间
  "jti": "token-uuid"          # Token唯一标识
}
```

### RBAC权限模型

```java
// 权限级别定义
public enum Permission {
    // 用户权限
    USER_READ("user:read"),
    USER_WRITE("user:write"),
    USER_DELETE("user:delete"),
    
    // 订单权限  
    ORDER_READ("order:read"),
    ORDER_WRITE("order:write"),
    ORDER_CANCEL("order:cancel"),
    
    // 系统权限
    SYSTEM_CONFIG("system:config"),
    SYSTEM_LOG("system:log"),
    
    // AI权限
    AI_QUERY("ai:query"),
    AI_TRAIN("ai:train")
}

// 角色权限映射
public enum Role {
    GUEST(Set.of(USER_READ, ORDER_READ)),
    USER(Set.of(USER_READ, USER_WRITE, ORDER_READ, ORDER_WRITE)),
    ADMIN(Set.of(/* 所有权限 */)),
    AI_ENGINEER(Set.of(USER_READ, AI_QUERY, AI_TRAIN))
}
```

### 权限控制注解

```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    
    @PreAuthorize("hasPermission('user:read')")
    @GetMapping
    public ResponseEntity<List<User>> getUsers() {
        // 获取用户列表
    }
    
    @PreAuthorize("hasPermission('user:write')")
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        // 创建用户
    }
    
    @PreAuthorize("hasPermission('user:delete') or authentication.name == #userId")
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable String userId) {
        // 删除用户(管理员或本人)
    }
}
```

------

## 🔍 请求追踪规范

### 请求ID规范

```java
@Component
public class RequestIdFilter implements Filter {
    
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, 
                        FilterChain chain) throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        // 获取或生成请求ID
        String requestId = httpRequest.getHeader("X-Request-ID");
        if (requestId == null) {
            requestId = UUID.randomUUID().toString();
        }
        
        // 设置到响应头和MDC
        httpResponse.setHeader("X-Request-ID", requestId);
        MDC.put("requestId", requestId);
        
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.clear();
        }
    }
}

// 日志中包含请求ID
@Slf4j
@RestController
public class UserController {
    
    @GetMapping("/api/v1/users/{id}")
    public ResponseEntity<User> getUser(@PathVariable String id) {
        log.info("获取用户信息: userId={}", id); // 自动包含requestId
        // ...
    }
}
```

------

## ⚠️ 错误码体系

### 错误码规范

```java
public enum ErrorCode {
    // 系统级错误 (SYS_xxx)
    SYS_001("系统内部错误"),
    SYS_002("参数验证失败"),
    SYS_003("请求超时"),
    SYS_004("服务不可用"),
    
    // 用户相关 (USER_xxx)
    USER_001("用户名已存在"),
    USER_002("用户不存在"),
    USER_003("密码错误"),
    USER_004("用户已被禁用"),
    
    // 权限相关 (AUTH_xxx) 
    AUTH_001("未登录"),
    AUTH_002("Token已过期"),
    AUTH_003("权限不足"),
    AUTH_004("账户被锁定"),
    
    // 业务相关 (BIZ_xxx)
    BIZ_001("订单不存在"),
    BIZ_002("库存不足"),
    BIZ_003("订单已取消"),
    
    // AI相关 (AI_xxx)
    AI_001("向量化服务不可用"),
    AI_002("模型推理失败"),
    AI_003("向量维度不匹配");
    
    private final String message;
    
    ErrorCode(String message) {
        this.message = message;
    }
}
```

### 异常处理

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {
    
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<Object> handleBusinessException(BusinessException e) {
        log.warn("业务异常: code={}, message={}", e.getErrorCode(), e.getMessage());
        
        Map<String, Object> error = Map.of(
            "errorCode", e.getErrorCode(),
            "field", e.getField(),
            "details", e.getMessage()
        );
        
        return ResponseEntity.fail(400, e.getMessage())
            .setError(error)
            .setRequestId(MDC.get("requestId"))
            .setTimestamp(Instant.now());
    }
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<Object> handleValidationException(ValidationException e) {
        return ResponseEntity.fail(ErrorCode.SYS_002, "参数验证失败");
    }
}
```

------

## 🚦 限流规范

### 限流策略

```java
@RestController
@RequestMapping("/api/v1")
public class ApiController {
    
    // IP限流：每个IP每分钟100次请求
    @RateLimiter(key = "#request.remoteAddr", rate = 100, duration = 60)
    @GetMapping("/public/info")
    public ResponseEntity<Object> getPublicInfo(HttpServletRequest request) {
        // 公开接口
    }
    
    // 用户限流：每个用户每分钟50次请求
    @RateLimiter(key = "authentication.name", rate = 50, duration = 60)
    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUser(@PathVariable String id) {
        // 用户接口
    }
    
    // AI接口限流：每个用户每小时10次请求
    @RateLimiter(key = "authentication.name", rate = 10, duration = 3600)
    @PostMapping("/ai/chat")
    public ResponseEntity<Object> aiChat(@RequestBody ChatRequest request) {
        // AI聊天接口
    }
}

// 限流响应格式
{
  "code": 429,
  "message": "请求过于频繁，请稍后再试",
  "data": null,
  "error": {
    "errorCode": "SYS_005",
    "retryAfter": 60,  // 重试间隔(秒)
    "limit": 100,      // 限制次数
    "remaining": 0     // 剩余次数
  }
}
```

------

## 🔄 幂等性规范

### 幂等性实现

```java
@RestController
public class OrderController {
    
    @Autowired
    private IdempotencyService idempotencyService;
    
    @PostMapping("/api/v1/orders")
    @Idempotent(expire = 3600) // 1小时内幂等
    public ResponseEntity<Order> createOrder(
            @RequestBody OrderRequest request,
            @RequestHeader("X-Idempotency-Key") String idempotencyKey) {
        
        // 检查幂等性
        if (idempotencyService.isDuplicate(idempotencyKey)) {
            Order existingOrder = idempotencyService.getResult(idempotencyKey);
            return ResponseEntity.success(existingOrder);
        }
        
        // 创建订单
        Order order = orderService.createOrder(request);
        
        // 保存幂等性结果
        idempotencyService.saveResult(idempotencyKey, order);
        
        return ResponseEntity.success(order);
    }
}
```

------

## 📝 完整API约束提示词

```
【API设计约束】
协议：RESTful + HTTPS + JSON，版本管理/api/v1/，JWT认证
响应格式：{code,message,data,requestId,timestamp}，使用现有ResponseEntity

【URL规范】
- RESTful风格：GET/POST/PUT/PATCH/DELETE
- 路径：kebab-case，复数名词，避免动词
- 查询参数：page/size/sort/search/fields/include

【认证授权】
- JWT Token: Bearer {token}
- RBAC权限模型：角色+权限
- @PreAuthorize("hasPermission('resource:action')")

【请求追踪】
- 请求头：X-Request-ID (UUID)
- 响应头：X-Request-ID
- 日志MDC：自动包含requestId

【错误码体系】
- 系统级：SYS_xxx，用户：USER_xxx，权限：AUTH_xxx
- 业务：BIZ_xxx，AI：AI_xxx
- 统一异常处理：@RestControllerAdvice

【限流幂等】
- @RateLimiter：IP/用户/接口级别限流
- @Idempotent：X-Idempotency-Key幂等性控制
- 429状态码：限流响应格式

【HTTP状态码】
200成功，201创建，400参数错误，401未认证，403权限不足，404未找到，429限流，500服务器错误
```

------

## ✅ API设计检查清单

**基础规范检查：**

- [ ] 使用RESTful风格设计
- [ ] URL路径使用kebab-case
- [ ] 包含版本号/api/v1/
- [ ] 使用正确的HTTP动词
- [ ] 响应格式符合ResponseEntity规范

**认证授权检查：**

- [ ] JWT Token认证
- [ ] RBAC权限模型实现
- [ ] @PreAuthorize权限控制
- [ ] 权限级别划分合理

**可观测性检查：**

- [ ] 请求ID追踪机制
- [ ] 结构化错误码体系
- [ ] 统一异常处理
- [ ] 日志包含请求上下文

**性能安全检查：**

- [ ] API限流策略
- [ ] 幂等性保证
- [ ] 输入参数验证
- [ ] 敏感数据脱敏

这样您就有了完整的API设计规范，确保接口的一致性、安全性和可维护性！