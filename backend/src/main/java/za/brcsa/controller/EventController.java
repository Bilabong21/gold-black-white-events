package za.brcsa.controller;

import org.springframework.web.bind.annotation.*;
import za.brcsa.model.Event;
import za.brcsa.repository.EventRepository;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")
public class EventController {
    private final EventRepository repo;

    public EventController(EventRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Event> list(@RequestParam(required = false) String groupId) {
        if (groupId != null) return repo.findByGroupIdOrderByEventDateAsc(groupId);
        return repo.findAll();
    }

    @PostMapping
    public Event create(@RequestBody Event e) { return repo.save(e); }

    @PutMapping("/{id}")
    public Event update(@PathVariable Long id, @RequestBody Event e) { e.setId(id); return repo.save(e); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { repo.deleteById(id); }
}
