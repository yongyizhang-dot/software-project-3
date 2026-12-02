package com.ad.scale.service;

import com.ad.scale.model.Hospital;
import com.ad.scale.repository.HospitalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class HospitalService {
    @Autowired
    private HospitalRepository hospitalRepository;

    public List<Hospital> getAllHospitals() {
        return hospitalRepository.findAllActive();
    }

    public Hospital createHospital(Hospital hospital) {
        hospital.setDeleted(0);
        return hospitalRepository.save(hospital);
    }

    public Hospital getHospitalById(Long id) {
        return hospitalRepository.findById(id).orElse(null);
    }
}
