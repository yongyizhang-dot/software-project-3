package com.ad.scale.service;

import com.ad.scale.model.AssessmentRecord;
import com.ad.scale.repository.AssessmentRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AssessmentService {
    @Autowired
    private AssessmentRecordRepository assessmentRecordRepository;

    public List<AssessmentRecord> getAllAssessments(Long hospitalId) {
        if (hospitalId != null) {
            return assessmentRecordRepository.findByHospitalId(hospitalId);
        }
        return (List<AssessmentRecord>) assessmentRecordRepository.findAll();
    }

    public List<AssessmentRecord> getAssessmentsBySubject(String subjectUuid) {
        return assessmentRecordRepository.findBySubjectUuid(subjectUuid);
    }

    public AssessmentRecord createAssessment(AssessmentRecord record) {
        record.setDeleted(0);
        return assessmentRecordRepository.save(record);
    }
}
