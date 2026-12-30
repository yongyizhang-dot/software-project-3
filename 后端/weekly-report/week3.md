# 第6周周记

**工作内容**：

这周实现了项目的第一个最小demo——患者新增和查询接口，成功打通了从后端到数据库的完整链路。

首先创建了`Subject`实体类，包含患者的基本信息字段（姓名、性别、出生日期、教育年限等）。然后创建了对应的Repository接口和Service层，最后实现了Controller接口。

在测试过程中遇到了一个棘手的问题：Spring Data JDBC的`save()`方法会根据`@Id`字段是否为null来判断是INSERT还是UPDATE操作。由于前端传入了UUID，但数据库中不存在该记录时，`save()`会误判为UPDATE操作，导致报错。

经过反复调试，最终解决方案是为Repository添加了自定义的`@Modifying @Query` INSERT方法，在Service层先查询记录是否存在，不存在时使用自定义的INSERT方法插入数据。

使用Postman测试后，患者新增和查询接口可以正常工作，返回了正确的JSON数据。

**遇到的问题**：
- Spring Data JDBC的save()判重逻辑导致新增失败
- 通过自定义@Modifying @Query INSERT方法解决了问题

**下周计划**：
- 实现评估记录（AssessmentRecord）和量表答卷（Response）的接口
- 开始对接算法同学的算分规则
