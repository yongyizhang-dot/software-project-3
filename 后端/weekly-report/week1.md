# 第4周周记

**工作内容**：

这周是项目启动的第一周，我主要负责后端开发工作。首先仔细研读了项目交接文档，了解了整个AD临床前期SCD人群筛查量表系统的业务需求。系统需要支持20多个认知评估量表的录入、自动算分和结果查看，包括SCD-Q9、MMSE、MoCA-B、CDR、ADAS-cog等。

在环境准备方面，我检查了本地开发环境。JDK已经安装在`D:\java\jdk-27`，但还没有配置环境变量，直接运行`java`命令会报错。MySQL 8.0和MySQL Workbench已经安装好，数据库服务正常运行。Maven没有独立安装，但VS Code的Java插件自带了Maven支持。

**遇到的问题**：
- JDK环境变量未配置，需要手动添加
- Maven环境未配置，需要确认VS Code插件是否能正常工作

**下周计划**：
- 配置JDK和Maven环境变量
- 在MySQL Workbench中创建数据库`dementia_scale_system`
- 初始化Spring Boot项目
