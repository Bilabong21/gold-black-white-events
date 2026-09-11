package za.brcsa.controller;

import org.springframework.web.bind.annotation.*;
import za.brcsa.model.CommitteeMember;
import za.brcsa.repository.CommitteeMemberRepository;

import java.util.List;

@RestController
@RequestMapping("/api/committee_members")
@CrossOrigin(origins = "*")
public class CommitteeMemberController {
    private final CommitteeMemberRepository repo;

    public CommitteeMemberController(CommitteeMemberRepository repo) { this.repo = repo; }

    @GetMapping
    public List<CommitteeMember> list(@RequestParam(required = false) String groupId, @RequestParam(required = false) String status) {
        if (groupId != null && status != null) return repo.findByGroupIdAndStatus(groupId, status);
        return repo.findAll();
    }

    @PostMapping
    public CommitteeMember create(@RequestBody CommitteeMember m) { return repo.save(m); }

    @PutMapping("/{id}")
    public CommitteeMember update(@PathVariable Long id, @RequestBody CommitteeMember m) { m.setId(id); return repo.save(m); }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { repo.deleteById(id); }
}
