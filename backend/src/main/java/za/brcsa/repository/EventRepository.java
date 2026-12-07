package za.brcsa.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Event;
import java.util.List;
import java.util.UUID;

public interface EventRepository extends JpaRepository<Event, UUID> {
    List<Event> findByStatus(String status);
    List<Event> findByGroupId(UUID groupId);
    List<Event> findByGroupIdAndStatus(UUID groupId, String status);
    List<Event> findByCreatedBy(UUID createdBy);
    List<Event> findAllByOrderByEventDateDesc();
}
