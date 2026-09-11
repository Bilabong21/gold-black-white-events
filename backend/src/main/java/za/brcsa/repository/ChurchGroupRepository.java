package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.ChurchGroup;

import java.util.Optional;

public interface ChurchGroupRepository extends JpaRepository<ChurchGroup, Long> {
    Optional<ChurchGroup> findBySlug(String slug);
}
