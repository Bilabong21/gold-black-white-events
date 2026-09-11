package za.brcsa.controller;

import org.springframework.web.bind.annotation.*;
import za.brcsa.model.ChurchGroup;
import za.brcsa.repository.ChurchGroupRepository;

import java.util.List;

@RestController
@RequestMapping("/api/church_groups")
@CrossOrigin(origins = "*")
public class ChurchGroupController {
    private final ChurchGroupRepository repo;

    public ChurchGroupController(ChurchGroupRepository repo) { this.repo = repo; }

    @GetMapping
    public List<ChurchGroup> list() { return repo.findAll(); }

    @GetMapping("/slug/{slug}")
    public ChurchGroup bySlug(@PathVariable String slug) {
        return repo.findBySlug(slug).orElse(null);
    }

    @PostMapping
    public ChurchGroup create(@RequestBody ChurchGroup g) { return repo.save(g); }

    @PutMapping("/{id}")
    public ChurchGroup update(@PathVariable Long id, @RequestBody ChurchGroup g) {
        g.setId(id);
        return repo.save(g);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { repo.deleteById(id); }
}
