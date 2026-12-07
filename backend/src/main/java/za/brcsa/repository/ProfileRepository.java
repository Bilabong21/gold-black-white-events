package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Profile;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProfileRepository extends JpaRepository<Profile, UUID> {
    Optional<Profile> findByEmail(String email);
    Optional<Profile> findByUserId(UUID userId);
    List<Profile> findByRole(String role);
    List<Profile> findByRoleAndStatus(String role, String status);
    List<Profile> findByStatus(String status);
    boolean existsByEmail(String email);
}
