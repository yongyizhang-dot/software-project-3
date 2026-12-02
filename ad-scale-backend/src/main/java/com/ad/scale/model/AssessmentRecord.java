package com.ad.scale.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class AssessmentRecord extends BaseEntity {
    private String uuid;
    private String subjectUuid;
    private Long doctorId;
    private Long hospitalId;
    private LocalDateTime assessTime;
    private Integer assessType; // 1-基线期, 2-随访期
    private LocalDate followUpDate;
    private String remark;

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }
    public String getSubjectUuid() { return subjectUuid; }
    public void setSubjectUuid(String subjectUuid) { this.subjectUuid = subjectUuid; }
    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
    public LocalDateTime getAssessTime() { return assessTime; }
    public void setAssessTime(LocalDateTime assessTime) { this.assessTime = assessTime; }
    public Integer getAssessType() { return assessType; }
    public void setAssessType(Integer assessType) { this.assessType = assessType; }
    public LocalDate getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
}
