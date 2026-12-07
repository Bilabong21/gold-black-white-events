package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.Event;
import za.brcsa.model.Profile;
import za.brcsa.repository.EventRepository;
import za.brcsa.repository.ProfileRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class EventService {

    private final EventRepository eventRepo;
    private final ProfileRepository profileRepo;

    public EventService(EventRepository eventRepo, ProfileRepository profileRepo) {
        this.eventRepo = eventRepo;
        this.profileRepo = profileRepo;
    }

    public List<Event> findAll(String status, String groupId) {
        if (groupId != null && status != null)
            return eventRepo.findByGroupIdAndStatus(UUID.fromString(groupId), status);
        if (groupId != null)
            return eventRepo.findByGroupId(UUID.fromString(groupId));
        if (status != null)
            return eventRepo.findByStatus(status);
        return eventRepo.findAllByOrderByEventDateDesc();
    }

    public Optional<Event> findById(UUID id) { return eventRepo.findById(id); }

    public List<Event> findByStatus(String status) { return eventRepo.findByStatus(status); }

    public Event create(Map<String, Object> input, String creatorEmail) {
        Event e = new Event();
        applyInput(e, input);
        e.setStatus("pending");
        // Resolve creator's userId from email
        profileRepo.findByEmail(creatorEmail)
                .ifPresent(p -> e.setCreatedBy(p.getUserId()));
        return eventRepo.save(e);
    }

    public Event update(UUID id, Map<String, Object> input) {
        Event e = eventRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found."));
        applyInput(e, input);
        return eventRepo.save(e);
    }

    public Event setStatus(UUID id, String status) {
        Event e = eventRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found."));
        e.setStatus(status);
        return eventRepo.save(e);
    }

    public boolean delete(UUID id) {
        if (!eventRepo.existsById(id)) return false;
        eventRepo.deleteById(id);
        return true;
    }

    private void applyInput(Event e, Map<String, Object> input) {
        if (input.containsKey("groupId") && input.get("groupId") != null)
            e.setGroupId(UUID.fromString((String) input.get("groupId")));
        if (input.containsKey("title"))          e.setTitle((String) input.get("title"));
        if (input.containsKey("description"))    e.setDescription((String) input.get("description"));
        if (input.containsKey("eventDate"))
            e.setEventDate(LocalDate.parse((String) input.get("eventDate")));
        if (input.containsKey("eventTime"))      e.setEventTime((String) input.get("eventTime"));
        if (input.containsKey("location"))       e.setLocation((String) input.get("location"));
        if (input.containsKey("flyerUrl"))       e.setFlyerUrl((String) input.get("flyerUrl"));
        if (input.containsKey("contactPerson"))  e.setContactPerson((String) input.get("contactPerson"));
        if (input.containsKey("contactEmail"))   e.setContactEmail((String) input.get("contactEmail"));
        if (input.containsKey("contactPhone"))   e.setContactPhone((String) input.get("contactPhone"));
        if (input.containsKey("branchName"))     e.setBranchName((String) input.get("branchName"));
        if (input.containsKey("branchLogoUrl"))  e.setBranchLogoUrl((String) input.get("branchLogoUrl"));
    }
}
