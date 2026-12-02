package com.ad.scale.repository;

import com.ad.scale.model.AssessmentRecord;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AssessmentRecordRepository extends ListCrudRepository<AssessmentRecord, String> {
    @Query("SELECT * FROM assessment_record WHERE deleted = 0 AND subject_uuid = :subjectUuid")
    List<AssessmentRecord> findBySubjectUuid(String subjectUuid);
    
    @Query("SELECT * FROM assessment_record WHERE deleted = 0 AND hospital_id = :hospitalId")
    List<AssessmentRecord> findByHospitalId(Long hospitalId);
}
