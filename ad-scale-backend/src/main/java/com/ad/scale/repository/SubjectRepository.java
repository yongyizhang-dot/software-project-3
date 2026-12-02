package com.ad.scale.repository;

import com.ad.scale.model.Subject;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubjectRepository extends ListCrudRepository<Subject, String> {
    @Query("SELECT * FROM subject WHERE deleted = 0 AND hospital_id = :hospitalId")
    List<Subject> findByHospitalId(Long hospitalId);
}
