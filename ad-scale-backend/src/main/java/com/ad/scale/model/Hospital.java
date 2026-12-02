package com.ad.scale.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table("sys_hospital")
public class Hospital extends BaseEntity {
    @Id
    private Long id;
    private String hospitalCode;
    private String hospitalName;
    private String address;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getHospitalCode() { return hospitalCode; }
    public void setHospitalCode(String hospitalCode) { this.hospitalCode = hospitalCode; }
    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}
