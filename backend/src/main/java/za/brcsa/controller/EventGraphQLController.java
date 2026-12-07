package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import za.brcsa.model.Event;
import za.brcsa.service.EventService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class EventGraphQLController {

    private final EventService eventService;

    public EventGraphQLController(EventService eventService) {
        this.eventService = eventService;
    }

    @QueryMapping
    public List<Event> events(@Argument String status, @Argument String groupId) {
        return eventService.findAll(status, groupId);
    }

    @QueryMapping
    public Event event(@Argument String id) {
        return eventService.findById(UUID.fromString(id)).orElse(null);
    }

    @QueryMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public List<Event> pendingEvents() {
        return eventService.findByStatus("pending");
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator','secretary')")
    public Event createEvent(@Argument Map<String, Object> input, Authentication auth) {
        return eventService.create(input, auth.getName());
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator','secretary')")
    public Event updateEvent(@Argument String id, @Argument Map<String, Object> input) {
        return eventService.update(UUID.fromString(id), input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Event approveEvent(@Argument String id) {
        return eventService.setStatus(UUID.fromString(id), "approved");
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Event rejectEvent(@Argument String id, @Argument String reason) {
        return eventService.setStatus(UUID.fromString(id), "rejected");
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public boolean deleteEvent(@Argument String id) {
        return eventService.delete(UUID.fromString(id));
    }
}
