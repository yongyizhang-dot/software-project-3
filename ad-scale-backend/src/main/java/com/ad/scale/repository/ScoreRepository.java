package com.ad.scale.repository;

import com.ad.scale.model.Score;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ScoreRepository extends ListCrudRepository<Score, String> {
    @Query("SELECT * FROM score WHERE deleted = 0 AND response_uuid = :responseUuid")
    Optional<Score> findByResponseUuid(String responseUuid);
    
    @Query("SELECT * FROM score WHERE deleted = 0")
    List<Score> findAllActive();
}
