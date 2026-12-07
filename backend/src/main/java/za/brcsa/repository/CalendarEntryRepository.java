package za.brcsa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import za.brcsa.model.CalendarEntry;

import java.util.List;
import java.util.UUID;

public interface CalendarEntryRepository extends JpaRepository<CalendarEntry, UUID> {
    List<CalendarEntry> findAllByOrderByStartDateAsc();
}
