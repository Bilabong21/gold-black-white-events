package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.CalendarEntry;
import za.brcsa.model.Profile;
import za.brcsa.repository.CalendarEntryRepository;
import za.brcsa.repository.ProfileRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class CalendarEntryService {

    private final CalendarEntryRepository repo;
    private final ProfileRepository profileRepo;

    public CalendarEntryService(CalendarEntryRepository repo, ProfileRepository profileRepo) {
        this.repo = repo;
        this.profileRepo = profileRepo;
    }

    public List<CalendarEntry> findAll() {
        return repo.findAllByOrderByStartDateAsc();
    }

    public Optional<CalendarEntry> findById(UUID id) {
        return repo.findById(id);
    }

    public CalendarEntry create(Map<String, Object> input, String creatorEmail) {
        CalendarEntry c = new CalendarEntry();
        applyInput(c, input);
        if (creatorEmail != null) {
            profileRepo.findByEmail(creatorEmail)
                    .ifPresent(p -> c.setCreatedBy(p.getUserId()));
        }
        return repo.save(c);
    }

    public CalendarEntry update(UUID id, Map<String, Object> input) {
        CalendarEntry c = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Calendar entry not found."));
        applyInput(c, input);
        return repo.save(c);
    }

    public boolean delete(UUID id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }

    private void applyInput(CalendarEntry c, Map<String, Object> input) {
        if (input.containsKey("title")) {
            String title = (String) input.get("title");
            if (title == null || title.isBlank())
                throw new IllegalArgumentException("Title is required.");
            c.setTitle(title.trim());
        }
        if (input.containsKey("description")) c.setDescription((String) input.get("description"));
        if (input.containsKey("startDate") && input.get("startDate") != null)
            c.setStartDate(LocalDate.parse((String) input.get("startDate")));
        if (input.containsKey("endDate"))
            c.setEndDate(input.get("endDate") == null ? null : LocalDate.parse((String) input.get("endDate")));
        if (input.containsKey("eventTime")) c.setEventTime((String) input.get("eventTime"));
        if (input.containsKey("location")) c.setLocation((String) input.get("location"));
        if (input.containsKey("category")) c.setCategory((String) input.get("category"));
        if (input.containsKey("pdfUrl"))   c.setPdfUrl((String) input.get("pdfUrl"));
        if (input.containsKey("pdfName"))  c.setPdfName((String) input.get("pdfName"));
        if (c.getStartDate() == null)
            throw new IllegalArgumentException("Start date is required.");
        if (c.getEndDate() != null && c.getEndDate().isBefore(c.getStartDate()))
            throw new IllegalArgumentException("End date cannot be before the start date.");
    }
}
