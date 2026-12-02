package com.ad.scale.repository;

import com.ad.scale.model.Response;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ResponseRepository extends ListCrudRepository<Response, String> {
    @Query("SELECT * FROM response WHERE deleted = 0 AND assessment_record_uuid = :assessmentUuid")
    List<Response> findByAssessmentRecordUuid(String assessmentUuid);
    
    @Query("SELECT * FROM response WHERE uuid = :uuid AND deleted = 0")
    Optional<Response> findByUuidAndNotDeleted(String uuid);
}
