package com.ad.scale.repository;

import com.ad.scale.model.Hospital;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface HospitalRepository extends ListCrudRepository<Hospital, Long> {
    @Query("SELECT * FROM sys_hospital WHERE deleted = 0")
    List<Hospital> findAllActive();
    
    @Query("SELECT * FROM sys_hospital WHERE hospital_code = :code AND deleted = 0")
    Optional<Hospital> findByHospitalCode(String code);
}
