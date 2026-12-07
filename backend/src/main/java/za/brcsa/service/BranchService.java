package za.brcsa.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import za.brcsa.model.Branch;
import za.brcsa.repository.BranchRepository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class BranchService {

    private final BranchRepository repo;

    public BranchService(BranchRepository repo) { this.repo = repo; }

    public List<Branch> findAll() { return repo.findAllByOrderByNameAsc(); }

    public Optional<Branch> findById(UUID id) { return repo.findById(id); }

    public Branch create(Map<String, Object> input) {
        Branch b = new Branch();
        applyInput(b, input);
        return repo.save(b);
    }

    public Branch update(UUID id, Map<String, Object> input) {
        Branch b = repo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Branch not found."));
        applyInput(b, input);
        return repo.save(b);
    }

    public boolean delete(UUID id) {
        if (!repo.existsById(id)) return false;
        repo.deleteById(id);
        return true;
    }

    private void applyInput(Branch b, Map<String, Object> input) {
        if (input.containsKey("name"))            b.setName((String) input.get("name"));
        if (input.containsKey("city"))            b.setCity((String) input.get("city"));
        if (input.containsKey("province"))        b.setProvince((String) input.get("province"));
        if (input.containsKey("address"))         b.setAddress((String) input.get("address"));
        if (input.containsKey("nearestLandmark")) b.setNearestLandmark((String) input.get("nearestLandmark"));
        if (input.containsKey("logoUrl"))         b.setLogoUrl((String) input.get("logoUrl"));
    }
}
