package com.example.healthcloud.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.healthcloud.entity.Role;
import com.example.healthcloud.entity.Specialization;
import com.example.healthcloud.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    // Check existence
    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    // Find by email / username
    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    // Find by Supabase UUID
    Optional<User> findByUserUid(UUID userUid);

    // Get all doctors
    List<User> findByRole(Role role);

    // Get doctors by specialization
    List<User> findByRoleAndSpecialization(
            Role role,
            Specialization specialization);
}