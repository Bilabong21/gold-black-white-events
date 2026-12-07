package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.ChurchGroup;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChurchGroupRepository extends JpaRepository<ChurchGroup, UUID> {
    Optional<ChurchGroup> findBySlug(String slug);
    List<ChurchGroup> findByBranchId(UUID branchId);
    List<ChurchGroup> findAllByOrderByNameAsc();
}
