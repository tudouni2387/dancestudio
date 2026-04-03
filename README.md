# Cypher Board - 舞室管理系统

## 快速启动

### 1. 准备 MySQL 数据库

```sql
CREATE DATABASE dance_studio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

修改 `backend/src/main/resources/application.yml` 中的数据库账号密码（默认 root / 987789）。

### 2. 启动后端（IDEA 或 Maven）

**方式一：IDEA**
- 打开项目，将 `backend` 设为 Maven 模块
- 右键 `DanceStudioApplication.java` → Run

**方式二：命令行**
```bash
cd backend
mvn spring-boot:run
```

后端启动后访问 http://localhost:8080 ，Swagger 文档：http://localhost:8080/swagger-ui.html

### 3. 启动前端

```bash
npm install
npm run dev
```

前端默认 http://localhost:3000 ，请求会通过 Vite 代理转发到后端 8080 端口。

### 4. 测试账号

| 角色     | 用户名 | 密码     |
|----------|--------|----------|
| 管理员   | admin  | admin123 |
| 普通用户 | user   | user123  |

---

## 项目结构

- `backend/` - Spring Boot 后端（JPA + MySQL + JWT + 七牛云）
- `components/` - React 前端组件
- `lib/api.ts` - 统一 API 配置

## 视频上传与七牛云

视频上传已改为**后端代理上传**，不再由浏览器直连七牛云，可避免本地开发时七牛云不识别 localhost 的问题。

## 使用 Nginx 反向代理（可选）

若需通过 nginx 统一入口访问，可参考 `nginx.conf.example`：

1. 确保前端 `npm run dev` 运行在 3000 端口
2. 确保后端运行在 8080 端口
3. 将示例配置复制到 nginx 的 `conf` 目录并 include，或合并到现有 server 块
4. 重启 nginx 后通过 `http://localhost` 访问

## 常见问题

**登录提示「用户名或密码错误」**
- 确保 MySQL 已启动且数据库存在
- 重启后端，让 DataInitializer 初始化/更新用户密码
- 检查 `application.yml` 中数据库连接是否正确

**后端编译报错 io.jsonwebtoken 不存在**
- 在 IDEA 中：右键 `backend/pom.xml` → Maven → Reload Project
- 或命令行执行 `mvn clean install` 重新下载依赖

**视频模块不工作 / 上传失败**
- 检查 `vite.config.ts` 中 proxy 的 target 必须为 `http://localhost:8080`（后端端口）
- 视频上传已改为后端代理，不再直连七牛云，本地开发应可正常使用
