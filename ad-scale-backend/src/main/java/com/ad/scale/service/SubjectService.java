package com.ad.scale.service;

import com.ad.scale.model.Subject;
import com.ad.scale.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SubjectService {
    @Autowired
    private SubjectRepository subjectRepository;

    public List<Subject> getAllSubjects(Long hospitalId) {
        if (hospitalId != null) {
            return subjectRepository.findByHospitalId(hospitalId);
        }
        // 超级管理员可查看所有
        return (List<Subject>) subjectRepository.findAll();
    }

    public Subject getSubjectByUuid(String uuid) {
        return subjectRepository.findById(uuid).orElse(null);
    }

    public Subject createSubject(Subject subject) {
        // 如果前端没传 uuid，自动生成
        if (subject.getUuid() == null || subject.getUuid().isEmpty()) {
            subject.setUuid(java.util.UUID.randomUUID().toString());
        }
        subject.setDeleted(0);
        return subjectRepository.save(subject);
    }

    public Subject updateSubject(String uuid, Subject updated) {
        Subject existing = subjectRepository.findById(uuid).orElse(null);
        if (existing == null) return null;
        existing.setName(updated.getName());
        existing.setGender(updated.getGender());
        existing.setBirthDate(updated.getBirthDate());
        existing.setEducationYears(updated.getEducationYears());
        existing.setOccupation(updated.getOccupation());
        existing.setMarriage(updated.getMarriage());
        existing.setPhone(updated.getPhone());
        existing.setAddress(updated.getAddress());
        existing.setFamilyDementia(updated.getFamilyDementia());
        return subjectRepository.save(existing);
    }
}
