package com.ad.scale.repository;

import com.ad.scale.model.User;
import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends ListCrudRepository<User, Long> {
    @Query("SELECT * FROM sys_user WHERE deleted = 0")
    List<User> findAllActive();
    
    @Query("SELECT * FROM sys_user WHERE username = :username AND deleted = 0")
    Optional<User> findByUsername(String username);
}
