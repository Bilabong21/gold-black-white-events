package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Complaint;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
}
