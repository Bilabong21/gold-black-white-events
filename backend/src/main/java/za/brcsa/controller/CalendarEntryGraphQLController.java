package za.brcsa.controller;

import org.springframework.graphql.data.method.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import za.brcsa.model.CalendarEntry;
import za.brcsa.service.CalendarEntryService;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Controller
public class CalendarEntryGraphQLController {

    private final CalendarEntryService service;

    public CalendarEntryGraphQLController(CalendarEntryService service) {
        this.service = service;
    }

    /** Public: the church calendar shown on the user-facing site. */
    @QueryMapping
    public List<CalendarEntry> churchCalendar() {
        return service.findAll();
    }

    @QueryMapping
    public CalendarEntry calendarEntry(@Argument String id) {
        return service.findById(UUID.fromString(id)).orElse(null);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public CalendarEntry createCalendarEntry(@Argument Map<String, Object> input, Authentication auth) {
        return service.create(input, auth != null ? auth.getName() : null);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public CalendarEntry updateCalendarEntry(@Argument String id, @Argument Map<String, Object> input) {
        return service.update(UUID.fromString(id), input);
    }

    @MutationMapping
    @PreAuthorize("hasAnyAuthority('administrator','moderator')")
    public Boolean deleteCalendarEntry(@Argument String id) {
        return service.delete(UUID.fromString(id));
    }
}
