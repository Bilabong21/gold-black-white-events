package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Branch;
import java.util.List;
import java.util.UUID;

public interface BranchRepository extends JpaRepository<Branch, UUID> {
    List<Branch> findByProvince(String province);
    List<Branch> findAllByOrderByNameAsc();
}
