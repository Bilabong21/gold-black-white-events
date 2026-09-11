package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Branch;

public interface BranchRepository extends JpaRepository<Branch, Long> {
}
