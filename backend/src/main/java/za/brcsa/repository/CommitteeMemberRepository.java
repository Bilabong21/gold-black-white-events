package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.CommitteeMember;
import java.util.List;
import java.util.UUID;

public interface CommitteeMemberRepository extends JpaRepository<CommitteeMember, UUID> {
    List<CommitteeMember> findByGroupId(UUID groupId);
    List<CommitteeMember> findByGroupIdAndStatus(UUID groupId, String status);
    List<CommitteeMember> findByStatus(String status);
}
