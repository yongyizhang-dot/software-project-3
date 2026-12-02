package com.ad.scale.repository;

import com.ad.scale.model.FormSchema;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FormSchemaRepository extends ListCrudRepository<FormSchema, Long> {
    @Query("SELECT * FROM form_schema WHERE deleted = 0")
    List<FormSchema> findAllActive();
    
    @Query("SELECT * FROM form_schema WHERE scale_code = :code AND deleted = 0")
    Optional<FormSchema> findByScaleCode(String code);
}
