package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.Event;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByGroupIdOrderByEventDateAsc(String groupId);
}
