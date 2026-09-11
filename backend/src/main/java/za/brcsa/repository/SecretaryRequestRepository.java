package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.SecretaryRequest;

import java.util.List;

public interface SecretaryRequestRepository extends JpaRepository<SecretaryRequest, Long> {
    List<SecretaryRequest> findByStatus(String status);
    List<SecretaryRequest> findByGroupIdAndStatus(String groupId, String status);
}
