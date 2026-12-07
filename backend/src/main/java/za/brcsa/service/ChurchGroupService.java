package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.ChurchGroup;
import za.brcsa.repository.ChurchGroupRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class ChurchGroupService {

    private final ChurchGroupRepository repo;

    public ChurchGroupService(ChurchGroupRepository repo) { this.repo = repo; }

    public List<ChurchGroup> findAll() { return repo.findAllByOrderByNameAsc(); }

    public Optional<ChurchGroup> findById(UUID id) { return repo.findById(id); }

    public Optional<ChurchGroup> findBySlug(String slug) { return repo.findBySlug(slug); }

    public ChurchGroup create(Map<String, Object> input) {
        ChurchGroup g = new ChurchGroup();
        applyInput(g, input);
        return repo.save(g);
    }

    public ChurchGroup update(UUID id, Map<String, Object> input) {
        ChurchGroup g = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Church group not found."));
        applyInput(g, input);
        return repo.save(g);
    }

    public boolean delete(UUID id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }

    private void applyInput(ChurchGroup g, Map<String, Object> input) {
        if (input.containsKey("slug"))         g.setSlug((String) input.get("slug"));
        if (input.containsKey("name"))         g.setName((String) input.get("name"));
        if (input.containsKey("fullName"))     g.setFullName((String) input.get("fullName"));
        if (input.containsKey("description")) g.setDescription((String) input.get("description"));
        if (input.containsKey("provinces"))   g.setProvinces((String) input.get("provinces"));
        if (input.containsKey("contactEmail")) g.setContactEmail((String) input.get("contactEmail"));
        if (input.containsKey("branchId") && input.get("branchId") != null)
            g.setBranchId(UUID.fromString((String) input.get("branchId")));
    }
}
