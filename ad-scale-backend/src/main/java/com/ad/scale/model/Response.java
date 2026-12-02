package com.ad.scale.model;

import java.time.LocalDateTime;

public class Response extends BaseEntity {
    private String uuid;
    private String assessmentRecordUuid;
    private Long formSchemaId;
    private Long submittedBy;
    private LocalDateTime submitTime;
    private String responses; // JSON字符串

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }
    public String getAssessmentRecordUuid() { return assessmentRecordUuid; }
    public void setAssessmentRecordUuid(String assessmentRecordUuid) { this.assessmentRecordUuid = assessmentRecordUuid; }
    public Long getFormSchemaId() { return formSchemaId; }
    public void setFormSchemaId(Long formSchemaId) { this.formSchemaId = formSchemaId; }
    public Long getSubmittedBy() { return submittedBy; }
    public void setSubmittedBy(Long submittedBy) { this.submittedBy = submittedBy; }
    public LocalDateTime getSubmitTime() { return submitTime; }
    public void setSubmitTime(LocalDateTime submitTime) { this.submitTime = submitTime; }
    public String getResponses() { return responses; }
    public void setResponses(String responses) { this.responses = responses; }
}
