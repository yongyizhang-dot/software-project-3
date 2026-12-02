package com.ad.scale.model;

import java.time.LocalDateTime;

/**
 * 所有实体基类 - 包含时间戳和逻辑删除字段
 */
public abstract class BaseEntity {
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted = 0;

    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
    public Integer getDeleted() { return deleted; }
    public void setDeleted(Integer deleted) { this.deleted = deleted; }
}
