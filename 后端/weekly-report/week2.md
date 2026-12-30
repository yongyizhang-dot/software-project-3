# 第5周周记

**工作内容**：

这周主要完成了开发环境的配置和项目初始化工作。

首先配置了JDK环境变量，将`D:\java\jdk-27\bin`添加到了系统PATH中。然后验证了Maven的可用性，发现VS Code自带的Maven插件可以正常工作，不需要单独安装Maven。

接着在MySQL Workbench中创建了数据库`dementia_scale_system`，使用utf8mb4字符集。然后开始初始化Spring Boot项目，通过Spring Initializr生成了项目骨架，配置了Spring Boot 3.4.0和Java 27的兼容性。

在配置`application.properties`连接MySQL时，遇到了Spring Boot版本和Gradle版本不兼容的问题。经过调试，最终将Gradle版本调整为与Spring Boot 3.4.0兼容的版本，项目可以正常启动。

**遇到的问题**：
- Spring Boot 4.2.0和Gradle 9.9.2版本不匹配，导致Java toolchain错误
- 通过降级到Spring Boot 3.4.0解决了兼容性问题

**下周计划**：
- 实现患者（Subject）的新增和查询接口
- 使用Postman测试接口，打通后端到数据库的完整链路
