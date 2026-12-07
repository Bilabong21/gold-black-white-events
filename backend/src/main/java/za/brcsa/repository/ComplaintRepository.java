package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Complaint;
import java.util.List;
import java.util.UUID;

public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {
    List<Complaint> findByStatus(String status);
    List<Complaint> findByEmail(String email);
    List<Complaint> findAllByOrderByCreatedAtDesc();
}
