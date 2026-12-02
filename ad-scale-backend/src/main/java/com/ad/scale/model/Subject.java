package com.ad.scale.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;
import java.time.LocalDate;

@Table("subject")
public class Subject extends BaseEntity {
    @Id
    private String uuid;
    private Long hospitalId;
    private String patientNo;
    private String name;
    private Integer gender;
    private LocalDate birthDate;
    private Integer educationYears;
    private String occupation;
    private Integer marriage;
    private String phone;
    private String address;
    private Integer familyDementia;

    public String getUuid() { return uuid; }
    public void setUuid(String uuid) { this.uuid = uuid; }
    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
    public String getPatientNo() { return patientNo; }
    public void setPatientNo(String patientNo) { this.patientNo = patientNo; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Integer getGender() { return gender; }
    public void setGender(Integer gender) { this.gender = gender; }
    public LocalDate getBirthDate() { return birthDate; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public Integer getEducationYears() { return educationYears; }
    public void setEducationYears(Integer educationYears) { this.educationYears = educationYears; }
    public String getOccupation() { return occupation; }
    public void setOccupation(String occupation) { this.occupation = occupation; }
    public Integer getMarriage() { return marriage; }
    public void setMarriage(Integer marriage) { this.marriage = marriage; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public Integer getFamilyDementia() { return familyDementia; }
    public void setFamilyDementia(Integer familyDementia) { this.familyDementia = familyDementia; }
}
